# 部署指南

## 本地开发环境设置

### 1. 安装依赖
```bash
npm install
```

### 2. 启动开发服务器

**方式一：同时启动前端和后端（推荐）**
```bash
# 终端1：启动后端服务器
npm run server

# 终端2：启动前端开发服务器
npm run dev
```

**方式二：仅启动前端（使用模拟数据）**
```bash
npm run dev
```

### 3. 访问应用
- 前端应用：http://localhost:3000
- 后端API：http://localhost:3001

## 生产环境部署

### 前端部署（Vercel/Netlify）

#### Vercel 部署
1. 安装 Vercel CLI: `npm i -g vercel`
2. 在项目根目录执行: `vercel`
3. 按照提示完成部署配置

#### Netlify 部署
1. 构建项目: `npm run build`
2. 将 `dist` 目录拖拽到 Netlify 部署界面
3. 设置构建命令为 `npm run build`，发布目录为 `dist`

### 后端部署（Railway/Heroku）

#### Railway 部署
1. 连接 GitHub 仓库到 Railway
2. 设置启动命令: `npm run server`
3. 配置环境变量（如需要）

#### Heroku 部署
1. 创建 `Procfile` 文件:
```
web: node server/index.js
```
2. 部署到 Heroku:
```bash
heroku create your-app-name
git push heroku main
```

## 环境变量配置

创建 `.env` 文件：
```env
VITE_API_URL=http://localhost:3001
PORT=3001
NODE_ENV=production
```

## PDF文件配置

### 添加真实PDF文件
1. 将PDF文件放置在 `public/pdfs/` 目录
2. 更新 `src/App.jsx` 中的 `PDF_FILES` 数组：
```javascript
const PDF_FILES = [
  {
    id: 1,
    name: '你的电路图文件.pdf',
    path: '/pdfs/你的文件.pdf',
    description: '文件描述',
    size: '文件大小',
    pages: 页数
  }
  // ... 更多文件
]
```

### PDF文件命名规范
- 使用英文文件名，避免中文路径问题
- 文件名中不要包含空格，使用连字符代替
- 示例: `circuit-diagram-1.pdf`

## 构建和测试

### 构建生产版本
```bash
npm run build
```

### 预览生产版本
```bash
npm run preview
```

### 运行测试
```bash
# 启动后端服务器测试
npm run server

# 在新终端测试API
curl http://localhost:3001/api/health
```

## 故障排除

### 常见问题

1. **PDF.js 加载失败**
   - 检查网络连接
   - 确认PDF文件路径正确
   - 查看浏览器控制台错误信息

2. **后端API连接失败**
   - 确认后端服务器正在运行
   - 检查CORS配置
   - 验证API端点URL

3. **构建错误**
   - 清除node_modules: `rm -rf node_modules`
   - 重新安装依赖: `npm install`
   - 检查package.json依赖版本兼容性

### 性能优化建议

1. **PDF文件优化**
   - 压缩PDF文件大小
   - 使用合适的DPI（150-300）
   - 移除不必要的元数据

2. **搜索索引优化**
   - 预构建搜索索引
   - 使用缓存机制
   - 实现增量索引更新

3. **前端优化**
   - 启用代码分割
   - 使用CDN加速静态资源
   - 实现懒加载

## 监控和维护

### 日志配置
后端服务器会自动记录：
- API请求日志
- 错误日志
- 性能指标

### 健康检查
定期访问健康检查端点：
```
GET /api/health
```

### 备份策略
- 定期备份搜索索引数据
- 备份PDF文件到云存储
- 版本控制配置文件

## 扩展功能

### 添加新功能
1. **用户认证系统**
2. **PDF上传功能**
3. **高级搜索过滤器**
4. **批量操作支持**
5. **移动端优化**

### 集成第三方服务
- 云存储服务（AWS S3, Google Cloud Storage）
- 全文搜索引擎（Elasticsearch）
- 用户分析工具（Google Analytics）

---

**注意**: 在实际部署前，请确保：
1. 所有依赖项已正确安装
2. 配置文件已根据环境调整
3. 必要的环境变量已设置
4. 进行了充分的测试
