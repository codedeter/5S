const express = require('express')
const fs = require('fs')
const path = require('path')

const router = express.Router()

// 任务数据文件路径
const tasksPath = path.join(__dirname, '../uploads/tasks.json')

// 初始化任务数据文件
if (!fs.existsSync(tasksPath)) {
  fs.writeFileSync(tasksPath, JSON.stringify([]))
}

// 模拟用户数据
const users = [
  { id: 1, username: 'admin', password: 'admin123', role: 'admin' },
  { id: 2, username: 'user', password: 'user123', role: 'user' }
]

// 获取任务列表
router.get('/tasks', (req, res) => {
  try {
    const tasks = JSON.parse(fs.readFileSync(tasksPath, 'utf8'))
    res.status(200).json({ tasks })
  } catch (error) {
    console.error('获取任务失败:', error)
    res.status(500).json({ error: '获取任务失败' })
  }
})

// 获取单个任务详情
router.get('/tasks/:id', (req, res) => {
  try {
    const tasks = JSON.parse(fs.readFileSync(tasksPath, 'utf8'))
    const task = tasks.find(t => t.id === parseInt(req.params.id))
    
    if (!task) {
      return res.status(404).json({ error: '任务不存在' })
    }
    
    res.status(200).json({ task })
  } catch (error) {
    console.error('获取任务详情失败:', error)
    res.status(500).json({ error: '获取任务详情失败' })
  }
})

// 获取用户列表
router.get('/users', (req, res) => {
  try {
    res.status(200).json({ users })
  } catch (error) {
    console.error('获取用户失败:', error)
    res.status(500).json({ error: '获取用户失败' })
  }
})

// 创建新任务
router.post('/tasks', (req, res) => {
  try {
    const { title, description, assigneeId, dueDate } = req.body
    const userId = req.headers['x-user-id'] || 1
    const user = users.find(u => u.id === parseInt(userId))
    
    // 只有管理员可以分配任务
    if (user?.role !== 'admin') {
      return res.status(403).json({ error: '只有管理员可以分配任务' })
    }

    if (!title || !description || !assigneeId || !dueDate) {
      return res.status(400).json({ error: '请填写所有必填字段' })
    }

    // 读取现有任务
    const tasks = JSON.parse(fs.readFileSync(tasksPath, 'utf8'))
    
    // 创建新任务
    const newTask = {
      id: Date.now(),
      title,
      description,
      assigneeId: parseInt(assigneeId),
      creatorId: parseInt(userId),
      dueDate,
      status: 'pending', // pending, completed, approved, rejected
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    }
    
    // 添加新任务
    tasks.push(newTask)
    
    // 保存任务
    fs.writeFileSync(tasksPath, JSON.stringify(tasks))

    res.status(201).json({ message: '任务分配成功', task: newTask })
  } catch (error) {
    console.error('分配任务失败:', error)
    res.status(500).json({ error: '分配任务失败' })
  }
})

// 完成任务
router.put('/tasks/:id/complete', (req, res) => {
  try {
    const taskId = parseInt(req.params.id)
    const userId = req.headers['x-user-id'] || 1
    const { imageIds } = req.body
    
    // 读取现有任务
    const tasks = JSON.parse(fs.readFileSync(tasksPath, 'utf8'))
    
    // 查找任务
    const taskIndex = tasks.findIndex(t => t.id === taskId)
    if (taskIndex === -1) {
      return res.status(404).json({ error: '任务不存在' })
    }
    
    const task = tasks[taskIndex]
    
    // 只有任务分配的用户可以完成任务
    if (task.assigneeId !== parseInt(userId)) {
      return res.status(403).json({ error: '只有任务分配的用户可以完成任务' })
    }
    
    // 只有待处理的任务可以完成
    if (task.status !== 'pending') {
      return res.status(400).json({ error: '只有待处理的任务可以完成' })
    }
    
    // 更新任务状态
    task.status = 'completed'
    task.updatedAt = new Date().toISOString()
    
    // 如果提供了图片ID列表，关联图片
    if (imageIds && Array.isArray(imageIds) && imageIds.length > 0) {
      task.imageIds = imageIds.map(id => parseInt(id))
    } else if (imageIds && !Array.isArray(imageIds)) {
      // 兼容单个图片ID的情况
      task.imageIds = [parseInt(imageIds)]
    }
    
    // 保存任务
    tasks[taskIndex] = task
    fs.writeFileSync(tasksPath, JSON.stringify(tasks))

    res.status(200).json({ message: '任务完成成功', task })
  } catch (error) {
    console.error('完成任务失败:', error)
    res.status(500).json({ error: '完成任务失败' })
  }
})

// 审批任务
router.put('/tasks/:id/approve', (req, res) => {
  try {
    const taskId = parseInt(req.params.id)
    const userId = req.headers['x-user-id'] || 1
    const user = users.find(u => u.id === parseInt(userId))
    
    // 只有管理员可以审批任务
    if (user?.role !== 'admin') {
      return res.status(403).json({ error: '只有管理员可以审批任务' })
    }

    // 读取现有任务
    const tasks = JSON.parse(fs.readFileSync(tasksPath, 'utf8'))
    
    // 查找任务
    const taskIndex = tasks.findIndex(t => t.id === taskId)
    if (taskIndex === -1) {
      return res.status(404).json({ error: '任务不存在' })
    }
    
    const task = tasks[taskIndex]
    
    // 只有已完成的任务可以审批
    if (task.status !== 'completed') {
      return res.status(400).json({ error: '只有已完成的任务可以审批' })
    }
    
    // 更新任务状态
    task.status = 'approved'
    task.updatedAt = new Date().toISOString()
    
    // 保存任务
    tasks[taskIndex] = task
    fs.writeFileSync(tasksPath, JSON.stringify(tasks))

    res.status(200).json({ message: '任务审批成功', task })
  } catch (error) {
    console.error('审批任务失败:', error)
    res.status(500).json({ error: '审批任务失败' })
  }
})

// 拒绝任务
router.put('/tasks/:id/reject', (req, res) => {
  try {
    const taskId = parseInt(req.params.id)
    const userId = req.headers['x-user-id'] || 1
    const user = users.find(u => u.id === parseInt(userId))
    
    // 只有管理员可以拒绝任务
    if (user?.role !== 'admin') {
      return res.status(403).json({ error: '只有管理员可以拒绝任务' })
    }

    // 读取现有任务
    const tasks = JSON.parse(fs.readFileSync(tasksPath, 'utf8'))
    
    // 查找任务
    const taskIndex = tasks.findIndex(t => t.id === taskId)
    if (taskIndex === -1) {
      return res.status(404).json({ error: '任务不存在' })
    }
    
    const task = tasks[taskIndex]
    
    // 只有已完成的任务可以拒绝
    if (task.status !== 'completed') {
      return res.status(400).json({ error: '只有已完成的任务可以拒绝' })
    }
    
    // 更新任务状态
    task.status = 'rejected'
    task.updatedAt = new Date().toISOString()
    
    // 保存任务
    tasks[taskIndex] = task
    fs.writeFileSync(tasksPath, JSON.stringify(tasks))

    res.status(200).json({ message: '任务拒绝成功', task })
  } catch (error) {
    console.error('拒绝任务失败:', error)
    res.status(500).json({ error: '拒绝任务失败' })
  }
})

module.exports = router