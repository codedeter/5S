const express = require('express')
const fs = require('fs')
const path = require('path')

const router = express.Router()

// 通知数据文件路径
const notificationsPath = path.join(__dirname, '../uploads/notifications.json')
const notificationSettingsPath = path.join(__dirname, '../uploads/notification-settings.json')

// 初始化通知数据文件
if (!fs.existsSync(notificationsPath)) {
  fs.writeFileSync(notificationsPath, JSON.stringify([]))
}

// 初始化通知设置文件
if (!fs.existsSync(notificationSettingsPath)) {
  fs.writeFileSync(notificationSettingsPath, JSON.stringify({}))
}

// 模拟通知数据
const generateMockNotifications = () => {
  const mockNotifications = [
    {
      id: 1,
      userId: 1,
      title: '任务分配通知',
      message: '您被分配了新的点检任务，请及时完成',
      read: false,
      createdAt: new Date(Date.now() - 3600000).toISOString() // 1小时前
    },
    {
      id: 2,
      userId: 1,
      title: '任务审批通知',
      message: '您的任务已被审批通过',
      read: true,
      createdAt: new Date(Date.now() - 7200000).toISOString() // 2小时前
    },
    {
      id: 3,
      userId: 2,
      title: '上传提醒',
      message: '请记得完成今日的5s点检拍照上传',
      read: false,
      createdAt: new Date(Date.now() - 10800000).toISOString() // 3小时前
    }
  ]
  
  fs.writeFileSync(notificationsPath, JSON.stringify(mockNotifications))
}

// 生成模拟通知数据
if (JSON.parse(fs.readFileSync(notificationsPath, 'utf8')).length === 0) {
  generateMockNotifications()
}

// 获取通知列表
router.get('/notifications', (req, res) => {
  try {
    const userId = parseInt(req.headers['x-user-id'] || 1)
    const notifications = JSON.parse(fs.readFileSync(notificationsPath, 'utf8'))
    const userNotifications = notifications.filter(n => n.userId === userId)
    res.status(200).json({ notifications: userNotifications })
  } catch (error) {
    console.error('获取通知失败:', error)
    res.status(500).json({ error: '获取通知失败' })
  }
})

// 标记通知为已读
router.put('/notifications/:id/read', (req, res) => {
  try {
    const notificationId = parseInt(req.params.id)
    const userId = parseInt(req.headers['x-user-id'] || 1)
    
    const notifications = JSON.parse(fs.readFileSync(notificationsPath, 'utf8'))
    const notificationIndex = notifications.findIndex(n => n.id === notificationId && n.userId === userId)
    
    if (notificationIndex === -1) {
      return res.status(404).json({ error: '通知不存在' })
    }
    
    notifications[notificationIndex].read = true
    fs.writeFileSync(notificationsPath, JSON.stringify(notifications))
    
    res.status(200).json({ message: '标记通知为已读成功' })
  } catch (error) {
    console.error('标记通知为已读失败:', error)
    res.status(500).json({ error: '标记通知为已读失败' })
  }
})

// 标记所有通知为已读
router.put('/notifications/read-all', (req, res) => {
  try {
    const userId = parseInt(req.headers['x-user-id'] || 1)
    
    const notifications = JSON.parse(fs.readFileSync(notificationsPath, 'utf8'))
    const updatedNotifications = notifications.map(n => 
      n.userId === userId ? { ...n, read: true } : n
    )
    
    fs.writeFileSync(notificationsPath, JSON.stringify(updatedNotifications))
    
    res.status(200).json({ message: '标记所有通知为已读成功' })
  } catch (error) {
    console.error('标记所有通知为已读失败:', error)
    res.status(500).json({ error: '标记所有通知为已读失败' })
  }
})

// 删除通知
router.delete('/notifications/:id', (req, res) => {
  try {
    const notificationId = parseInt(req.params.id)
    const userId = parseInt(req.headers['x-user-id'] || 1)
    
    const notifications = JSON.parse(fs.readFileSync(notificationsPath, 'utf8'))
    const updatedNotifications = notifications.filter(n => !(n.id === notificationId && n.userId === userId))
    
    fs.writeFileSync(notificationsPath, JSON.stringify(updatedNotifications))
    
    res.status(200).json({ message: '删除通知成功' })
  } catch (error) {
    console.error('删除通知失败:', error)
    res.status(500).json({ error: '删除通知失败' })
  }
})

// 获取通知设置
router.get('/notification-settings', (req, res) => {
  try {
    const userId = parseInt(req.headers['x-user-id'] || 1)
    const settings = JSON.parse(fs.readFileSync(notificationSettingsPath, 'utf8'))
    const userSettings = settings[userId] || {
      email: true,
      sms: false,
      push: true
    }
    res.status(200).json({ settings: userSettings })
  } catch (error) {
    console.error('获取通知设置失败:', error)
    res.status(500).json({ error: '获取通知设置失败' })
  }
})

// 更新通知设置
router.put('/notification-settings', (req, res) => {
  try {
    const userId = parseInt(req.headers['x-user-id'] || 1)
    const { email, sms, push } = req.body
    
    const settings = JSON.parse(fs.readFileSync(notificationSettingsPath, 'utf8'))
    settings[userId] = {
      email: email !== undefined ? email : true,
      sms: sms !== undefined ? sms : false,
      push: push !== undefined ? push : true
    }
    
    fs.writeFileSync(notificationSettingsPath, JSON.stringify(settings))
    
    res.status(200).json({ message: '通知设置更新成功' })
  } catch (error) {
    console.error('更新通知设置失败:', error)
    res.status(500).json({ error: '更新通知设置失败' })
  }
})

module.exports = router