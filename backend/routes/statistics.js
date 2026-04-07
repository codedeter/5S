const express = require('express')
const fs = require('fs')
const path = require('path')

const router = express.Router()

// 上传记录文件路径
const uploadLogPath = path.join(__dirname, '../uploads/upload-log.json')

// 初始化上传记录文件
if (!fs.existsSync(uploadLogPath)) {
  fs.writeFileSync(uploadLogPath, JSON.stringify([]))
}

// 生成统计数据
const generateStatistics = () => {
  try {
    // 读取上传记录
    const uploads = JSON.parse(fs.readFileSync(uploadLogPath, 'utf8'))
    
    // 按日期分组
    const dailyMap = new Map()
    uploads.forEach(upload => {
      const date = upload.uploadTime.split('T')[0] // YYYY-MM-DD
      if (dailyMap.has(date)) {
        dailyMap.set(date, dailyMap.get(date) + 1)
      } else {
        dailyMap.set(date, 1)
      }
    })
    
    // 生成每日统计
    const dailyStats = Array.from(dailyMap.entries())
      .map(([date, count]) => ({ date, count }))
      .sort((a, b) => new Date(a.date) - new Date(b.date))
    
    // 生成每周统计
    const weeklyMap = new Map()
    uploads.forEach(upload => {
      const date = new Date(upload.uploadTime)
      const weekStart = new Date(date)
      weekStart.setDate(date.getDate() - date.getDay())
      weekStart.setHours(0, 0, 0, 0)
      const weekKey = weekStart.toISOString().split('T')[0]
      if (weeklyMap.has(weekKey)) {
        weeklyMap.set(weekKey, weeklyMap.get(weekKey) + 1)
      } else {
        weeklyMap.set(weekKey, 1)
      }
    })
    
    const weeklyStats = Array.from(weeklyMap.entries())
      .map(([date, count]) => ({
        date: `第${new Date(date).getWeek() + 1}周`,
        count
      }))
      .sort((a, b) => a.date.localeCompare(b.date))
    
    // 生成每月统计
    const monthlyMap = new Map()
    uploads.forEach(upload => {
      const date = upload.uploadTime.split('T')[0]
      const monthKey = date.slice(0, 7) // YYYY-MM
      if (monthlyMap.has(monthKey)) {
        monthlyMap.set(monthKey, monthlyMap.get(monthKey) + 1)
      } else {
        monthlyMap.set(monthKey, 1)
      }
    })
    
    const monthlyStats = Array.from(monthlyMap.entries())
      .map(([date, count]) => ({
        date: date.slice(5) + '月', // MM月
        count
      }))
      .sort((a, b) => a.date.localeCompare(b.date))
    
    return {
      daily: dailyStats,
      weekly: weeklyStats,
      monthly: monthlyStats
    }
  } catch (error) {
    console.error('生成统计数据失败:', error)
    return {
      daily: [],
      weekly: [],
      monthly: []
    }
  }
}

// 为Date对象添加getWeek方法
Date.prototype.getWeek = function() {
  const onejan = new Date(this.getFullYear(), 0, 1)
  return Math.ceil((((this - onejan) / 86400000) + onejan.getDay() + 1) / 7)
}

// 获取统计数据
router.get('/statistics', (req, res) => {
  try {
    const stats = generateStatistics()
    res.status(200).json({ stats })
  } catch (error) {
    console.error('获取统计数据失败:', error)
    res.status(500).json({ error: '获取统计数据失败' })
  }
})

module.exports = router