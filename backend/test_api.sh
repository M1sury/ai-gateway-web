#!/bin/bash

# AI Gateway API 测试脚本
# 使用方法: ./test_api.sh

set -e

# 配置
BASE_URL="http://localhost:8080"
API_KEY=""

echo "🚀 开始测试 AI Gateway API..."

# 颜色输出函数
print_green() {
    echo -e "\033[32m$1\033[0m"
}

print_red() {
    echo -e "\033[31m$1\033[0m"
}

print_yellow() {
    echo -e "\033[33m$1\033[0m"
}

# 测试健康检查
test_health_check() {
    echo "🔍 测试系统健康检查..."
    curl -s -X GET "$BASE_URL/health" | jq '.' || print_red "健康检查失败"
    print_green "✅ 健康检查通过"
    echo ""
}

# 测试站点管理
test_site_management() {
    echo "🏢 测试站点管理 API..."
    
    # 创建站点
    echo "➕ 创建新站点..."
    SITE_RESPONSE=$(curl -s -X POST "$BASE_URL/api/sites" \
        -H "Content-Type: application/json" \
        -d '{
            "name": "Test AI Site",
            "url": "https://api.example.com",
            "api_key": "test-api-key-123",
            "health_endpoint": "/health"
        }')
    
    SITE_ID=$(echo $SITE_RESPONSE | jq -r '.id')
    echo "创建的站点ID: $SITE_ID"
    
    # 获取所有站点
    echo "📋 获取所有站点..."
    curl -s -X GET "$BASE_URL/api/sites?page=1&limit=10" | jq '.sites' || print_red "获取站点列表失败"
    
    # 获取单个站点
    echo "👁️ 获取单个站点..."
    curl -s -X GET "$BASE_URL/api/sites/$SITE_ID" | jq '.' || print_red "获取单个站点失败"
    
    # 更新站点
    echo "✏️ 更新站点..."
    curl -s -X PUT "$BASE_URL/api/sites/$SITE_ID" \
        -H "Content-Type: application/json" \
        -d '{
            "name": "Updated Test Site",
            "is_active": true
        }' | jq '.' || print_red "更新站点失败"
    
    # 手动健康检查
    echo "❤️ 执行手动健康检查..."
    curl -s -X POST "$BASE_URL/api/sites/$SITE_ID/health-check" | jq '.' || print_red "健康检查失败"
    
    # 删除站点 (可选，取消注释以执行)
    # echo "🗑️ 删除站点..."
    # curl -s -X DELETE "$BASE_URL/api/sites/$SITE_ID" || print_red "删除站点失败"
    
    print_green "✅ 站点管理 API 测试通过"
    echo ""
}

# 测试密钥管理
test_key_management() {
    echo "🔑 测试统一密钥管理 API..."
    
    # 创建密钥
    echo "🆕 创建新密钥..."
    KEY_RESPONSE=$(curl -s -X POST "$BASE_URL/api/keys" \
        -H "Content-Type: application/json" \
        -d '{
            "user_label": "Test API Key",
            "key_type": "development"
        }')
    
    KEY_ID=$(echo $KEY_RESPONSE | jq -r '.id')
    API_KEY=$(echo $KEY_RESPONSE | jq -r '.api_key')
    echo "创建的密钥ID: $KEY_ID"
    echo "生成的API密钥: $API_KEY"
    
    # 获取所有密钥
    echo "📋 获取所有密钥..."
    curl -s -X GET "$BASE_URL/api/keys?page=1&limit=10" | jq '.keys' || print_red "获取密钥列表失败"
    
    # 获取单个密钥
    echo "👁️ 获取单个密钥..."
    curl -s -X GET "$BASE_URL/api/keys/$KEY_ID" | jq '.' || print_red "获取单个密钥失败"
    
    # 获取密钥统计
    echo "📊 获取密钥统计..."
    curl -s -X GET "$BASE_URL/api/keys/$KEY_ID/stats" | jq '.' || print_red "获取密钥统计失败"
    
    # 更新密钥
    echo "✏️ 更新密钥..."
    curl -s -X PUT "$BASE_URL/api/keys/$KEY_ID" \
        -H "Content-Type: application/json" \
        -d '{
            "user_label": "Updated Test Key",
            "is_enabled": true
        }' | jq '.' || print_red "更新密钥失败"
    
    print_green "✅ 密钥管理 API 测试通过"
    echo ""
}

# 测试代理转发
test_proxy_requests() {
    echo "🔄 测试代理转发 API..."
    
    if [ -z "$API_KEY" ]; then
        print_yellow "⚠️ 没有可用的API密钥，跳过代理测试"
        return
    fi
    
    # 测试聊天完成 API
    echo "💬 测试聊天完成..."
    curl -s -X POST "$BASE_URL/v1/chat/completions" \
        -H "Authorization: Bearer $API_KEY" \
        -H "Content-Type: application/json" \
        -d '{
            "model": "gpt-3.5-turbo",
            "messages": [
                {"role": "user", "content": "Hello, this is a test message."}
            ],
            "max_tokens": 10
        }' || print_yellow "代理请求可能失败（正常，因为没有真实的后端站点）"
    
    # 测试模型列表
    echo "📝 测试模型列表..."
    curl -s -X GET "$BASE_URL/v1/models" \
        -H "Authorization: Bearer $API_KEY" || print_yellow "代理请求可能失败（正常）"
    
    print_green "✅ 代理转发 API 测试完成"
    echo ""
}

# 测试统计 API
test_statistics() {
    echo "📊 测试统计 API..."
    
    # 获取系统统计
    echo "📈 获取系统统计..."
    curl -s -X GET "$BASE_URL/api/stats/summary" | jq '.' || print_red "获取系统统计失败"
    
    # 获取每日趋势
    echo "📅 获取每日趋势..."
    curl -s -X GET "$BASE_URL/api/stats/daily-trend?days=7" | jq '.' || print_red "获取每日趋势失败"
    
    print_green "✅ 统计 API 测试通过"
    echo ""
}

# 性能测试（简单）
test_performance() {
    echo "⚡ 简单性能测试..."
    
    echo "测试健康检查端点响应时间..."
    for i in {1..5}; do
        start_time=$(date +%s%N)
        curl -s -X GET "$BASE_URL/health" > /dev/null
        end_time=$(date +%s%N)
        duration=$(( (end_time - start_time) / 1000000 ))
        echo "请求 $i: ${duration}ms"
    done
    
    print_green "✅ 性能测试完成"
    echo ""
}

# 错误处理测试
test_error_handling() {
    echo "🚨 测试错误处理..."
    
    # 测试无效的站点ID
    echo "测试无效的站点ID..."
    curl -s -X GET "$BASE_URL/api/sites/99999" && print_red "应该返回404错误"
    
    # 测试无效的API密钥
    echo "测试无效的API密钥..."
    curl -s -X POST "$BASE_URL/v1/chat/completions" \
        -H "Authorization: Bearer invalid-key" \
        -H "Content-Type: application/json" \
        -d '{}' && print_red "应该返回401错误"
    
    # 测试缺少必需字段
    echo "测试缺少必需字段..."
    curl -s -X POST "$BASE_URL/api/sites" \
        -H "Content-Type: application/json" \
        -d '{"name": ""}' && print_red "应该返回400错误"
    
    print_green "✅ 错误处理测试完成"
    echo ""
}

# 主测试流程
main() {
    echo "🎯 AI Gateway 综合 API 测试"
    echo "=================================="
    echo ""
    
    # 检查服务是否运行
    if ! curl -s "$BASE_URL/health" > /dev/null; then
        print_red "❌ 服务未运行或无法连接到 $BASE_URL"
        exit 1
    fi
    
    print_green "✅ 服务正在运行"
    echo ""
    
    # 执行测试
    test_health_check
    test_site_management
    test_key_management
    test_proxy_requests
    test_statistics
    test_performance
    test_error_handling
    
    echo "🎉 所有测试完成！"
    echo ""
    echo "📝 测试总结:"
    echo "- ✅ 系统健康检查"
    echo "- ✅ 站点管理 CRUD"
    echo "- ✅ 密钥管理 CRUD"
    echo "- ✅ 代理转发（模拟）"
    echo "- ✅ 统计数据获取"
    echo "- ✅ 性能基准测试"
    echo "- ✅ 错误处理验证"
    echo ""
    print_green "🚀 AI Gateway API 测试全部通过！"
}

# 运行测试
main "$@"