# AI Gateway Web - 完整解决方案

AI Gateway 是一个用于公益AI服务站点的聚合网关平台，提供统一的访问接口、健康监控、负载均衡和请求转发功能。

## 🏗️ 项目架构

```
ai-gateway-web/
├── backend/                 # Go 后端服务
│   ├── internal/           # 内部包
│   │   ├── config/         # 配置管理
│   │   ├── database/       # 数据库连接
│   │   ├── handlers/       # HTTP 处理器
│   │   ├── middleware/     # 中间件
│   │   ├── models/         # 数据模型
│   │   ├── scheduler/      # 定时任务
│   │   └── services/       # 业务逻辑
│   ├── database/           # 数据库脚本
│   ├── main.go            # 应用入口
│   └── README.md          # 后端文档
├── frontend/               # React 前端应用
│   ├── src/               # 源代码
│   │   ├── components/    # 组件库
│   │   ├── pages/         # 页面组件
│   │   ├── services/      # API 服务
│   │   ├── hooks/         # 自定义 Hooks
│   │   ├── types/         # TypeScript 类型
│   │   └── utils/         # 工具函数
│   └── README.md          # 前端文档
├── prototype/              # 设计原型
└── README.md              # 项目总览
```

## ✨ 核心功能

### 🔧 后端服务 (Go)
- **站点管理**: 注册、管理和监控AI服务站点
- **健康检查**: 自动监控站点可用性和响应时间
- **负载均衡**: 智能请求分发和故障转移
- **API 密钥管理**: 统一的访问控制和使用跟踪
- **请求代理**: 兼容OpenAI格式的API转发
- **数据统计**: 详细的使用分析和性能监控

### 🎨 前端管理界面 (React)
- **现代化界面**: 基于React + TypeScript的响应式设计
- **实时监控**: 动态数据更新和状态显示
- **站点管理**: 可视化的站点配置和监控
- **密钥管理**: 安全的API密钥生成和管理
- **数据分析**: 直观的图表和统计报告
- **主题支持**: 深色/浅色模式切换

## 🚀 快速开始

### 环境要求

- **后端**: Go 1.20+, MySQL 8.0+
- **前端**: Node.js 16+, npm 7+
- **其他**: Git, curl

### 1. 克隆项目

```bash
git clone https://github.com/your-org/ai-gateway-web.git
cd ai-gateway-web
```

### 2. 启动后端服务

```bash
cd backend

# 安装依赖
go mod download

# 配置数据库
mysql -u root -p -e "CREATE DATABASE ai_gateway;"
mysql -u root -p ai_gateway < database/schema.sql

# 配置环境变量
cp .env.example .env
# 编辑 .env 文件设置数据库连接

# 启动服务
go run main.go
```

后端服务将在 http://localhost:8080 启动

### 3. 启动前端服务

```bash
cd frontend

# 安装依赖
npm install

# 启动开发服务器
npm run dev
```

前端应用将在 http://localhost:3000 启动

### 4. 快速启动脚本

**Linux/Mac:**
```bash
# 后端
cd backend && ./start.sh

# 前端  
cd frontend && ./start.sh
```

**Windows:**
```cmd
# 后端
cd backend && start.bat

# 前端
cd frontend && start.bat
```

## 📡 API 文档

### 管理 API (`/api/*`)
- 站点管理: 增删改查站点配置
- 密钥管理: 生成和管理API密钥  
- 统计查询: 获取系统使用数据
- 健康检查: 监控站点状态

### 代理 API (`/v1/*`)
- 兼容 OpenAI API 格式
- 自动负载均衡和故障转移
- 请求日志和使用统计
- Bearer Token 认证

详细API文档请参考 `backend/API_ENDPOINTS.md`

## 🏗️ 部署指南

### Docker 部署 (推荐)

```bash
# 构建镜像
docker build -t ai-gateway-backend ./backend
docker build -t ai-gateway-frontend ./frontend

# 使用 docker-compose
docker-compose up -d
```

### 传统部署

**后端部署:**
```bash
cd backend
go build -o ai-gateway main.go
./ai-gateway
```

**前端部署:**
```bash
cd frontend
npm run build
# 将 dist/ 目录部署到 nginx 或其他静态服务器
```

### 生产环境配置

1. **数据库优化**: 配置MySQL连接池和索引
2. **反向代理**: 使用Nginx处理静态文件和SSL
3. **监控日志**: 配置日志收集和监控告警
4. **安全设置**: 启用CORS、限流和API认证

## 🧪 测试

### 后端测试

```bash
cd backend
chmod +x test_api.sh
./test_api.sh
```

### 前端测试

```bash
cd frontend
npm run lint
npm run type-check
```

## 📊 监控和运维

### 健康检查
- 系统健康: `GET /health`
- 站点监控: 每5分钟自动检查
- 性能指标: 响应时间、错误率统计

### 日志管理
- 请求日志: 完整的API调用记录
- 错误日志: 异常和故障信息
- 性能日志: 响应时间和资源使用

### 告警通知
- Webhook集成
- 邮件通知
- 站点离线告警
- 性能异常提醒

## 🤝 贡献指南

1. Fork 项目到个人账户
2. 创建功能分支: `git checkout -b feature/new-feature`
3. 提交更改: `git commit -am 'Add new feature'`
4. 推送分支: `git push origin feature/new-feature`
5. 提交 Pull Request

### 开发规范

- **Go代码**: 遵循标准Go代码规范，使用gofmt格式化
- **React代码**: 使用ESLint和Prettier，遵循TypeScript最佳实践
- **提交信息**: 使用约定式提交格式
- **测试覆盖**: 为新功能编写对应测试

## 📄 许可证

本项目基于 MIT 许可证开源 - 详见 [LICENSE](LICENSE) 文件

## 🛟 获取帮助

- **文档**: [完整文档地址]
- **Issues**: [GitHub Issues](https://github.com/your-org/ai-gateway-web/issues)
- **讨论**: [GitHub Discussions](https://github.com/your-org/ai-gateway-web/discussions)
- **邮件**: support@ai-gateway.com

## 🗺️ 发展路线

### v1.1 计划功能
- [ ] 用户认证和权限管理
- [ ] 更多数据分析图表
- [ ] API版本管理
- [ ] 自动扩缩容支持

### v1.2 计划功能  
- [ ] 插件系统
- [ ] 多租户支持
- [ ] 集群部署
- [ ] 高级监控仪表板

---

**AI Gateway** - 让公益AI服务更加简单、可靠、高效 🚀

![GitHub stars](https://img.shields.io/github/stars/your-org/ai-gateway-web)
![GitHub forks](https://img.shields.io/github/forks/your-org/ai-gateway-web)  
![GitHub issues](https://img.shields.io/github/issues/your-org/ai-gateway-web)
![License](https://img.shields.io/github/license/your-org/ai-gateway-web)