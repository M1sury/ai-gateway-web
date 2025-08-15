#!/bin/bash

# AI Gateway Frontend 启动脚本
# 确保后端服务运行在 localhost:8080

echo "🚀 启动 AI Gateway 前端开发服务器..."

# 检查 Node.js 版本
NODE_VERSION=$(node --version | cut -d'v' -f2 | cut -d'.' -f1)
if [ "$NODE_VERSION" -lt 16 ]; then
    echo "❌ 错误: 需要 Node.js 16 或更高版本"
    echo "   当前版本: $(node --version)"
    exit 1
fi

# 检查是否已安装依赖
if [ ! -d "node_modules" ]; then
    echo "📦 安装依赖包..."
    npm install
fi

# 检查后端服务是否运行
echo "🔍 检查后端服务连接..."
if curl -f -s http://localhost:8080/health > /dev/null 2>&1; then
    echo "✅ 后端服务连接正常"
else
    echo "⚠️  警告: 后端服务 (localhost:8080) 可能未运行"
    echo "   前端将启动，但API调用可能失败"
    echo "   请确保后端服务正在运行"
fi

# 启动开发服务器
echo "🌟 启动前端开发服务器..."
echo "   地址: http://localhost:3000"
echo "   按 Ctrl+C 停止服务器"
echo ""

npm run dev