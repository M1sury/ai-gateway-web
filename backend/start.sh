#!/bin/bash

# AI Gateway 启动脚本

set -e

echo "🚀 启动 AI Gateway..."

# 检查Go环境
if ! command -v go &> /dev/null; then
    echo "❌ Go环境未安装，请先安装Go 1.21+版本"
    exit 1
fi

# 检查MySQL连接（可选）
# echo "🔍 检查MySQL连接..."
# mysql -u root -p -e "SELECT 1;" > /dev/null 2>&1 || echo "⚠️ MySQL连接失败，请确保数据库正在运行"

# 创建日志目录
mkdir -p logs

# 加载环境变量
if [ -f .env ]; then
    echo "📄 加载环境配置..."
    export $(cat .env | grep -v '^#' | xargs)
else
    echo "⚠️ 未找到.env文件，使用默认配置"
fi

# 安装依赖
echo "📦 安装Go依赖包..."
go mod download

# 检查数据库连接
echo "🔍 检查数据库连接..."
if [ -z "$DATABASE_URL" ]; then
    echo "⚠️ DATABASE_URL未设置，请检查环境配置"
    export DATABASE_URL="root:password@tcp(localhost:3306)/ai_gateway?charset=utf8mb4&parseTime=True&loc=Local"
fi

# 启动服务
echo "🎯 启动AI Gateway服务..."
echo "📍 服务地址: http://localhost:${PORT:-8080}"
echo "📊 管理界面: http://localhost:${PORT:-8080}/health"
echo ""
echo "按 Ctrl+C 停止服务"
echo ""

# 运行服务
go run main.go 2>&1 | tee logs/ai-gateway.log