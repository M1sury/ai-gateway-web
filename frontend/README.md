# AI Gateway Web - 前端管理控制台

一个现代化的 React + TypeScript 管理界面，用于管理 AI Gateway 系统的站点、API 密钥和监控数据。

## ✨ 功能特性

- 🎯 **站点管理**: 添加、编辑、删除和监控 AI 服务站点
- 🔑 **API 密钥管理**: 生成、管理和跟踪 API 密钥使用情况
- 📊 **数据分析**: 实时监控请求量、成功率和系统性能
- ⚙️ **系统设置**: 配置健康检查、API 限制和通知设置
- 🌓 **深色模式**: 支持浅色/深色主题切换
- 📱 **响应式设计**: 完美适配桌面端、平板和移动设备
- 🔄 **实时更新**: 自动刷新数据和状态监控

## 🛠️ 技术栈

- **框架**: React 18 + TypeScript
- **构建工具**: Vite
- **UI 库**: Tailwind CSS + Custom Components
- **状态管理**: React Query (TanStack Query)
- **表单处理**: React Hook Form + Zod 验证
- **路由**: React Router DOM v6
- **图标**: Lucide React
- **通知**: Sonner
- **开发工具**: ESLint + TypeScript

## 🚀 快速开始

### 环境要求

- Node.js >= 16.0.0
- npm >= 7.0.0 (或 yarn >= 1.22.0)

### 安装依赖

```bash
cd frontend
npm install
```

### 开发模式

```bash
npm run dev
```

应用将在 [http://localhost:3000](http://localhost:3000) 启动

### 生产构建

```bash
npm run build
```

构建文件将生成在 `dist/` 目录

### 预览构建

```bash
npm run preview
```

## 📁 项目结构

```
frontend/
├── src/
│   ├── components/          # 组件库
│   │   ├── ui/             # 基础 UI 组件
│   │   ├── layout/         # 布局组件
│   │   ├── sites/          # 站点相关组件
│   │   ├── keys/           # 密钥相关组件
│   │   └── common/         # 通用组件
│   ├── pages/              # 页面组件
│   │   ├── SitesPage.tsx   # 站点管理页面
│   │   ├── ApiKeysPage.tsx # API 密钥页面
│   │   ├── AnalyticsPage.tsx # 数据分析页面
│   │   └── SettingsPage.tsx # 设置页面
│   ├── services/           # API 服务
│   │   └── api.ts          # API 客户端
│   ├── hooks/              # 自定义 Hooks
│   ├── types/              # TypeScript 类型定义
│   ├── utils/              # 工具函数
│   └── App.tsx             # 应用入口
├── public/                 # 静态资源
└── package.json
```

## 🔧 配置说明

### API 代理配置

在 `vite.config.ts` 中配置了 API 代理：

```typescript
server: {
  proxy: {
    '/api': 'http://localhost:8080',  // 管理 API
    '/v1': 'http://localhost:8080',   // 代理 API  
    '/health': 'http://localhost:8080' // 健康检查
  }
}
```

### 环境变量

支持的环境变量：

```env
VITE_API_BASE_URL=http://localhost:8080  # API 基础地址
VITE_APP_TITLE=AI Gateway Admin         # 应用标题
```

## 🎨 主题系统

应用支持深色/浅色主题：

- 使用 `useTheme` Hook 管理主题状态
- 主题偏好保存在 localStorage
- 支持系统主题自动检测
- 完整的 CSS 变量系统支持

## 📱 响应式设计

- **桌面端**: >= 1024px - 完整功能布局
- **平板**: 768px - 1023px - 适配触控操作
- **移动端**: < 768px - 优化的移动体验

## 🔒 类型安全

项目使用 TypeScript 和 Zod 确保类型安全：

- 完整的 API 类型定义
- 表单验证 Schema
- 严格的 TypeScript 配置
- 自动类型推导

## 🧪 开发工具

### 代码质量

```bash
npm run lint          # 运行 ESLint
npm run lint:fix      # 自动修复 ESLint 错误
npm run type-check    # TypeScript 类型检查
```

### 构建分析

```bash
npm run build         # 生产构建
npm run preview       # 预览构建结果
```

## 📡 API 集成

### 站点管理 API

- `GET /api/sites` - 获取站点列表
- `POST /api/sites` - 创建新站点
- `PUT /api/sites/:id` - 更新站点
- `DELETE /api/sites/:id` - 删除站点
- `POST /api/sites/:id/health-check` - 健康检查

### 密钥管理 API

- `GET /api/keys` - 获取密钥列表
- `POST /api/keys` - 生成新密钥
- `PUT /api/keys/:id` - 更新密钥
- `DELETE /api/keys/:id` - 删除密钥
- `GET /api/keys/:id/stats` - 获取密钥统计

### 统计分析 API

- `GET /api/stats/summary` - 系统概览
- `GET /api/stats/daily-trend` - 每日趋势

## 🚀 部署指南

### 前端部署

1. **构建应用**
```bash
npm run build
```

2. **部署到 Nginx**
```nginx
server {
    listen 80;
    server_name your-domain.com;
    root /path/to/dist;
    index index.html;
    
    location / {
        try_files $uri $uri/ /index.html;
    }
    
    location /api {
        proxy_pass http://localhost:8080;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }
}
```

3. **环境变量配置**
```bash
# 生产环境变量
VITE_API_BASE_URL=https://your-api-domain.com
VITE_APP_TITLE=AI Gateway Admin
```

### Docker 部署

```dockerfile
# Dockerfile
FROM node:18-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
RUN npm run build

FROM nginx:alpine
COPY --from=builder /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/nginx.conf
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
```

## 🤝 贡献指南

1. Fork 项目
2. 创建特性分支 (`git checkout -b feature/amazing-feature`)
3. 提交更改 (`git commit -m 'Add amazing feature'`)
4. 推送分支 (`git push origin feature/amazing-feature`)
5. 创建 Pull Request

## 📄 许可证

MIT License - 详见 [LICENSE](LICENSE) 文件

## 🆘 故障排除

### 常见问题

**Q: API 请求失败？**
A: 检查后端服务是否运行在正确端口，确认代理配置正确。

**Q: 样式不显示？**
A: 确保 Tailwind CSS 配置正确，检查 PostCSS 配置。

**Q: TypeScript 错误？**
A: 运行 `npm run type-check` 检查类型错误，确保所有依赖版本兼容。

### 性能优化

- 使用 React.memo() 优化组件渲染
- 通过 React Query 缓存 API 数据
- 懒加载页面组件
- 图片资源优化

## 📞 技术支持

如有问题或建议，请通过以下方式联系：

- 创建 GitHub Issue
- 邮件: support@ai-gateway.com
- 文档: [完整文档地址]

---

**AI Gateway Web** - 让 AI 服务管理变得简单高效 🚀