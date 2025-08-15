package config

import (
	"os"
	"strconv"
)

type Config struct {
	Environment         string
	DatabaseURL         string
	Port                string
	HealthCheckInterval int
	MaxResponseTime     int
	RetryAttempts       int
	DailyRequestLimit   int
}

func Load() *Config {
	return &Config{
		Environment:         getEnv("ENVIRONMENT", "development"),
		DatabaseURL:         getEnv("DATABASE_URL", "root:password@tcp(localhost:3306)/ai_gateway?charset=utf8mb4&parseTime=True&loc=Local"),
		Port:                getEnv("PORT", "8080"),
		HealthCheckInterval: getEnvAsInt("HEALTH_CHECK_INTERVAL", 5),
		MaxResponseTime:     getEnvAsInt("MAX_RESPONSE_TIME", 30000),
		RetryAttempts:       getEnvAsInt("RETRY_ATTEMPTS", 3),
		DailyRequestLimit:   getEnvAsInt("DAILY_REQUEST_LIMIT", 10000),
	}
}

func getEnv(key, defaultValue string) string {
	if value := os.Getenv(key); value != "" {
		return value
	}
	return defaultValue
}

func getEnvAsInt(key string, defaultValue int) int {
	if value := os.Getenv(key); value != "" {
		if intValue, err := strconv.Atoi(value); err == nil {
			return intValue
		}
	}
	return defaultValue
}
