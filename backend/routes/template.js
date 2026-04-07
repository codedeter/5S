const express = require('express')
const Template = require('../models/Template')

const router = express.Router()

// 获取模板列表
router.get('/templates', async (req, res) => {
  try {
    const templates = await Template.findAll()
    res.status(200).json({ templates })
  } catch (error) {
    console.error('获取模板列表失败:', error)
    res.status(500).json({ error: '获取模板列表失败' })
  }
})

// 创建新模板
router.post('/templates', async (req, res) => {
  try {
    const { name, items } = req.body
    
    if (!name || !items || !Array.isArray(items)) {
      return res.status(400).json({ error: '模板名称和检查项不能为空' })
    }

    // 创建新模板
    const newTemplate = await Template.create({
      name,
      items
    })

    res.status(200).json({ message: '模板创建成功', template: newTemplate })
  } catch (error) {
    console.error('创建模板失败:', error)
    res.status(500).json({ error: '创建模板失败' })
  }
})

// 更新模板
router.put('/templates/:id', async (req, res) => {
  try {
    const { id } = req.params
    const { name, items } = req.body
    
    if (!name || !items || !Array.isArray(items)) {
      return res.status(400).json({ error: '模板名称和检查项不能为空' })
    }

    // 找到并更新模板
    const template = await Template.findByPk(parseInt(id))
    if (!template) {
      return res.status(404).json({ error: '模板不存在' })
    }
    
    template.name = name
    template.items = items
    await template.save()

    res.status(200).json({ message: '模板更新成功', template })
  } catch (error) {
    console.error('更新模板失败:', error)
    res.status(500).json({ error: '更新模板失败' })
  }
})

// 删除模板
router.delete('/templates/:id', async (req, res) => {
  try {
    const { id } = req.params

    // 找到并删除模板
    const template = await Template.findByPk(parseInt(id))
    if (!template) {
      return res.status(404).json({ error: '模板不存在' })
    }
    
    await template.destroy()

    res.status(200).json({ message: '模板删除成功' })
  } catch (error) {
    console.error('删除模板失败:', error)
    res.status(500).json({ error: '删除模板失败' })
  }
})

module.exports = router