# AI Gateway 完整 API 端点列表

## 第一阶段 MVP 必备 API 端点

### 1. 系统健康检查
- `GET /health` - 系统健康状态检查

### 2. 站点管理 API
- `POST /api/sites` - 添加新的公益站点
- `GET /api/sites` - 获取所有站点列表（支持分页）
- `GET /api/sites/{id}` - 获取单个站点详情
- `PUT /api/sites/{id}` - 更新站点信息
- `DELETE /api/sites/{id}` - 删除站点
- `POST /api/sites/{id}/health-check` - 手动触发健康检查

### 3. 统一密钥管理 API
- `POST /api/keys` - 生成新的统一API密钥
- `GET /api/keys` - 获取所有密钥列表（支持分页）
- `GET /api/keys/{id}` - 获取单个密钥详情
- `PUT /api/keys/{id}` - 更新密钥（启用/禁用、修改标签）
- `DELETE /api/keys/{id}` - 删除密钥
- `GET /api/keys/{id}/stats` - 获取密钥使用统计

### 4. 代理转发 API (兼容OpenAI格式)
- `POST /v1/chat/completions` - 聊天完成代理
- `POST /v1/completions` - 文本完成代理
- `GET /v1/models` - 获取可用模型列表
- `ANY /v1/*path` - 通用代理转发（捕获其他端点）

### 5. 系统统计 API
- `GET /api/stats/summary` - 系统概览统计
- `GET /api/stats/daily-trend` - 每日请求趋势（可选天数参数）

## 请求/响应示例

### 站点管理

#### 添加站点
```http
POST /api/sites
Content-Type: application/json

{
  "name": "CharityAI Central",
  "url": "https://api.charityai.org",
  "api_key": "sk-charity-demo-key-123",
  "health_endpoint": "/health"
}

响应:
{
  "id": 1,
  "name": "CharityAI Central",
  "url": "https://api.charityai.org",
  "api_key": "sk-charity-demo-key-123",
  "health_endpoint": "/health",
  "is_active": true,
  "health_status": "healthy",
  "response_time": 0,
  "created_at": "2024-01-15T10:30:00Z",
  "updated_at": "2024-01-15T10:30:00Z"
}
```

#### 获取站点列表
```http
GET /api/sites?page=1&limit=10

响应:
{
  "sites": [
    {
      "id": 1,
      "name": "CharityAI Central",
      "url": "https://api.charityai.org",
      "health_status": "healthy",
      "is_active": true,
      "response_time": 187,
      "last_checked_at": "2024-01-15T10:25:00Z"
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 1
  }
}
```

### 密钥管理

#### 生成密钥
```http
POST /api/keys
Content-Type: application/json

{
  "user_label": "Production App Key",
  "key_type": "production"
}

响应:
{
  "id": 1,
  "api_key": "ag_prod_k8x9w2m7n3q5r1p6t4y7u2i5o8p1q4",
  "user_label": "Production App Key",
  "key_type": "production",
  "is_enabled": true,
  "usage_count_daily": 0,
  "usage_count_total": 0,
  "created_at": "2024-01-15T10:30:00Z"
}
```

#### 获取密钥统计
```http
GET /api/keys/1/stats

响应:
{
  "key": {
    "id": 1,
    "api_key": "ag_prod_k8x9w2m7n3q5r1p6t4y7u2i5o8p1q4",
    "user_label": "Production App Key",
    "usage_count_daily": 147,
    "usage_count_total": 2831
  },
  "daily_stats": [
    {"date": "2024-01-09", "count": 203},
    {"date": "2024-01-10", "count": 245},
    {"date": "2024-01-11", "count": 189}
  ],
  "error_rate_24h": 2.3,
  "total_requests": 147,
  "error_requests": 3
}
```

### 代理转发

#### 聊天完成
```http
POST /v1/chat/completions
Authorization: Bearer ag_prod_k8x9w2m7n3q5r1p6t4y7u2i5o8p1q4
Content-Type: application/json

{
  "model": "gpt-3.5-turbo",
  "messages": [
    {"role": "user", "content": "Hello, how are you?"}
  ],
  "max_tokens": 100,
  "temperature": 0.7
}

响应: (代理到后端站点的实际响应)
{
  "id": "chatcmpl-123",
  "object": "chat.completion",
  "created": 1677652288,
  "choices": [{
    "index": 0,
    "message": {
      "role": "assistant",
      "content": "Hello! I'm doing well, thank you for asking. How can I help you today?"
    },
    "finish_reason": "stop"
  }],
  "usage": {
    "prompt_tokens": 13,
    "completion_tokens": 17,
    "total_tokens": 30
  }
}
```

### 系统统计

#### 系统概览
```http
GET /api/stats/summary

响应:
{
  "total_sites": 4,
  "active_sites": 3,
  "healthy_sites": 2,
  "sites_with_issues": 1,
  "total_keys": 5,
  "active_keys": 4,
  "total_requests_24h": 2847,
  "average_response_time": 234.5,
  "success_rate": 97.8
}
```

#### 每日趋势
```http
GET /api/stats/daily-trend?days=7

响应:
{
  "daily_trend": [
    {"date": "2024-01-09", "total_requests": 1247, "success_requests": 1220, "error_requests": 27},
    {"date": "2024-01-10", "total_requests": 1389, "success_requests": 1356, "error_requests": 33}
  ],
  "summary": {
    "total_requests": 8965,
    "success_rate": 97.2,
    "error_rate": 2.8,
    "period_days": 7
  }
}
```

## 错误响应格式

所有API错误都遵循统一格式：

```json
{
  "error": "Error description message",
  "code": "ERROR_CODE",
  "details": "Additional error details (optional)"
}
```

常见错误码：
- `INVALID_REQUEST` - 请求参数无效
- `NOT_FOUND` - 资源不存在
- `UNAUTHORIZED` - 未授权访问
- `FORBIDDEN` - 权限不足
- `RATE_LIMIT_EXCEEDED` - 频率限制
- `INTERNAL_ERROR` - 内部服务器错误
- `SERVICE_UNAVAILABLE` - 服务不可用

## 认证机制

### API密钥认证
所有代理转发请求都需要在Authorization头中提供有效的API密钥：

```
Authorization: Bearer ag_prod_k8x9w2m7n3q5r1p6t4y7u2i5o8p1q4
```

### 管理API访问
管理API（/api/*）目前不需要认证，但在生产环境中应该添加适当的认证机制。

## 速率限制

- 每个API密钥默认限制：10,000 请求/天
- 健康检查间隔：5分钟
- 最大响应时间：30秒
- 重试次数：3次

## 分页参数

支持分页的API都接受以下查询参数：
- `page` - 页码（从1开始，默认1）
- `limit` - 每页数量（默认50，最大100）

分页响应格式：
```json
{
  "data": [...],
  "pagination": {
    "page": 1,
    "limit": 50,
    "total": 150
  }
}
```