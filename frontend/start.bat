@echo off
REM AI Gateway Frontend 启动脚本 (Windows)

echo 🚀 启动 AI Gateway 前端开发服务器...

REM 检查 Node.js 是否安装
where node >nul 2>nul
if %errorlevel% neq 0 (
    echo ❌ 错误: 未找到 Node.js
    echo    请先安装 Node.js 16 或更高版本
    pause
    exit /b 1
)

REM 检查是否已安装依赖
if not exist node_modules (
    echo 📦 安装依赖包...
    npm install
    if %errorlevel% neq 0 (
        echo ❌ 依赖安装失败
        pause
        exit /b 1
    )
)

REM 检查后端服务连接
echo 🔍 检查后端服务连接...
curl -f -s http://localhost:8080/health >nul 2>nul
if %errorlevel% equ 0 (
    echo ✅ 后端服务连接正常
) else (
    echo ⚠️  警告: 后端服务 (localhost:8080) 可能未运行
    echo    前端将启动，但API调用可能失败
    echo    请确保后端服务正在运行
)

REM 启动开发服务器
echo 🌟 启动前端开发服务器...
echo    地址: http://localhost:3000
echo    按 Ctrl+C 停止服务器
echo.

npm run dev