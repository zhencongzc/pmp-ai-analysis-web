# PMP AI Analysis 项目

## CORS跨域问题解决方案

由于后端服务器 `http://600.20516616` 未配置跨域支持，前端无法直接访问。

### 开发环境解决方案：
1. **安装浏览器插件**（推荐）
   - Chrome: 安装 CORS Unblock" 或 Allow CORS 插件
   - Firefox: 安装 CORS Everywhere" 插件
   - 启用插件后刷新页面即可
2. **使用代理服务器**
   - 使用 nginx 配置反向代理
   - 或使用 Node.js 代理服务器

3 **后端配置跨域**（需要后端配合）
   - 在服务器端添加 CORS 头：
     ```
     Access-Control-Allow-Origin: *
     Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS
     Access-Control-Allow-Headers: Content-Type, Authorization
     ```

### 生产环境解决方案：
- 前后端部署在同一域名下
- 或配置正确的CORS策略

## 项目启动
```bash
npm install
npm run serve
```

访问：http://localhost:8081 