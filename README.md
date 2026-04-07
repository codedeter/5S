# 工厂5s点检系统部署说明

## 系统架构

- **前端**：React + Vite
- **后端**：Express + Node.js
- **存储**：文件系统
- **定时任务**：node-schedule

## 部署步骤

### 1. 前端部署

1. **进入前端目录**
   ```bash
   cd frontend
   ```

2. **安装依赖**
   ```bash
   npm install
   ```

3. **构建生产环境代码**
   ```bash
   npm run build
   ```

4. **部署静态文件**
   将 `dist` 目录下的文件部署到静态文件服务器（如 Nginx、Apache 等）

### 2. 后端部署

1. **进入后端目录**
   ```bash
   cd backend
   ```

2. **安装依赖**
   ```bash
   npm install
   ```

3. **配置环境变量**
   编辑 `.env` 文件，配置服务器端口、上传目录等信息
   ```
   # 服务器配置
   PORT=8000

   # 上传配置
   UPLOAD_DIR=./uploads

   # 跨域配置
   CORS_ORIGIN=*
   ```

4. **启动后端服务**
   - 开发环境：`npm run dev`
   - 生产环境：`npm start`

   建议使用 PM2 等进程管理工具来管理后端服务
   ```bash
   # 安装 PM2
   npm install -g pm2

   # 启动服务
   pm2 start app.js --name 5s-checkpoint-backend

   # 查看服务状态
   pm2 status
   ```

### 3. 配置反向代理

如果前端和后端部署在不同的服务器上，需要配置反向代理，将前端的 API 请求转发到后端服务器。

#### Nginx 配置示例

```nginx
server {
    listen 80;
    server_name example.com;

    # 前端静态文件
    location / {
        root /path/to/frontend/dist;
        index index.html;
        try_files $uri $uri/ /index.html;
    }

    # API 代理
    location /api {
        proxy_pass http://localhost:8000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    }
}
```

## 系统功能

1. **拍照上传**：用户可以启动摄像头，拍照，预览，然后上传图片
2. **定时提醒**：每天上午10点和下午4点提醒用户完成5s点检
3. **上传状态检查**：显示今日上传状态，确保每日完成两次上传
4. **定时未完成上传报警**：每天晚上8点检查用户是否完成了两次上传，如果没有完成则报警
5. **每周清理图片**：每周日凌晨1点清理一周前的图片，释放存储空间
6. **权限管理**：支持admin和user两种角色的用户登录

## 账号信息

- **管理员**：用户名 `admin`，密码 `admin123`
- **普通用户**：用户名 `user`，密码 `user123`

## 注意事项

1. **上传目录权限**：确保后端服务有上传目录的读写权限
2. **端口配置**：确保前端和后端的端口配置正确，并且防火墙已开放相应端口
3. **定时任务**：确保后端服务持续运行，以便定时任务能够正常执行
4. **存储空间**：定期检查上传目录的存储空间，确保有足够的空间存储图片
5. **安全性**：在生产环境中，建议使用HTTPS协议，并加强用户认证和授权机制

## 技术支持

如果在部署过程中遇到问题，请联系技术支持人员。