const express = require('express')
const jwt = require('jsonwebtoken')
const User = require('../models/User')

const router = express.Router()

// JWT密钥（实际生产环境应该从环境变量获取）
const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production'

// 用户登录
router.post('/login', async (req, res) => {
  try {
    const { username, password } = req.body
    
    if (!username || !password) {
      return res.status(400).json({ error: '用户名和密码不能为空' })
    }
    
    // 从数据库查找用户
    const user = await User.findOne({ where: { username } })

    if (!user) {
      return res.status(401).json({ error: '用户名或密码错误' })
    }

    // 验证密码
    if (!user.validatePassword(password)) {
      return res.status(401).json({ error: '用户名或密码错误' })
    }

    // 生成JWT token
    const token = jwt.sign(
      { userId: user.id, username: user.username, role: user.role },
      JWT_SECRET,
      { expiresIn: '24h' }
    )

    res.status(200).json({ 
      message: '登录成功', 
      user: {
        id: user.id,
        username: user.username,
        role: user.role
      },
      token 
    })
  } catch (error) {
    console.error('登录失败:', error)
    res.status(500).json({ error: '登录失败，请重试' })
  }
})

// 验证JWT token的中间件
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization']
  const token = authHeader && authHeader.split(' ')[1] // Bearer TOKEN

  if (!token) {
    return res.status(401).json({ error: '未提供认证token' })
  }

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) {
      return res.status(403).json({ error: '无效的认证token' })
    }
    req.user = user
    next()
  })
}

// 获取用户信息（需要认证）
router.get('/user', authenticateToken, async (req, res) => {
  try {
    const user = await User.findByPk(req.user.userId, {
      attributes: { exclude: ['password'] }
    })
    
    if (!user) {
      return res.status(404).json({ error: '用户不存在' })
    }

    res.status(200).json({ user })
  } catch (error) {
    console.error('获取用户信息失败:', error)
    res.status(500).json({ error: '获取用户信息失败' })
  }
})

// 验证token的中间件（供其他路由使用）
module.exports.authenticateToken = authenticateToken
module.exports = router