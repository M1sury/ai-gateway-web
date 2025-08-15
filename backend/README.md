# AI Gateway - AI 公益站点聚合网关

AI Gateway 是一个用于聚合和管理多个公益 AI 服务站点的网关系统，提供统一的访问接口、健康检查、负载均衡和请求转发功能。

## 功能特性

### 核心功能
- 🌐 **站点管理** - 添加、删除、更新公益 AI 站点
- 🔑 **统一密钥** - 生成和管理统一访问密钥
- ❤️ **健康检查** - 自动监控站点可用性
- 🔄 **负载均衡** - 智能请求分发和故障转移
- 📊 **统计分析** - 请求统计和性能监控
- 🛡️ **安全认证** - API 密钥验证和访问控制

### 技术特性
- 基于 **Go + Gin** 构建的高性能 HTTP 服务
- **MySQL** 数据存储，支持 GORM ORM
- **gocron** 定时任务调度器
- RESTful API 设计
- 完善的错误处理和日志记录

## 快速开始

### 环境要求
- Go 1.21+
- MySQL 5.7+
- Git

### 安装步骤

1. **克隆项目**
```bash
git clone <repository-url>
cd ai-gateway-web
```

2. **安装依赖**
```bash
go mod download
```

3. **配置数据库**
```bash
# 创建MySQL数据库
mysql -u root -p
CREATE DATABASE ai_gateway;

# 导入数据库结构
mysql -u root -p ai_gateway < database/schema.sql
```

4. **配置环境变量**
```bash
cp .env.example .env
# 编辑 .env 文件，设置数据库连接等配置
```

5. **运行服务**
```bash
go run main.go
```

服务启动后会在 `http://localhost:8080` 提供 API 服务。

## API 接口文档

### 站点管理 API

#### 添加新站点
```bash
POST /api/sites
Content-Type: application/json

{
  "name": "CharityAI Central",
  "url": "https://api.charityai.org",
  "api_key": "sk-charity-demo-key-123",
  "health_endpoint": "/health"
}
```

#### 获取所有站点
```bash
GET /api/sites?page=1&limit=10
```

#### 获取单个站点
```bash
GET /api/sites/{id}
```

#### 更新站点
```bash
PUT /api/sites/{id}
Content-Type: application/json

{
  "name": "Updated Site Name",
  "is_active": true
}
```

#### 删除站点
```bash
DELETE /api/sites/{id}
```

#### 手动健康检查
```bash
POST /api/sites/{id}/health-check
```

### 统一密钥管理 API

#### 生成新密钥
```bash
POST /api/keys
Content-Type: application/json

{
  "user_label": "Production App Key",
  "key_type": "production"
}
```

#### 获取所有密钥
```bash
GET /api/keys?page=1&limit=10
```

#### 获取密钥统计
```bash
GET /api/keys/{id}/stats
```

#### 更新密钥
```bash
PUT /api/keys/{id}
Content-Type: application/json

{
  "user_label": "Updated Key Name",
  "is_enabled": true
}
```

#### 删除密钥
```bash
DELETE /api/keys/{id}
```

### 代理转发 API

#### 聊天完成
```bash
POST /v1/chat/completions
Authorization: Bearer ag_prod_k8x9w2m7n3q5r1p6t4y7u2i5o8p1q4
Content-Type: application/json

{
  "model": "gpt-3.5-turbo",
  "messages": [
    {"role": "user", "content": "Hello, how are you?"}
  ]
}
```

#### 文本完成
```bash
POST /v1/completions
Authorization: Bearer your-unified-api-key
Content-Type: application/json

{
  "model": "text-davinci-003",
  "prompt": "Hello world",
  "max_tokens": 100
}
```

#### 获取模型列表
```bash
GET /v1/models
Authorization: Bearer your-unified-api-key
```

### 系统统计 API

#### 获取系统概览
```bash
GET /api/stats/summary
```

#### 获取每日趋势
```bash
GET /api/stats/daily-trend?days=7
```

### 系统健康检查
```bash
GET /health
```

## 配置说明

### 环境变量

| 变量名 | 描述 | 默认值 |
|--------|------|---------|
| `ENVIRONMENT` | 运行环境 | `development` |
| `PORT` | 服务端口 | `8080` |
| `DATABASE_URL` | MySQL 连接字符串 | - |
| `HEALTH_CHECK_INTERVAL` | 健康检查间隔(分钟) | `5` |
| `MAX_RESPONSE_TIME` | 最大响应时间(毫秒) | `30000` |
| `RETRY_ATTEMPTS` | 重试次数 | `3` |
| `DAILY_REQUEST_LIMIT` | 每日请求限制 | `10000` |

### 数据库表结构

#### sites 表 - 站点信息
- `id` - 主键
- `name` - 站点名称
- `url` - API 基础 URL
- `api_key` - 站点 API 密钥
- `health_endpoint` - 健康检查端点
- `is_active` - 是否启用
- `health_status` - 健康状态 (healthy/warning/error)
- `last_checked_at` - 最后检查时间
- `response_time` - 响应时间

#### unified_keys 表 - 统一密钥
- `id` - 主键
- `api_key` - 生成的统一 API 密钥
- `user_label` - 用户标识标签
- `key_type` - 密钥类型
- `is_enabled` - 是否启用
- `usage_count_daily` - 今日使用次数
- `usage_count_total` - 总使用次数
- `last_used_at` - 最后使用时间

#### request_logs 表 - 请求日志
- `id` - 主键
- `unified_key_id` - 统一密钥 ID
- `target_site_id` - 目标站点 ID
- `method` - HTTP 方法
- `endpoint` - 请求端点
- `response_status` - 响应状态码
- `response_time` - 响应时间
- `created_at` - 创建时间

## 系统架构

### 核心组件

1. **站点管理器 (SiteService)**
   - 管理公益 AI 站点
   - 执行健康检查
   - 维护站点状态

2. **密钥管理器 (KeyService)**
   - 生成和管理统一密钥
   - 验证 API 密钥
   - 统计使用情况

3. **代理服务 (ProxyService)**
   - 请求转发和负载均衡
   - 失败重试机制
   - 请求日志记录

4. **健康检查调度器 (Scheduler)**
   - 定时健康检查
   - 自动故障转移
   - 日志清理

### 负载均衡策略

- **轮询算法**: 依次向每个健康的站点转发请求
- **故障转移**: 当目标站点失败时自动重试其他站点
- **健康检查**: 定期检查站点可用性，自动启用/禁用站点

### 安全特性

- API 密钥认证
- 请求频率限制（规划中）
- 访问日志记录
- 敏感信息脱敏

## 监控和日志

### 健康检查
- 每5分钟自动检查所有站点
- 响应时间监控
- 错误率统计

### 请求日志
- 记录所有代理请求
- 包含响应时间、状态码、错误信息
- 支持统计分析

### 系统监控
- 站点可用性统计
- API 密钥使用情况
- 每日请求趋势

## 部署建议

### 生产环境
```bash
# 设置生产环境变量
export ENVIRONMENT=production
export PORT=8080
export DATABASE_URL="user:password@tcp(localhost:3306)/ai_gateway"

# 编译和运行
go build -o ai-gateway main.go
./ai-gateway
```

### Docker 部署（规划中）
```dockerfile
FROM golang:1.21-alpine AS builder
WORKDIR /app
COPY . .
RUN go build -o ai-gateway main.go

FROM alpine:latest
RUN apk --no-cache add ca-certificates
WORKDIR /root/
COPY --from=builder /app/ai-gateway .
CMD ["./ai-gateway"]
```

## 开发指南

### 项目结构
```
ai-gateway-web/
├── main.go                 # 应用入口
├── go.mod                  # Go 模块依赖
├── database/
│   └── schema.sql         # 数据库结构
├── internal/
│   ├── config/            # 配置管理
│   ├── database/          # 数据库连接
│   ├── handlers/          # HTTP 处理器
│   ├── middleware/        # 中间件
│   ├── models/            # 数据模型
│   ├── services/          # 业务逻辑
│   └── scheduler/         # 定时任务
└── prototype/
    └── ai-gateway-darkmode.html  # 前端原型
```

### 添加新功能
1. 在 `models` 包中定义数据模型
2. 在 `services` 包中实现业务逻辑
3. 在 `handlers` 包中添加 HTTP 处理器
4. 在 `main.go` 中注册路由

## 贡献指南

欢迎提交 Issue 和 Pull Request 来改进这个项目！

### 开发流程
1. Fork 项目
2. 创建功能分支
3. 编写代码和测试
4. 提交 Pull Request

## 许可证

MIT License

## 联系方式

如有问题或建议，请通过以下方式联系：
- GitHub Issues
- Email: support@ai-gateway.com

---

**注意**: 这是一个开源的公益项目，旨在为公益 AI 服务提供统一的访问网关。请确保遵守各个公益站点的使用条款和限制。