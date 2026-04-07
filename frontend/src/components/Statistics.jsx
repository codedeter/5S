import { useState, useEffect } from 'react'
import axios from 'axios'
import './Statistics.css'

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api'

function Statistics({ user }) {
  const [stats, setStats] = useState({
    daily: [],
    weekly: [],
    monthly: []
  })
  const [timeRange, setTimeRange] = useState('week') // day, week, month
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')

  // 加载统计数据
  useEffect(() => {
    loadStatistics()
  }, [timeRange])

  // 加载统计数据
  const loadStatistics = async () => {
    try {
      setLoading(true)
      const response = await axios.get(`${API_BASE_URL}/statistics`, {
        headers: {
          'X-User-Id': user?.id || 1
        }
      })
      setStats(response.data.stats)
    } catch (error) {
      console.error('加载统计数据失败:', error)
      setMessage('加载统计数据失败')
    } finally {
      setLoading(false)
    }
  }

  // 格式化日期
  const formatDate = (dateString) => {
    const date = new Date(dateString)
    return date.toLocaleDateString('zh-CN')
  }

  // 获取当前显示的数据
  const getCurrentData = () => {
    switch (timeRange) {
      case 'day':
        return stats.daily
      case 'week':
        return stats.weekly
      case 'month':
        return stats.monthly
      default:
        return stats.weekly
    }
  }

  // 渲染统计卡片
  const renderStatCard = (title, value, color) => {
    return (
      <div className="stat-card" style={{ borderLeftColor: color }}>
        <h3>{title}</h3>
        <p className="stat-value">{value}</p>
      </div>
    )
  }

  // 计算总上传次数
  const totalUploads = stats.daily.reduce((sum, day) => sum + day.count, 0)
  
  // 计算平均上传次数
  const avgUploads = stats.daily.length > 0 
    ? (totalUploads / stats.daily.length).toFixed(1) 
    : 0
  
  // 计算最高上传次数
  const maxUploads = stats.daily.length > 0 
    ? Math.max(...stats.daily.map(day => day.count)) 
    : 0

  return (
    <div className="statistics">
      <h2>数据统计</h2>
      
      {message && <div className="message">{message}</div>}
      
      {/* 统计概览 */}
      <div className="stats-overview">
        {renderStatCard('总上传次数', totalUploads, '#4CAF50')}
        {renderStatCard('平均上传次数', avgUploads, '#2196F3')}
        {renderStatCard('最高上传次数', maxUploads, '#FF9800')}
      </div>
      
      {/* 时间范围选择 */}
      <div className="time-range">
        <button 
          className={`range-button ${timeRange === 'day' ? 'active' : ''}`}
          onClick={() => setTimeRange('day')}
        >
          每日
        </button>
        <button 
          className={`range-button ${timeRange === 'week' ? 'active' : ''}`}
          onClick={() => setTimeRange('week')}
        >
          每周
        </button>
        <button 
          className={`range-button ${timeRange === 'month' ? 'active' : ''}`}
          onClick={() => setTimeRange('month')}
        >
          每月
        </button>
      </div>
      
      {/* 统计图表 */}
      <div className="stats-chart">
        <h3>
          {timeRange === 'day' && '每日上传统计'}
          {timeRange === 'week' && '每周上传统计'}
          {timeRange === 'month' && '每月上传统计'}
        </h3>
        
        {loading ? (
          <div className="loading">加载中...</div>
        ) : getCurrentData().length === 0 ? (
          <div className="no-data">暂无数据</div>
        ) : (
          <div className="chart-container">
            <div className="chart">
              {getCurrentData().map((item, index) => {
                const maxValue = Math.max(...getCurrentData().map(i => i.count))
                const height = (item.count / maxValue) * 100
                return (
                  <div key={index} className="chart-bar">
                    <div 
                      className="bar" 
                      style={{ height: `${height}%` }}
                      title={`${timeRange === 'day' ? formatDate(item.date) : item.date}: ${item.count}次`}
                    ></div>
                    <div className="bar-label">
                      {timeRange === 'day' ? formatDate(item.date).slice(-5) : item.date}
                    </div>
                    <div className="bar-value">{item.count}</div>
                  </div>
                )
              })}
            </div>
          </div>
        )}
      </div>
      
      {/* 详细数据表格 */}
      <div className="stats-table">
        <h3>详细数据</h3>
        {loading ? (
          <div className="loading">加载中...</div>
        ) : getCurrentData().length === 0 ? (
          <div className="no-data">暂无数据</div>
        ) : (
          <table>
            <thead>
              <tr>
                <th>
                  {timeRange === 'day' && '日期'}
                  {timeRange === 'week' && '周'}
                  {timeRange === 'month' && '月份'}
                </th>
                <th>上传次数</th>
              </tr>
            </thead>
            <tbody>
              {getCurrentData().map((item, index) => (
                <tr key={index}>
                  <td>
                    {timeRange === 'day' ? formatDate(item.date) : item.date}
                  </td>
                  <td>{item.count}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}

export default Statistics