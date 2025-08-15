package services

import (
	"ai-gateway/internal/models"
	"fmt"
	"net/http"
	"strings"
	"time"

	"gorm.io/gorm"
)

type SiteService struct {
	db *gorm.DB
}

func NewSiteService(db *gorm.DB) *SiteService {
	return &SiteService{db: db}
}

// CreateSite 创建新站点
func (s *SiteService) CreateSite(req *models.SiteCreateRequest) (*models.Site, error) {
	site := &models.Site{
		Name:           req.Name,
		URL:            strings.TrimRight(req.URL, "/"), // 移除末尾的斜杠
		APIKey:         req.APIKey,
		HealthEndpoint: req.HealthEndpoint,
		IsActive:       true,
		HealthStatus:   "healthy",
	}

	if site.HealthEndpoint == "" {
		site.HealthEndpoint = "/health"
	}

	// 立即进行健康检查
	s.performHealthCheck(site)

	if err := s.db.Create(site).Error; err != nil {
		return nil, err
	}

	return site, nil
}

// GetSites 获取站点列表（分页）
func (s *SiteService) GetSites(page, limit int) ([]models.Site, int64, error) {
	var sites []models.Site
	var total int64

	offset := (page - 1) * limit

	// 获取总数
	if err := s.db.Model(&models.Site{}).Count(&total).Error; err != nil {
		return nil, 0, err
	}

	// 获取分页数据
	if err := s.db.Offset(offset).Limit(limit).Order("created_at DESC").Find(&sites).Error; err != nil {
		return nil, 0, err
	}

	return sites, total, nil
}

// GetSiteByID 根据ID获取站点
func (s *SiteService) GetSiteByID(id uint) (*models.Site, error) {
	var site models.Site
	if err := s.db.First(&site, id).Error; err != nil {
		return nil, err
	}
	return &site, nil
}

// UpdateSite 更新站点
func (s *SiteService) UpdateSite(id uint, req *models.SiteUpdateRequest) (*models.Site, error) {
	site, err := s.GetSiteByID(id)
	if err != nil {
		return nil, err
	}

	// 更新字段
	if req.Name != "" {
		site.Name = req.Name
	}
	if req.URL != "" {
		site.URL = strings.TrimRight(req.URL, "/")
	}
	if req.APIKey != "" {
		site.APIKey = req.APIKey
	}
	if req.HealthEndpoint != "" {
		site.HealthEndpoint = req.HealthEndpoint
	}
	if req.IsActive != nil {
		site.IsActive = *req.IsActive
	}

	if err := s.db.Save(site).Error; err != nil {
		return nil, err
	}

	return site, nil
}

// DeleteSite 删除站点
func (s *SiteService) DeleteSite(id uint) error {
	result := s.db.Delete(&models.Site{}, id)
	if result.Error != nil {
		return result.Error
	}
	if result.RowsAffected == 0 {
		return gorm.ErrRecordNotFound
	}
	return nil
}

// CheckSiteHealth 检查单个站点健康状态
func (s *SiteService) CheckSiteHealth(id uint) (*models.HealthCheckResponse, error) {
	site, err := s.GetSiteByID(id)
	if err != nil {
		return nil, err
	}

	result := s.performHealthCheck(site)

	// 更新数据库
	s.db.Save(site)

	return result, nil
}

// performHealthCheck 执行实际的健康检查
func (s *SiteService) performHealthCheck(site *models.Site) *models.HealthCheckResponse {
	start := time.Now()
	url := site.URL + site.HealthEndpoint

	client := &http.Client{
		Timeout: 10 * time.Second,
	}

	req, err := http.NewRequest("GET", url, nil)
	if err != nil {
		site.HealthStatus = "error"
		site.StatusReason = fmt.Sprintf("Failed to create request: %v", err)
		site.LastCheckedAt = &start
		return &models.HealthCheckResponse{
			SiteID: site.ID,
			Status: "error",
			Error:  err.Error(),
		}
	}

	// 添加认证头（如果需要）
	req.Header.Set("Authorization", "Bearer "+site.APIKey)
	req.Header.Set("User-Agent", "AI-Gateway-HealthChecker/1.0")

	resp, err := client.Do(req)
	responseTime := int(time.Since(start).Milliseconds())

	site.ResponseTime = responseTime
	site.LastCheckedAt = &start

	if err != nil {
		site.HealthStatus = "error"
		site.StatusReason = fmt.Sprintf("Request failed: %v", err)
		site.IsActive = false
		return &models.HealthCheckResponse{
			SiteID:       site.ID,
			Status:       "error",
			ResponseTime: responseTime,
			Error:        err.Error(),
		}
	}
	defer resp.Body.Close()

	// 判断健康状态
	if resp.StatusCode == http.StatusOK {
		site.HealthStatus = "healthy"
		site.StatusReason = "OK"
		site.IsActive = true
	} else if resp.StatusCode >= 200 && resp.StatusCode < 400 {
		site.HealthStatus = "warning"
		site.StatusReason = fmt.Sprintf("HTTP %d", resp.StatusCode)
		site.IsActive = true
	} else {
		site.HealthStatus = "error"
		site.StatusReason = fmt.Sprintf("HTTP %d", resp.StatusCode)
		site.IsActive = false
	}

	// 检查响应时间
	if responseTime > 5000 { // 超过5秒认为是警告
		site.HealthStatus = "warning"
		if site.StatusReason == "OK" {
			site.StatusReason = "Slow response"
		}
	}

	return &models.HealthCheckResponse{
		SiteID:       site.ID,
		Status:       site.HealthStatus,
		ResponseTime: responseTime,
	}
}

// CheckAllSitesHealth 检查所有站点健康状态
func (s *SiteService) CheckAllSitesHealth() error {
	var sites []models.Site
	if err := s.db.Find(&sites).Error; err != nil {
		return err
	}

	for i := range sites {
		s.performHealthCheck(&sites[i])
	}

	// 批量更新
	for _, site := range sites {
		s.db.Save(&site)
	}

	return nil
}

// GetActiveSites 获取所有活跃站点
func (s *SiteService) GetActiveSites() ([]models.Site, error) {
	var sites []models.Site
	err := s.db.Where("is_active = ? AND health_status != ?", true, "error").Find(&sites).Error
	return sites, err
}

// GetSystemStats 获取系统统计信息
func (s *SiteService) GetSystemStats() (*models.SystemStatsResponse, error) {
	var stats models.SystemStatsResponse

	// 站点统计
	var totalSites, activeSites, healthySites, sitesWithIssues int64
	s.db.Model(&models.Site{}).Count(&totalSites)
	s.db.Model(&models.Site{}).Where("is_active = ?", true).Count(&activeSites)
	s.db.Model(&models.Site{}).Where("health_status = ?", "healthy").Count(&healthySites)
	s.db.Model(&models.Site{}).Where("health_status IN ?", []string{"warning", "error"}).Count(&sitesWithIssues)

	stats.TotalSites = int(totalSites)
	stats.ActiveSites = int(activeSites)
	stats.HealthySites = int(healthySites)
	stats.SitesWithIssues = int(sitesWithIssues)

	// 密钥统计
	var totalKeys, activeKeys int64
	s.db.Model(&models.UnifiedKey{}).Count(&totalKeys)
	s.db.Model(&models.UnifiedKey{}).Where("is_enabled = ?", true).Count(&activeKeys)

	stats.TotalKeys = int(totalKeys)
	stats.ActiveKeys = int(activeKeys)

	// 24小时请求统计
	yesterday := time.Now().Add(-24 * time.Hour)
	var totalRequests24h int64
	s.db.Model(&models.RequestLog{}).Where("created_at > ?", yesterday).Count(&totalRequests24h)
	stats.TotalRequests24h = int(totalRequests24h)

	// 平均响应时间
	var avgResponseTime float64
	s.db.Model(&models.Site{}).Where("response_time > 0").Select("AVG(response_time)").Scan(&avgResponseTime)
	stats.AverageResponseTime = avgResponseTime

	// 成功率（基于最近的请求日志）
	var successfulRequests int64
	s.db.Model(&models.RequestLog{}).Where("created_at > ? AND response_status >= 200 AND response_status < 400", yesterday).Count(&successfulRequests)

	if totalRequests24h > 0 {
		stats.SuccessRate = float64(successfulRequests) / float64(totalRequests24h) * 100
	} else {
		stats.SuccessRate = 100.0 // 默认100%
	}

	return &stats, nil
}
