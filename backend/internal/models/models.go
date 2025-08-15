package models

import (
	"time"

	"gorm.io/gorm"
)

// Site 站点模型
type Site struct {
	ID              uint             `json:"id" gorm:"primaryKey"`
	Name            string           `json:"name" gorm:"not null"`
	URL             string           `json:"url" gorm:"not null"`
	APIKey          string           `json:"api_key" gorm:"not null"`
	HealthEndpoint  string           `json:"health_endpoint" gorm:"default:/health"`
	IsActive        bool             `json:"is_active" gorm:"default:true"`
	StatusReason    string           `json:"status_reason"`
	LastCheckedAt   *time.Time       `json:"last_checked_at"`
	ResponseTime    int              `json:"response_time" gorm:"default:0"`
	HealthStatus    string           `json:"health_status" gorm:"type:enum('healthy','warning','error');default:healthy"`
	CreatedAt       time.Time        `json:"created_at"`
	UpdatedAt       time.Time        `json:"updated_at"`
	DeletedAt       gorm.DeletedAt   `json:"-" gorm:"index"`
}

// UnifiedKey 统一访问密钥模型
type UnifiedKey struct {
	ID                uint           `json:"id" gorm:"primaryKey"`
	APIKey            string         `json:"api_key" gorm:"uniqueIndex;not null"`
	UserLabel         string         `json:"user_label" gorm:"not null"`
	KeyType           string         `json:"key_type" gorm:"type:enum('production','development','testing','mobile');default:production"`
	IsEnabled         bool           `json:"is_enabled" gorm:"default:true"`
	UsageCountDaily   int            `json:"usage_count_daily" gorm:"default:0"`
	UsageCountTotal   int            `json:"usage_count_total" gorm:"default:0"`
	LastUsedAt        *time.Time     `json:"last_used_at"`
	CreatedAt         time.Time      `json:"created_at"`
	UpdatedAt         time.Time      `json:"updated_at"`
	DeletedAt         gorm.DeletedAt `json:"-" gorm:"index"`
}

// RequestLog 请求日志模型
type RequestLog struct {
	ID             uint      `json:"id" gorm:"primaryKey"`
	UnifiedKeyID   *uint     `json:"unified_key_id"`
	TargetSiteID   *uint     `json:"target_site_id"`
	Method         string    `json:"method" gorm:"not null"`
	Endpoint       string    `json:"endpoint" gorm:"not null"`
	ResponseStatus int       `json:"response_status"`
	ResponseTime   int       `json:"response_time"`
	RequestSize    int       `json:"request_size"`
	ResponseSize   int       `json:"response_size"`
	ErrorMessage   string    `json:"error_message"`
	CreatedAt      time.Time `json:"created_at"`

	// 关联关系
	UnifiedKey *UnifiedKey `json:"unified_key,omitempty" gorm:"foreignKey:UnifiedKeyID"`
	TargetSite *Site       `json:"target_site,omitempty" gorm:"foreignKey:TargetSiteID"`
}

// SystemConfig 系统配置模型
type SystemConfig struct {
	ID          uint      `json:"id" gorm:"primaryKey"`
	ConfigKey   string    `json:"config_key" gorm:"uniqueIndex;not null"`
	ConfigValue string    `json:"config_value" gorm:"not null"`
	Description string    `json:"description"`
	CreatedAt   time.Time `json:"created_at"`
	UpdatedAt   time.Time `json:"updated_at"`
}

// SiteCreateRequest 创建站点请求
type SiteCreateRequest struct {
	Name           string `json:"name" binding:"required"`
	URL            string `json:"url" binding:"required,url"`
	APIKey         string `json:"api_key" binding:"required"`
	HealthEndpoint string `json:"health_endpoint"`
}

// SiteUpdateRequest 更新站点请求
type SiteUpdateRequest struct {
	Name           string `json:"name"`
	URL            string `json:"url" binding:"omitempty,url"`
	APIKey         string `json:"api_key"`
	HealthEndpoint string `json:"health_endpoint"`
	IsActive       *bool  `json:"is_active"`
}

// UnifiedKeyCreateRequest 创建统一密钥请求
type UnifiedKeyCreateRequest struct {
	UserLabel string `json:"user_label" binding:"required"`
	KeyType   string `json:"key_type" binding:"omitempty,oneof=production development testing mobile"`
}

// UnifiedKeyUpdateRequest 更新统一密钥请求
type UnifiedKeyUpdateRequest struct {
	UserLabel string `json:"user_label"`
	IsEnabled *bool  `json:"is_enabled"`
}

// HealthCheckResponse 健康检查响应
type HealthCheckResponse struct {
	SiteID       uint   `json:"site_id"`
	Status       string `json:"status"`
	ResponseTime int    `json:"response_time"`
	Error        string `json:"error,omitempty"`
}

// SystemStatsResponse 系统统计响应
type SystemStatsResponse struct {
	TotalSites         int     `json:"total_sites"`
	ActiveSites        int     `json:"active_sites"`
	HealthySites       int     `json:"healthy_sites"`
	SitesWithIssues    int     `json:"sites_with_issues"`
	TotalKeys          int     `json:"total_keys"`
	ActiveKeys         int     `json:"active_keys"`
	TotalRequests24h   int     `json:"total_requests_24h"`
	AverageResponseTime float64 `json:"average_response_time"`
	SuccessRate        float64 `json:"success_rate"`
}