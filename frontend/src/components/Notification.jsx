import { useState, useEffect } from 'react'
import axios from 'axios'
import './Notification.css'

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api'

function Notification({ user }) {
  const [notifications, setNotifications] = useState([])
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')
  const [notificationSettings, setNotificationSettings] = useState({
    email: true,
    sms: false,
    push: true
  })

  // 加载通知列表
  useEffect(() => {
    loadNotifications()
  }, [])

  // 加载通知
  const loadNotifications = async () => {
    try {
      setLoading(true)
      const response = await axios.get(`${API_BASE_URL}/notifications`, {
        headers: {
          'X-User-Id': user?.id || 1
        }
      })
      setNotifications(response.data.notifications)
    } catch (error) {
      console.error('加载通知失败:', error)
      setMessage('加载通知失败')
    } finally {
      setLoading(false)
    }
  }

  // 标记通知为已读
  const markAsRead = async (notificationId) => {
    try {
      await axios.put(`${API_BASE_URL}/notifications/${notificationId}/read`, {}, {
        headers: {
          'X-User-Id': user?.id || 1
        }
      })
      setNotifications(notifications.map(notification => 
        notification.id === notificationId ? { ...notification, read: true } : notification
      ))
    } catch (error) {
      console.error('标记通知为已读失败:', error)
      setMessage('标记通知为已读失败')
    }
  }

  // 标记所有通知为已读
  const markAllAsRead = async () => {
    try {
      await axios.put(`${API_BASE_URL}/notifications/read-all`, {}, {
        headers: {
          'X-User-Id': user?.id || 1
        }
      })
      setNotifications(notifications.map(notification => ({ ...notification, read: true })))
    } catch (error) {
      console.error('标记所有通知为已读失败:', error)
      setMessage('标记所有通知为已读失败')
    }
  }

  // 删除通知
  const deleteNotification = async (notificationId) => {
    try {
      await axios.delete(`${API_BASE_URL}/notifications/${notificationId}`, {
        headers: {
          'X-User-Id': user?.id || 1
        }
      })
      setNotifications(notifications.filter(notification => notification.id !== notificationId))
    } catch (error) {
      console.error('删除通知失败:', error)
      setMessage('删除通知失败')
    }
  }

  // 更新通知设置
  const updateNotificationSettings = async () => {
    try {
      await axios.put(`${API_BASE_URL}/notification-settings`, notificationSettings, {
        headers: {
          'X-User-Id': user?.id || 1
        }
      })
      setMessage('通知设置更新成功')
    } catch (error) {
      console.error('更新通知设置失败:', error)
      setMessage('更新通知设置失败')
    }
  }

  // 未读通知数量
  const unreadCount = notifications.filter(notification => !notification.read).length

  return (
    <div className="notification">
      <h2>通知中心</h2>
      
      {message && <div className="message">{message}</div>}
      
      {/* 通知统计 */}
      <div className="notification-stats">
        <div className="stat-item">
          <span className="stat-label">总通知</span>
          <span className="stat-value">{notifications.length}</span>
        </div>
        <div className="stat-item">
          <span className="stat-label">未读通知</span>
          <span className="stat-value unread">{unreadCount}</span>
        </div>
        <button 
          className="mark-all-read"
          onClick={markAllAsRead}
          disabled={unreadCount === 0}
        >
          全部标记为已读
        </button>
      </div>
      
      {/* 通知列表 */}
      <div className="notifications-list">
        <h3>通知列表</h3>
        {loading ? (
          <div className="loading">加载中...</div>
        ) : notifications.length === 0 ? (
          <div className="no-notifications">暂无通知</div>
        ) : (
          <ul>
            {notifications.map(notification => (
              <li 
                key={notification.id} 
                className={`notification-item ${notification.read ? 'read' : 'unread'}`}
              >
                <div className="notification-content">
                  <div className="notification-header">
                    <span className="notification-title">{notification.title}</span>
                    <span className="notification-time">
                      {new Date(notification.createdAt).toLocaleString()}
                    </span>
                  </div>
                  <p className="notification-message">{notification.message}</p>
                </div>
                <div className="notification-actions">
                  {!notification.read && (
                    <button 
                      className="read-button"
                      onClick={() => markAsRead(notification.id)}
                    >
                      标记为已读
                    </button>
                  )}
                  <button 
                    className="delete-button"
                    onClick={() => deleteNotification(notification.id)}
                  >
                    删除
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
      
      {/* 通知设置 */}
      <div className="notification-settings">
        <h3>通知设置</h3>
        <div className="settings-form">
          <div className="setting-item">
            <label>
              <input
                type="checkbox"
                checked={notificationSettings.email}
                onChange={(e) => setNotificationSettings({ ...notificationSettings, email: e.target.checked })}
              />
              邮件通知
            </label>
          </div>
          <div className="setting-item">
            <label>
              <input
                type="checkbox"
                checked={notificationSettings.sms}
                onChange={(e) => setNotificationSettings({ ...notificationSettings, sms: e.target.checked })}
              />
              短信通知
            </label>
          </div>
          <div className="setting-item">
            <label>
              <input
                type="checkbox"
                checked={notificationSettings.push}
                onChange={(e) => setNotificationSettings({ ...notificationSettings, push: e.target.checked })}
              />
              系统通知
            </label>
          </div>
          <button 
            className="save-settings"
            onClick={updateNotificationSettings}
          >
            保存设置
          </button>
        </div>
      </div>
    </div>
  )
}

export default Notification