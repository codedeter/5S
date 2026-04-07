const express = require('express')
const multer = require('multer')
const path = require('path')
const fs = require('fs')
const sharp = require('sharp')
const { Op } = require('sequelize')
const Image = require('../models/Image')

const router = express.Router()

// 配置multer存储
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = path.join(__dirname, '../uploads')
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true })
    }
    cb(null, uploadDir)
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9)
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname))
  }
})

const upload = multer({ 
  storage: storage,
  limits: {
    fileSize: 5 * 1024 * 1024, // 限制单个文件大小为5MB
    files: 5 // 限制最多上传5个文件
  }
})

// 上传单个图片
router.post('/upload', upload.single('image'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: '请选择要上传的图片' })
    }

    // 从请求头中获取用户ID
    const userId = req.headers['x-user-id'] || 1

    // 压缩图片
    const compressedPath = path.join(__dirname, '../uploads', 'compressed-' + req.file.filename)
    await sharp(req.file.path)
      .resize({ width: 1280, height: 720, fit: 'inside' })
      .jpeg({ quality: 80 })
      .toFile(compressedPath)

    // 删除原始文件，使用压缩后的文件
    fs.unlinkSync(req.file.path)
    const finalPath = compressedPath
    const finalFilename = 'compressed-' + req.file.filename

    // 获取标注信息
    const annotations = req.body.annotations ? JSON.parse(req.body.annotations) : []
    
    // 创建图片记录
    const newImage = await Image.create({
      userId: parseInt(userId),
      filename: finalFilename,
      path: finalPath,
      uploadTime: new Date()
    })
    
    // 创建标注记录
    if (annotations.length > 0) {
      await Promise.all(annotations.map(annotation => {
        return Annotation.create({
          imageId: newImage.id,
          x: annotation.x,
          y: annotation.y,
          width: annotation.width,
          height: annotation.height,
          comment: annotation.comment
        })
      }))
    }

    res.status(200).json({ message: '上传成功', image: newImage })
  } catch (error) {
    console.error('上传失败:', error)
    res.status(500).json({ error: '上传失败，请重试' })
  }
})

// 上传多个图片
router.post('/upload-multiple', upload.array('images', 5), async (req, res) => {
  try {
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({ error: '请选择要上传的图片' })
    }

    // 从请求头中获取用户ID
    const userId = req.headers['x-user-id'] || 1
    const uploadedImages = []

    // 处理每个上传的文件
    for (const file of req.files) {
      // 压缩图片
      const compressedPath = path.join(__dirname, '../uploads', 'compressed-' + file.filename)
      await sharp(file.path)
        .resize({ width: 1280, height: 720, fit: 'inside' })
        .jpeg({ quality: 80 })
        .toFile(compressedPath)

      // 删除原始文件，使用压缩后的文件
      fs.unlinkSync(file.path)
      const finalPath = compressedPath
      const finalFilename = 'compressed-' + file.filename

      // 创建图片记录
      const newImage = await Image.create({
        userId: parseInt(userId),
        filename: finalFilename,
        path: finalPath,
        uploadTime: new Date()
      })

      uploadedImages.push(newImage)
    }

    res.status(200).json({ message: '上传成功', images: uploadedImages })
  } catch (error) {
    console.error('上传失败:', error)
    res.status(500).json({ error: '上传失败，请重试' })
  }
})

// 检查上传状态
router.get('/check-upload', async (req, res) => {
  try {
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    
    const tomorrow = new Date(today)
    tomorrow.setDate(tomorrow.getDate() + 1)

    // 从请求头中获取用户ID
    const userId = req.headers['x-user-id'] || 1

    // 查询今日上传次数
    const todayUploads = await Image.count({
      where: {
        userId: parseInt(userId),
        uploadTime: {
          [Op.gte]: today,
          [Op.lt]: tomorrow
        }
      }
    })

    res.status(200).json({ uploaded: todayUploads >= 2 }) // 每日需要上传两次
  } catch (error) {
    console.error('检查上传状态失败:', error)
    res.status(500).json({ error: '检查上传状态失败' })
  }
})

// 获取图片列表
router.get('/images', async (req, res) => {
  try {
    // 从请求头中获取用户ID
    const userId = req.headers['x-user-id'] || 1

    // 查询用户的图片列表
    const images = await Image.findAll({
      where: { userId: parseInt(userId) },
      order: [['uploadTime', 'DESC']]
    })

    res.status(200).json({ images })
  } catch (error) {
    console.error('获取图片列表失败:', error)
    res.status(500).json({ error: '获取图片列表失败' })
  }
})

module.exports = router