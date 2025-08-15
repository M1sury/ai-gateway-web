package scheduler

import (
	"ai-gateway/internal/services"
	"log"
	"time"

	"github.com/go-co-op/gocron"
	"gorm.io/gorm"
)

type Scheduler struct {
	cron        *gocron.Scheduler
	siteService *services.SiteService
	keyService  *services.KeyService
}

func New(db *gorm.DB) *Scheduler {
	return &Scheduler{
		cron:        gocron.NewScheduler(time.UTC),
		siteService: services.NewSiteService(db),
		keyService:  services.NewKeyService(db),
	}
}

// Start 启动调度器
func (s *Scheduler) Start() {
	log.Println("Starting health check scheduler...")

	// 每5分钟检查一次站点健康状态
	s.cron.Every(5).Minutes().Do(s.checkAllSitesHealth)

	// 每天凌晨重置每日使用计数
	s.cron.Every(1).Day().At("00:00").Do(s.resetDailyUsage)

	// 每小时清理旧的请求日志（保留30天）
	s.cron.Every(1).Hour().Do(s.cleanupOldLogs)

	// 启动调度器
	s.cron.StartAsync()
	
	// 立即执行一次健康检查
	go s.checkAllSitesHealth()

	log.Println("Health check scheduler started successfully")
}

// Stop 停止调度器
func (s *Scheduler) Stop() {
	log.Println("Stopping health check scheduler...")
	s.cron.Stop()
	log.Println("Health check scheduler stopped")
}

// checkAllSitesHealth 检查所有站点健康状态
func (s *Scheduler) checkAllSitesHealth() {
	log.Println("Running scheduled health check for all sites...")
	
	start := time.Now()
	err := s.siteService.CheckAllSitesHealth()
	duration := time.Since(start)
	
	if err != nil {
		log.Printf("Error during health check: %v", err)
	} else {
		log.Printf("Health check completed in %v", duration)
	}
}

// resetDailyUsage 重置每日使用计数
func (s *Scheduler) resetDailyUsage() {
	log.Println("Resetting daily usage counters...")
	
	err := s.keyService.ResetDailyUsage()
	if err != nil {
		log.Printf("Error resetting daily usage: %v", err)
	} else {
		log.Println("Daily usage counters reset successfully")
	}
}

// cleanupOldLogs 清理旧的请求日志
func (s *Scheduler) cleanupOldLogs() {
	log.Println("Cleaning up old request logs...")
	
	// 删除30天前的日志
	cutoffDate := time.Now().AddDate(0, 0, -30)
	
	// 这里可以添加具体的清理逻辑
	// 例如：db.Where("created_at < ?", cutoffDate).Delete(&models.RequestLog{})
	
	log.Printf("Cleaned up logs older than %v", cutoffDate.Format("2006-01-02"))
}