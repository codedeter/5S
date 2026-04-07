import { useState, useEffect } from 'react'
import axios from 'axios'
import './TaskManager.css'

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api'

function TaskManager({ user }) {
  const [tasks, setTasks] = useState([])
  const [newTask, setNewTask] = useState({
    title: '',
    description: '',
    assigneeId: '',
    dueDate: '',
    templateId: ''
  })
  const [users, setUsers] = useState([])
  const [templates, setTemplates] = useState([])
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')
  const [showTemplateForm, setShowTemplateForm] = useState(false)
  const [newTemplate, setNewTemplate] = useState({
    name: '',
    items: []
  })
  const [templateItem, setTemplateItem] = useState('')
  const [selectedTask, setSelectedTask] = useState(null)
  const [showTaskDetail, setShowTaskDetail] = useState(false)
  const [taskImages, setTaskImages] = useState([])
  const [selectedImageIds, setSelectedImageIds] = useState([])
  const [userImages, setUserImages] = useState([])
  const [showImageSelector, setShowImageSelector] = useState(false)
  const [selectedTaskId, setSelectedTaskId] = useState(null)

  // 加载任务、用户和模板列表
  useEffect(() => {
    loadTasks()
    loadUsers()
    if (user?.role === 'admin') {
      loadTemplates()
    }
  }, [user?.role])

  // 加载任务列表
  const loadTasks = async () => {
    try {
      setLoading(true)
      const response = await axios.get(`${API_BASE_URL}/tasks`, {
        headers: {
          'X-User-Id': user?.id || 1
        }
      })
      setTasks(response.data.tasks)
    } catch (error) {
      console.error('加载任务失败:', error)
      setMessage('加载任务失败')
    } finally {
      setLoading(false)
    }
  }

  // 加载用户列表
  const loadUsers = async () => {
    try {
      const response = await axios.get(`${API_BASE_URL}/users`)
      setUsers(response.data.users)
    } catch (error) {
      console.error('加载用户失败:', error)
    }
  }

  // 加载模板列表
  const loadTemplates = async () => {
    try {
      const response = await axios.get(`${API_BASE_URL}/templates`)
      setTemplates(response.data.templates)
    } catch (error) {
      console.error('加载模板失败:', error)
    }
  }

  // 加载用户图片
  const loadUserImages = async () => {
    try {
      const response = await axios.get(`${API_BASE_URL}/images`, {
        headers: {
          'X-User-Id': user?.id || 1
        }
      })
      setUserImages(response.data.images)
    } catch (error) {
      console.error('加载用户图片失败:', error)
    }
  }

  // 处理添加模板项
  const handleAddTemplateItem = () => {
    if (templateItem) {
      setNewTemplate(prev => ({
        ...prev,
        items: [...prev.items, templateItem]
      }))
      setTemplateItem('')
    }
  }

  // 处理删除模板项
  const handleRemoveTemplateItem = (index) => {
    setNewTemplate(prev => ({
      ...prev,
      items: prev.items.filter((_, i) => i !== index)
    }))
  }

  // 处理创建模板
  const handleCreateTemplate = async (e) => {
    e.preventDefault()
    try {
      setLoading(true)
      const response = await axios.post(`${API_BASE_URL}/templates`, newTemplate, {
        headers: {
          'X-User-Id': user?.id || 1
        }
      })
      setTemplates([...templates, response.data.template])
      setNewTemplate({ name: '', items: [] })
      setShowTemplateForm(false)
      setMessage('模板创建成功')
    } catch (error) {
      console.error('创建模板失败:', error)
      setMessage('创建模板失败')
    } finally {
      setLoading(false)
    }
  }

  // 处理任务分配
  const handleAssignTask = async (e) => {
    e.preventDefault()
    try {
      setLoading(true)
      const response = await axios.post(`${API_BASE_URL}/tasks`, newTask, {
        headers: {
          'X-User-Id': user?.id || 1
        }
      })
      setTasks([...tasks, response.data.task])
      setNewTask({
        title: '',
        description: '',
        assigneeId: '',
        dueDate: ''
      })
      setMessage('任务分配成功')
    } catch (error) {
      console.error('分配任务失败:', error)
      setMessage('分配任务失败')
    } finally {
      setLoading(false)
    }
  }

  // 处理任务完成
  const handleCompleteTask = async (taskId) => {
    try {
      setLoading(true)
      
      // 加载用户图片
      await loadUserImages()
      
      // 清空之前的选择
      setSelectedImageIds([])
      
      // 显示图片选择器
      setShowImageSelector(true)
      setSelectedTaskId(taskId)
    } catch (error) {
      console.error('加载图片失败:', error)
      setMessage('加载图片失败')
    } finally {
      setLoading(false)
    }
  }

  // 确认任务完成
  const confirmCompleteTask = async () => {
    try {
      setLoading(true)
      
      // 如果选择了图片，关联图片
      if (selectedImageIds && selectedImageIds.length > 0) {
        await axios.put(`${API_BASE_URL}/tasks/${selectedTaskId}/complete`, { imageIds: selectedImageIds }, {
          headers: {
            'X-User-Id': user?.id || 1
          }
        })
      } else {
        // 如果没有选择图片，直接完成任务
        await axios.put(`${API_BASE_URL}/tasks/${selectedTaskId}/complete`, {}, {
          headers: {
            'X-User-Id': user?.id || 1
          }
        })
      }
      
      setTasks(tasks.map(task => 
        task.id === selectedTaskId ? { ...task, status: 'completed' } : task
      ))
      setMessage('任务完成成功')
      setShowImageSelector(false)
      setSelectedImageIds([])
    } catch (error) {
      console.error('完成任务失败:', error)
      setMessage('完成任务失败: ' + (error.response?.data?.error || error.message))
    } finally {
      setLoading(false)
    }
  }

  // 处理图片选择
  const handleImageSelect = (imageId) => {
    setSelectedImageIds(prev => {
      if (prev.includes(imageId)) {
        return prev.filter(id => id !== imageId)
      } else {
        return [...prev, imageId]
      }
    })
  }

  // 处理任务审批
  const handleApproveTask = async (taskId) => {
    try {
      setLoading(true)
      await axios.put(`${API_BASE_URL}/tasks/${taskId}/approve`, {}, {
        headers: {
          'X-User-Id': user?.id || 1
        }
      })
      setTasks(tasks.map(task => 
        task.id === taskId ? { ...task, status: 'approved' } : task
      ))
      setMessage('任务审批成功')
    } catch (error) {
      console.error('审批任务失败:', error)
      setMessage('审批任务失败')
    } finally {
      setLoading(false)
    }
  }

  // 处理任务拒绝
  const handleRejectTask = async (taskId) => {
    try {
      setLoading(true)
      await axios.put(`${API_BASE_URL}/tasks/${taskId}/reject`, {}, {
        headers: {
          'X-User-Id': user?.id || 1
        }
      })
      setTasks(tasks.map(task => 
        task.id === taskId ? { ...task, status: 'rejected' } : task
      ))
      setMessage('任务拒绝成功')
    } catch (error) {
      console.error('拒绝任务失败:', error)
      setMessage('拒绝任务失败')
    } finally {
      setLoading(false)
    }
  }

  // 处理任务详情查看
  const handleTaskDetail = (task) => {
    setSelectedTask(task)
    setShowTaskDetail(true)
    loadTaskImages(task.id)
  }

  // 关闭任务详情
  const closeTaskDetail = () => {
    setShowTaskDetail(false)
    setSelectedTask(null)
    setTaskImages([])
  }

  // 加载任务图片
  const loadTaskImages = async (taskId) => {
    try {
      setLoading(true)
      console.log('正在加载任务图片，任务ID:', taskId)
      
      // 首先获取任务详情，获取关联的图片ID
      const taskResponse = await axios.get(`${API_BASE_URL}/tasks`, {
        headers: {
          'X-User-Id': user?.id || 1
        }
      })
      
      const task = taskResponse.data.tasks.find(t => t.id === parseInt(taskId))
      if (!task) {
        console.error('未找到任务:', taskId)
        setMessage('未找到任务')
        return
      }
      
      console.log('任务详情:', task)
      
      // 如果任务有关联的图片ID列表，获取该图片
      if (task.imageIds && Array.isArray(task.imageIds) && task.imageIds.length > 0) {
        // 使用任务执行者的ID来获取图片
        const imagesResponse = await axios.get(`${API_BASE_URL}/images`, {
          headers: {
            'X-User-Id': task.assigneeId || user?.id || 1
          }
        })
        
        // 过滤出与任务关联的图片
        const relatedImages = imagesResponse.data.images.filter(img => task.imageIds.includes(img.id))
        console.log('关联的图片:', relatedImages)
        setTaskImages(relatedImages)
      } else if (task.imageId) {
        // 兼容单个图片ID的情况
        const imagesResponse = await axios.get(`${API_BASE_URL}/images`, {
          headers: {
            'X-User-Id': task.assigneeId || user?.id || 1
          }
        })
        
        // 过滤出与任务关联的图片
        const relatedImages = imagesResponse.data.images.filter(img => img.id === parseInt(task.imageId))
        console.log('关联的图片:', relatedImages)
        setTaskImages(relatedImages)
      } else {
        console.log('任务没有关联的图片')
        setTaskImages([])
      }
    } catch (error) {
      console.error('加载任务图片失败:', error)
      setMessage('加载任务图片失败: ' + (error.response?.data?.error || error.message))
    } finally {
      setLoading(false)
    }
  }

  // 过滤任务
  const filteredTasks = user?.role === 'admin' 
    ? tasks 
    : tasks.filter(task => task.assigneeId === user?.id)

  return (
    <div className="task-manager">
      <h2>任务管理</h2>
      
      {message && <div className="message">{message}</div>}
      
      {/* 管理员任务分配 */}
      {user?.role === 'admin' && (
        <>
          <div className="task-form">
            <div className="form-header">
              <h3>分配新任务</h3>
              <button 
                className="template-button"
                onClick={() => setShowTemplateForm(!showTemplateForm)}
              >
                {showTemplateForm ? '关闭模板管理' : '管理检查模板'}
              </button>
            </div>
            <form onSubmit={handleAssignTask}>
              <div className="form-group">
                <label>任务标题</label>
                <input
                  type="text"
                  value={newTask.title}
                  onChange={(e) => setNewTask({ ...newTask, title: e.target.value })}
                  required
                />
              </div>
              <div className="form-group">
                <label>任务描述</label>
                <textarea
                  value={newTask.description}
                  onChange={(e) => setNewTask({ ...newTask, description: e.target.value })}
                  required
                />
              </div>
              <div className="form-group">
                <label>检查模板</label>
                <select
                  value={newTask.templateId}
                  onChange={(e) => setNewTask({ ...newTask, templateId: e.target.value })}
                >
                  <option value="">选择模板</option>
                  {templates.map(template => (
                    <option key={template.id} value={template.id}>
                      {template.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label>分配给</label>
                <select
                  value={newTask.assigneeId}
                  onChange={(e) => setNewTask({ ...newTask, assigneeId: e.target.value })}
                  required
                >
                  <option value="">选择用户</option>
                  {users.map(user => (
                    <option key={user.id} value={user.id}>
                      {user.username} ({user.role === 'admin' ? '管理员' : '用户'})
                    </option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label>截止日期</label>
                <input
                  type="date"
                  value={newTask.dueDate}
                  onChange={(e) => setNewTask({ ...newTask, dueDate: e.target.value })}
                  required
                />
              </div>
              <button type="submit" disabled={loading}>
                {loading ? '分配中...' : '分配任务'}
              </button>
            </form>
          </div>

          {/* 模板管理 */}
          {showTemplateForm && (
            <div className="template-form">
              <h3>创建检查模板</h3>
              <form onSubmit={handleCreateTemplate}>
                <div className="form-group">
                  <label>模板名称</label>
                  <input
                    type="text"
                    value={newTemplate.name}
                    onChange={(e) => setNewTemplate({ ...newTemplate, name: e.target.value })}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>检查项</label>
                  <div className="template-items">
                    {newTemplate.items.map((item, index) => (
                      <div key={index} className="template-item">
                        <span>{item}</span>
                        <button 
                          type="button"
                          className="remove-item"
                          onClick={() => handleRemoveTemplateItem(index)}
                        >
                          删除
                        </button>
                      </div>
                    ))}
                    <div className="add-item">
                      <input
                        type="text"
                        value={templateItem}
                        onChange={(e) => setTemplateItem(e.target.value)}
                        placeholder="添加检查项..."
                      />
                      <button 
                        type="button"
                        className="add-item-button"
                        onClick={handleAddTemplateItem}
                      >
                        添加
                      </button>
                    </div>
                  </div>
                </div>
                <button type="submit" disabled={loading}>
                  {loading ? '创建中...' : '创建模板'}
                </button>
              </form>
            </div>
          )}
        </>
      )}
      
      {/* 任务列表 */}
      <div className="tasks-list">
        <h3>任务列表</h3>
        {loading ? (
          <div className="loading">加载中...</div>
        ) : filteredTasks.length === 0 ? (
          <div className="no-tasks">暂无任务</div>
        ) : (
          <table className="tasks-table">
            <thead>
              <tr>
                <th>任务标题</th>
                <th>描述</th>
                <th>分配给</th>
                <th>截止日期</th>
                <th>状态</th>
                <th>操作</th>
              </tr>
            </thead>
            <tbody>
              {filteredTasks.map(task => {
                const assignee = users.find(u => u.id === task.assigneeId)
                return (
                  <tr key={task.id} className={`task-${task.status}`} onClick={() => handleTaskDetail(task)}>
                    <td>{task.title}</td>
                    <td>{task.description}</td>
                    <td>{assignee?.username || '未知'}</td>
                    <td>{task.dueDate}</td>
                    <td>
                      <span className={`status-badge ${task.status}`}>
                        {task.status === 'pending' && '待处理'}
                        {task.status === 'completed' && '已完成'}
                        {task.status === 'approved' && '已审批'}
                        {task.status === 'rejected' && '已拒绝'}
                      </span>
                    </td>
                    <td>
                      {user?.role === 'admin' ? (
                        task.status === 'completed' && (
                          <>
                            <button 
                              onClick={(e) => { e.stopPropagation(); handleApproveTask(task.id); }}
                              className="approve-button"
                            >
                              审批
                            </button>
                            <button 
                              onClick={(e) => { e.stopPropagation(); handleRejectTask(task.id); }}
                              className="reject-button"
                            >
                              拒绝
                            </button>
                          </>
                        )
                      ) : (
                        task.status === 'pending' && (
                          <button 
                            onClick={(e) => { e.stopPropagation(); handleCompleteTask(task.id); }}
                            className="complete-button"
                          >
                            完成
                          </button>
                        )
                      )}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        )}
      </div>

      {/* 图片选择器模态框 */}
      {showImageSelector && (
        <div className="image-selector-modal">
          <div className="image-selector-content">
            <div className="image-selector-header">
              <h3>选择图片</h3>
              <button className="close-button" onClick={() => setShowImageSelector(false)}>×</button>
            </div>
            <div className="image-selector-body">
              {userImages.length === 0 ? (
                <div className="no-images">暂无图片，请先上传图片</div>
              ) : (
                <div className="image-grid">
                  {userImages.map(image => (
                    <div 
                      key={image.id} 
                      className={`image-option ${selectedImageIds.includes(image.id) ? 'selected' : ''}`}
                      onClick={() => handleImageSelect(image.id)}
                    >
                      <img 
                        src={`/uploads/${image.filename}`} 
                        alt={image.filename}
                        className="image-option-img"
                      />
                      <div className="image-option-info">
                        <p>上传时间: {new Date(image.uploadTime).toLocaleString()}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
            <div className="image-selector-footer">
              <button 
                className="cancel-button" 
                onClick={() => setShowImageSelector(false)}
              >
                取消
              </button>
              <button 
                className="confirm-button" 
                onClick={confirmCompleteTask}
              >
                确认完成
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 任务详情模态框 */}
      {showTaskDetail && selectedTask && (
        <div className="task-detail-modal">
          <div className="task-detail-content">
            <div className="task-detail-header">
              <h3>任务详情</h3>
              <button className="close-button" onClick={closeTaskDetail}>×</button>
            </div>
            <div className="task-detail-body">
              <div className="detail-item">
                <label>任务标题:</label>
                <span>{selectedTask.title}</span>
              </div>
              <div className="detail-item">
                <label>任务描述:</label>
                <span>{selectedTask.description}</span>
              </div>
              <div className="detail-item">
                <label>分配给:</label>
                <span>{users.find(u => u.id === selectedTask.assigneeId)?.username || '未知'}</span>
              </div>
              <div className="detail-item">
                <label>截止日期:</label>
                <span>{selectedTask.dueDate}</span>
              </div>
              <div className="detail-item">
                <label>状态:</label>
                <span className={`status-badge ${selectedTask.status}`}>
                  {selectedTask.status === 'pending' && '待处理'}
                  {selectedTask.status === 'completed' && '已完成'}
                  {selectedTask.status === 'approved' && '已审批'}
                  {selectedTask.status === 'rejected' && '已拒绝'}
                </span>
              </div>
              <div className="detail-item">
                <label>创建时间:</label>
                <span>{new Date(selectedTask.createdAt).toLocaleString()}</span>
              </div>
              <div className="detail-item">
                <label>更新时间:</label>
                <span>{new Date(selectedTask.updatedAt).toLocaleString()}</span>
              </div>
              {taskImages.length > 0 && (
                <div className="detail-item images-section">
                  <label>上传图片:</label>
                  <div className="task-images">
                    {taskImages.map((image, index) => (
                      <div key={image.id} className="task-image-item">
                        <img 
                          src={`/uploads/${image.filename}`} 
                          alt={`任务图片 ${index + 1}`}
                          className="task-image"
                          onClick={() => window.open(`/uploads/${image.filename}`, '_blank')}
                        />
                        <div className="image-info">
                          <p>上传时间: {new Date(image.uploadTime).toLocaleString()}</p>
                          {image.annotations && image.annotations.length > 0 && (
                            <p>标注数量: {image.annotations.length}</p>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
            <div className="task-detail-footer">
              <button className="close-button" onClick={closeTaskDetail}>关闭</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default TaskManager