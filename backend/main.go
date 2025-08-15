package main

import (
	"log"
	"os"

	"ai-gateway/internal/config"
	"ai-gateway/internal/database"
	"ai-gateway/internal/handlers"
	"ai-gateway/internal/middleware"
	"ai-gateway/internal/scheduler"

	"github.com/gin-gonic/gin"
	"github.com/joho/godotenv"
)

func main() {
	// 加载环境变量
	if err := godotenv.Load(); err != nil {
		log.Println("No .env file found, using system environment variables")
	}

	// 初始化配置
	cfg := config.Load()

	// 初始化数据库
	db, err := database.Initialize(cfg.DatabaseURL)
	if err != nil {
		log.Fatal("Failed to initialize database:", err)
	}

	// 初始化Gin引擎
	if cfg.Environment == "production" {
		gin.SetMode(gin.ReleaseMode)
	}
	r := gin.Default()

	// 添加中间件
	r.Use(middleware.CORS())
	r.Use(middleware.Logger())
	r.Use(middleware.ErrorHandler())

	// 初始化处理器
	h := handlers.New(db)

	// API路由组
	api := r.Group("/api")
	{
		// 站点管理
		sites := api.Group("/sites")
		{
			sites.POST("", h.CreateSite)
			sites.GET("", h.GetSites)
			sites.GET("/:id", h.GetSite)
			sites.PUT("/:id", h.UpdateSite)
			sites.DELETE("/:id", h.DeleteSite)
			sites.POST("/:id/health-check", h.CheckSiteHealth)
		}

		// 统一密钥管理
		keys := api.Group("/keys")
		{
			keys.POST("", h.CreateUnifiedKey)
			keys.GET("", h.GetUnifiedKeys)
			keys.GET("/:id", h.GetUnifiedKey)
			keys.PUT("/:id", h.UpdateUnifiedKey)
			keys.DELETE("/:id", h.DeleteUnifiedKey)
			keys.GET("/:id/stats", h.GetKeyStats)
		}

		// 系统统计
		stats := api.Group("/stats")
		{
			stats.GET("/summary", h.GetSystemStats)
			stats.GET("/daily-trend", h.GetDailyTrend)
		}
	}

	// 代理转发路由 (处理实际的AI请求)
	proxy := r.Group("/v1")
	proxy.Use(middleware.AuthenticateKey(db))
	{
		proxy.POST("/chat/completions", h.ProxyRequest)
		proxy.POST("/completions", h.ProxyRequest)
		proxy.GET("/models", h.ProxyRequest)
		proxy.Any("/*path", h.ProxyRequest) // 捕获所有其他请求
	}

	// 健康检查端点
	r.GET("/health", h.HealthCheck)

	// 启动健康检查调度器
	scheduler := scheduler.New(db)
	scheduler.Start()
	defer scheduler.Stop()

	// 启动服务器
	port := os.Getenv("PORT")
	if port == "" {
		port = "8080"
	}
	
	log.Printf("AI Gateway server starting on port %s", port)
	log.Fatal(r.Run(":" + port))
}