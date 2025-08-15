package database

import (
	"ai-gateway/internal/models"
	"time"

	"gorm.io/driver/mysql"
	"gorm.io/gorm"
	"gorm.io/gorm/logger"
)

// Initialize 初始化数据库连接
func Initialize(databaseURL string) (*gorm.DB, error) {
	// 配置GORM
	config := &gorm.Config{
		Logger: logger.Default.LogMode(logger.Info),
		NowFunc: func() time.Time {
			return time.Now().Local()
		},
	}

	// 连接MySQL数据库
	db, err := gorm.Open(mysql.Open(databaseURL), config)
	if err != nil {
		return nil, err
	}

	// 设置连接池
	sqlDB, err := db.DB()
	if err != nil {
		return nil, err
	}
	
	sqlDB.SetMaxIdleConns(10)
	sqlDB.SetMaxOpenConns(100)
	sqlDB.SetConnMaxLifetime(time.Hour)

	// 自动迁移数据库表
	err = db.AutoMigrate(
		&models.Site{},
		&models.UnifiedKey{},
		&models.RequestLog{},
		&models.SystemConfig{},
	)
	if err != nil {
		return nil, err
	}

	return db, nil
}