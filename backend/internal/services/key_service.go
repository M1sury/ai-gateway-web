package services

import (
	"ai-gateway/internal/models"
	"crypto/rand"
	"encoding/hex"
	"fmt"
	"time"

	"gorm.io/gorm"
)

type KeyService struct {
	db *gorm.DB
}

func NewKeyService(db *gorm.DB) *KeyService {
	return &KeyService{db: db}
}

// CreateKey 创建新的统一密钥
func (s *KeyService) CreateKey(req *models.UnifiedKeyCreateRequest) (*models.UnifiedKey, error) {
	apiKey := s.generateAPIKey(req.KeyType)
	
	key := &models.UnifiedKey{
		APIKey:          apiKey,
		UserLabel:       req.UserLabel,
		KeyType:         req.KeyType,
		IsEnabled:       true,
		UsageCountDaily: 0,
		UsageCountTotal: 0,
	}

	if key.KeyType == "" {
		key.KeyType = "production"
	}

	if err := s.db.Create(key).Error; err != nil {
		return nil, err
	}

	return key, nil
}

// GetKeys 获取密钥列表（分页）
func (s *KeyService) GetKeys(page, limit int) ([]models.UnifiedKey, int64, error) {
	var keys []models.UnifiedKey
	var total int64

	offset := (page - 1) * limit

	// 获取总数
	if err := s.db.Model(&models.UnifiedKey{}).Count(&total).Error; err != nil {
		return nil, 0, err
	}

	// 获取分页数据
	if err := s.db.Offset(offset).Limit(limit).Order("created_at DESC").Find(&keys).Error; err != nil {
		return nil, 0, err
	}

	return keys, total, nil
}

// GetKeyByID 根据ID获取密钥
func (s *KeyService) GetKeyByID(id uint) (*models.UnifiedKey, error) {
	var key models.UnifiedKey
	if err := s.db.First(&key, id).Error; err != nil {
		return nil, err
	}
	return &key, nil
}

// GetKeyByAPIKey 根据API密钥获取密钥记录
func (s *KeyService) GetKeyByAPIKey(apiKey string) (*models.UnifiedKey, error) {
	var key models.UnifiedKey
	if err := s.db.Where("api_key = ? AND is_enabled = ?", apiKey, true).First(&key).Error; err != nil {
		return nil, err
	}
	return &key, nil
}

// UpdateKey 更新密钥
func (s *KeyService) UpdateKey(id uint, req *models.UnifiedKeyUpdateRequest) (*models.UnifiedKey, error) {
	key, err := s.GetKeyByID(id)
	if err != nil {
		return nil, err
	}

	// 更新字段
	if req.UserLabel != "" {
		key.UserLabel = req.UserLabel
	}
	if req.IsEnabled != nil {
		key.IsEnabled = *req.IsEnabled
	}

	if err := s.db.Save(key).Error; err != nil {
		return nil, err
	}

	return key, nil
}

// DeleteKey 删除密钥
func (s *KeyService) DeleteKey(id uint) error {
	result := s.db.Delete(&models.UnifiedKey{}, id)
	if result.Error != nil {
		return result.Error
	}
	if result.RowsAffected == 0 {
		return gorm.ErrRecordNotFound
	}
	return nil
}

// IncrementUsage 增加密钥使用次数
func (s *KeyService) IncrementUsage(keyID uint) error {
	now := time.Now()
	return s.db.Model(&models.UnifiedKey{}).Where("id = ?", keyID).Updates(map[string]interface{}{
		"usage_count_daily": gorm.Expr("usage_count_daily + 1"),
		"usage_count_total": gorm.Expr("usage_count_total + 1"),
		"last_used_at":      now,
	}).Error
}

// GetKeyStats 获取密钥统计信息
func (s *KeyService) GetKeyStats(id uint) (map[string]interface{}, error) {
	key, err := s.GetKeyByID(id)
	if err != nil {
		return nil, err
	}

	// 获取最近7天的使用统计
	var dailyStats []struct {
		Date  string `json:"date"`
		Count int    `json:"count"`
	}

	for i := 6; i >= 0; i-- {
		date := time.Now().AddDate(0, 0, -i)
		dateStr := date.Format("2006-01-02")
		
		var count int64
		s.db.Model(&models.RequestLog{}).
			Where("unified_key_id = ? AND DATE(created_at) = ?", id, dateStr).
			Count(&count)
		
		dailyStats = append(dailyStats, struct {
			Date  string `json:"date"`
			Count int    `json:"count"`
		}{
			Date:  dateStr,
			Count: int(count),
		})
	}

	// 获取最近24小时的错误率
	yesterday := time.Now().Add(-24 * time.Hour)
	var totalRequests, errorRequests int64
	
	s.db.Model(&models.RequestLog{}).
		Where("unified_key_id = ? AND created_at > ?", id, yesterday).
		Count(&totalRequests)
	
	s.db.Model(&models.RequestLog{}).
		Where("unified_key_id = ? AND created_at > ? AND response_status >= 400", id, yesterday).
		Count(&errorRequests)

	errorRate := 0.0
	if totalRequests > 0 {
		errorRate = float64(errorRequests) / float64(totalRequests) * 100
	}

	return map[string]interface{}{
		"key":              key,
		"daily_stats":      dailyStats,
		"error_rate_24h":   errorRate,
		"total_requests":   totalRequests,
		"error_requests":   errorRequests,
	}, nil
}

// GetDailyTrend 获取每日趋势数据
func (s *KeyService) GetDailyTrend(days int) (map[string]interface{}, error) {
	var dailyTrend []struct {
		Date         string `json:"date"`
		TotalRequests int   `json:"total_requests"`
		SuccessRequests int `json:"success_requests"`
		ErrorRequests   int `json:"error_requests"`
	}

	for i := days - 1; i >= 0; i-- {
		date := time.Now().AddDate(0, 0, -i)
		dateStr := date.Format("2006-01-02")
		
		var total, success, errors int64
		
		// 总请求数
		s.db.Model(&models.RequestLog{}).
			Where("DATE(created_at) = ?", dateStr).
			Count(&total)
		
		// 成功请求数
		s.db.Model(&models.RequestLog{}).
			Where("DATE(created_at) = ? AND response_status >= 200 AND response_status < 400", dateStr).
			Count(&success)
		
		// 错误请求数
		s.db.Model(&models.RequestLog{}).
			Where("DATE(created_at) = ? AND response_status >= 400", dateStr).
			Count(&errors)
		
		dailyTrend = append(dailyTrend, struct {
			Date         string `json:"date"`
			TotalRequests int   `json:"total_requests"`
			SuccessRequests int `json:"success_requests"`
			ErrorRequests   int `json:"error_requests"`
		}{
			Date:         dateStr,
			TotalRequests: int(total),
			SuccessRequests: int(success),
			ErrorRequests:   int(errors),
		})
	}

	// 计算总体统计
	totalRequests := 0
	totalSuccess := 0
	totalErrors := 0
	
	for _, day := range dailyTrend {
		totalRequests += day.TotalRequests
		totalSuccess += day.SuccessRequests
		totalErrors += day.ErrorRequests
	}

	successRate := 0.0
	if totalRequests > 0 {
		successRate = float64(totalSuccess) / float64(totalRequests) * 100
	}

	return map[string]interface{}{
		"daily_trend":    dailyTrend,
		"summary": map[string]interface{}{
			"total_requests": totalRequests,
			"success_rate":   successRate,
			"error_rate":     100 - successRate,
			"period_days":    days,
		},
	}, nil
}

// ResetDailyUsage 重置每日使用计数（定时任务调用）
func (s *KeyService) ResetDailyUsage() error {
	return s.db.Model(&models.UnifiedKey{}).Update("usage_count_daily", 0).Error
}

// generateAPIKey 生成API密钥
func (s *KeyService) generateAPIKey(keyType string) string {
	// 生成16字节随机数据
	randomBytes := make([]byte, 16)
	rand.Read(randomBytes)
	
	// 转换为十六进制字符串
	randomStr := hex.EncodeToString(randomBytes)
	
	// 根据密钥类型生成不同前缀
	var prefix string
	switch keyType {
	case "production":
		prefix = "ag_prod"
	case "development":
		prefix = "ag_dev"
	case "testing":
		prefix = "ag_test"
	case "mobile":
		prefix = "ag_mobile"
	default:
		prefix = "ag_key"
	}
	
	return fmt.Sprintf("%s_%s", prefix, randomStr)
}