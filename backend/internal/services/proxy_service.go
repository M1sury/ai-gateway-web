package services

import (
	"ai-gateway/internal/models"
	"bytes"
	"fmt"
	"io"
	"log"
	"math/rand"
	"net/http"
	"strings"
	"time"

	"github.com/gin-gonic/gin"
	"gorm.io/gorm"
)

type ProxyService struct {
	db          *gorm.DB
	client      *http.Client
	siteService *SiteService
	keyService  *KeyService
}

func NewProxyService(db *gorm.DB) *ProxyService {
	return &ProxyService{
		db: db,
		client: &http.Client{
			Timeout: 30 * time.Second,
		},
		siteService: NewSiteService(db),
		keyService:  NewKeyService(db),
	}
}

// ProxyRequest 代理请求到目标站点
func (p *ProxyService) ProxyRequest(c *gin.Context, unifiedKey *models.UnifiedKey) error {
	// 记录请求开始时间
	startTime := time.Now()

	// 获取可用的站点列表
	sites, err := p.siteService.GetActiveSites()
	if err != nil {
		return fmt.Errorf("failed to get active sites: %w", err)
	}

	if len(sites) == 0 {
		return fmt.Errorf("no active sites available")
	}

	// 读取请求体
	requestBody, err := io.ReadAll(c.Request.Body)
	if err != nil {
		return fmt.Errorf("failed to read request body: %w", err)
	}

	// 尝试转发请求到可用站点（带重试机制）
	var lastErr error
	maxRetries := min(3, len(sites)) // 最多重试3次或站点数量，取较小值

	for attempt := 0; attempt < maxRetries; attempt++ {
		// 选择站点（轮询或随机）
		site := p.selectSite(sites, attempt)

		log.Printf("Attempt %d: Proxying request to %s", attempt+1, site.Name)

		// 创建代理请求
		proxyReq, err := p.createProxyRequest(c, site, requestBody)
		if err != nil {
			lastErr = fmt.Errorf("failed to create proxy request for %s: %w", site.Name, err)
			continue
		}

		// 发送请求
		resp, err := p.client.Do(proxyReq)
		if err != nil {
			log.Printf("Request to %s failed: %v", site.Name, err)
			lastErr = fmt.Errorf("request to %s failed: %w", site.Name, err)
			p.markSiteUnhealthy(site, err.Error())
			continue
		}

		// 成功获得响应
		responseTime := int(time.Since(startTime).Milliseconds())

		// 检查响应状态
		if resp.StatusCode >= 500 {
			resp.Body.Close()
			lastErr = fmt.Errorf("server error from %s: %d", site.Name, resp.StatusCode)
			p.markSiteUnhealthy(site, fmt.Sprintf("HTTP %d", resp.StatusCode))
			continue
		}

		// 读取响应体
		responseBody, err := io.ReadAll(resp.Body)
		resp.Body.Close()
		if err != nil {
			lastErr = fmt.Errorf("failed to read response from %s: %w", site.Name, err)
			continue
		}

		// 记录请求日志
		go p.logRequest(unifiedKey, site, c.Request.Method, c.Request.URL.Path,
			resp.StatusCode, responseTime, len(requestBody), len(responseBody), "")

		// 增加密钥使用计数
		go p.keyService.IncrementUsage(unifiedKey.ID)

		// 更新站点健康状态
		if resp.StatusCode < 400 {
			go p.updateSiteHealth(site, responseTime)
		}

		// 返回响应给客户端
		p.writeResponse(c, resp, responseBody)
		return nil
	}

	// 所有重试都失败了
	responseTime := int(time.Since(startTime).Milliseconds())
	go p.logRequest(unifiedKey, nil, c.Request.Method, c.Request.URL.Path,
		503, responseTime, len(requestBody), 0, lastErr.Error())

	return lastErr
}

// selectSite 选择目标站点（负载均衡策略）
func (p *ProxyService) selectSite(sites []models.Site, attempt int) *models.Site {
	if len(sites) == 0 {
		return nil
	}

	// 简单的轮询策略
	// 也可以实现加权轮询、最少连接数等策略
	if attempt < len(sites) {
		return &sites[attempt]
	}

	// 如果尝试次数超过站点数量，随机选择
	return &sites[rand.Intn(len(sites))]
}

// createProxyRequest 创建代理请求
func (p *ProxyService) createProxyRequest(c *gin.Context, site *models.Site, body []byte) (*http.Request, error) {
	// 构建目标URL
	targetURL := site.URL + c.Request.URL.Path
	if c.Request.URL.RawQuery != "" {
		targetURL += "?" + c.Request.URL.RawQuery
	}

	// 创建新请求
	req, err := http.NewRequest(c.Request.Method, targetURL, bytes.NewReader(body))
	if err != nil {
		return nil, err
	}

	// 复制必要的头部
	p.copyHeaders(c.Request, req, site)

	return req, nil
}

// copyHeaders 复制和修改请求头
func (p *ProxyService) copyHeaders(originalReq *http.Request, proxyReq *http.Request, site *models.Site) {
	// 复制客户端请求头（除了敏感信息）
	for key, values := range originalReq.Header {
		// 跳过一些不应该转发的头部
		switch strings.ToLower(key) {
		case "authorization", "host", "content-length", "connection":
			continue
		}

		for _, value := range values {
			proxyReq.Header.Add(key, value)
		}
	}

	// 设置目标站点的认证
	proxyReq.Header.Set("Authorization", "Bearer "+site.APIKey)

	// 设置用户代理
	proxyReq.Header.Set("User-Agent", "AI-Gateway-Proxy/1.0")

	// 设置内容类型（如果原请求有的话）
	if contentType := originalReq.Header.Get("Content-Type"); contentType != "" {
		proxyReq.Header.Set("Content-Type", contentType)
	}

	// 设置主机头
	proxyReq.Host = proxyReq.URL.Host
}

// writeResponse 将响应写回客户端
func (p *ProxyService) writeResponse(c *gin.Context, resp *http.Response, body []byte) {
	// 复制响应头（除了一些不应该转发的）
	for key, values := range resp.Header {
		switch strings.ToLower(key) {
		case "content-length", "connection", "transfer-encoding":
			continue
		}

		for _, value := range values {
			c.Header(key, value)
		}
	}

	// 设置状态码和响应体
	c.Data(resp.StatusCode, resp.Header.Get("Content-Type"), body)
}

// logRequest 记录请求日志
func (p *ProxyService) logRequest(key *models.UnifiedKey, site *models.Site, method, endpoint string,
	status, responseTime, requestSize, responseSize int, errorMsg string) {

	requestLog := &models.RequestLog{
		UnifiedKeyID:   &key.ID,
		Method:         method,
		Endpoint:       endpoint,
		ResponseStatus: status,
		ResponseTime:   responseTime,
		RequestSize:    requestSize,
		ResponseSize:   responseSize,
		ErrorMessage:   errorMsg,
	}

	if site != nil {
		requestLog.TargetSiteID = &site.ID
	}

	if err := p.db.Create(requestLog).Error; err != nil {
		log.Printf("Failed to log request: %v", err)
	}
}

// markSiteUnhealthy 标记站点为不健康
func (p *ProxyService) markSiteUnhealthy(site *models.Site, reason string) {
	site.HealthStatus = "error"
	site.StatusReason = reason
	site.IsActive = false
	site.LastCheckedAt = func() *time.Time { now := time.Now(); return &now }()

	if err := p.db.Save(site).Error; err != nil {
		log.Printf("Failed to mark site %s as unhealthy: %v", site.Name, err)
	}
}

// updateSiteHealth 更新站点健康状态
func (p *ProxyService) updateSiteHealth(site *models.Site, responseTime int) {
	now := time.Now()
	site.LastCheckedAt = &now
	site.ResponseTime = responseTime

	// 根据响应时间更新健康状态
	if responseTime < 1000 {
		site.HealthStatus = "healthy"
		site.StatusReason = "OK"
	} else if responseTime < 5000 {
		site.HealthStatus = "warning"
		site.StatusReason = "Slow response"
	} else {
		site.HealthStatus = "warning"
		site.StatusReason = "Very slow response"
	}

	site.IsActive = true

	if err := p.db.Save(site).Error; err != nil {
		log.Printf("Failed to update site %s health: %v", site.Name, err)
	}
}

// min 辅助函数：返回两个数的最小值
func min(a, b int) int {
	if a < b {
		return a
	}
	return b
}
