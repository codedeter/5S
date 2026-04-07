const express = require('express')
const cors = require('cors')
const path = require('path')
const dotenv = require('dotenv')

// 加载环境变量
dotenv.config()

const uploadRoutes = require('./routes/upload')
const authRoutes = require('./routes/auth')
const taskRoutes = require('./routes/task')
const statisticsRoutes = require('./routes/statistics')
const notificationRoutes = require('./routes/notification')
const templateRoutes = require('./routes/template')
const { startSchedules } = require('./schedules/tasks')

const app = express()
const PORT = process.env.PORT || 8000
const UPLOAD_DIR = process.env.UPLOAD_DIR || './uploads'
const CORS_ORIGIN = process.env.CORS_ORIGIN || '*'

// 中间件
app.use(cors({
  origin: CORS_ORIGIN
}))
app.use(express.json())
app.use(express.urlencoded({ extended: true }))

// 静态文件服务
app.use('/uploads', express.static(path.join(__dirname, UPLOAD_DIR)))

// 路由
app.use('/api', uploadRoutes)
app.use('/api', authRoutes)
app.use('/api', taskRoutes)
app.use('/api', statisticsRoutes)
app.use('/api', notificationRoutes)
app.use('/api', templateRoutes)

// 测试接口
app.get('/', (req, res) => {
  res.send('工厂5s点检系统后端服务运行中')
})

// 初始化上传目录
const uploadDir = path.join(__dirname, UPLOAD_DIR)
const fs = require('fs')
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true })
  console.log('上传目录创建成功')
}

// 启动服务器
app.listen(PORT, '0.0.0.0', () => {
  console.log(`服务器运行在 http://localhost:${PORT}`)
  console.log(`服务器运行在 http://192.168.0.102:${PORT}`)
  // 启动定时任务
  startSchedules()
})

module.exports = app