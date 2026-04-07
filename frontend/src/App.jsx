import { useState, useEffect, useRef } from 'react'
import axios from 'axios'
import Login from './components/Login'
import ImageAnnotator from './components/ImageAnnotator'
import TaskManager from './components/TaskManager'
import Statistics from './components/Statistics'
import Notification from './components/Notification'
import { getLang, setLang, t } from './i18n/i18n'

// API基础URL配置
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api'

function App() {
  const [user, setUser] = useState(null)
  const [isLoggedIn, setIsLoggedIn] = useState(false)
  const [image, setImage] = useState(null)
  const [message, setMessage] = useState('')
  const [uploaded, setUploaded] = useState(false)
  const [isAnnotating, setIsAnnotating] = useState(false)
  const [annotations, setAnnotations] = useState([])
  const [activePage, setActivePage] = useState('checkpoint') // checkpoint or tasks
  const [darkMode, setDarkMode] = useState(false)
  const [lang, setLangState] = useState(getLang())
  const [cameraStarted, setCameraStarted] = useState(false)
  const videoRef = useRef(null)
  const canvasRef = useRef(null)

  // 检查登录状态
  useEffect(() => {
    const storedUser = localStorage.getItem('user')
    const storedLoginStatus = localStorage.getItem('isLoggedIn')
    
    if (storedUser && storedLoginStatus === 'true') {
      setUser(JSON.parse(storedUser))
      setIsLoggedIn(true)
    }
  }, [])

  // 检查主题偏好
  useEffect(() => {
    const storedTheme = localStorage.getItem('darkMode')
    if (storedTheme) {
      setDarkMode(storedTheme === 'true')
    }
  }, [])

  // 保存主题偏好
  useEffect(() => {
    localStorage.setItem('darkMode', darkMode.toString())
    document.body.classList.toggle('dark-mode', darkMode)
  }, [darkMode])

  // 处理语言切换
  const handleLangChange = (newLang) => {
    setLangState(newLang)
    setLang(newLang)
  }

  // 检查每日上传状态
  useEffect(() => {
    if (isLoggedIn) {
      checkUploadStatus()
    }
  }, [isLoggedIn])

  // 定时提醒
  useEffect(() => {
    if (!isLoggedIn) return

    const checkTime = () => {
      const now = new Date()
      const hour = now.getHours()
      // 每天上午10点和下午4点提醒
      if ((hour === 10 || hour === 16) && !uploaded) {
        alert('请完成5s点检拍照上传')
      }
    }

    // 每分钟检查一次
    const interval = setInterval(checkTime, 60000)
    return () => clearInterval(interval)
  }, [uploaded, isLoggedIn])

  // 处理登录
  const handleLogin = (userData) => {
    setUser(userData)
    setIsLoggedIn(true)
  }

  // 处理登出
  const handleLogout = () => {
    localStorage.removeItem('user')
    localStorage.removeItem('isLoggedIn')
    setUser(null)
    setIsLoggedIn(false)
    setImage(null)
    setMessage('')
    setUploaded(false)
  }

  // 检查上传状态
  const checkUploadStatus = async () => {
    try {
      const response = await axios.get(`${API_BASE_URL}/check-upload`, {
        headers: {
          'X-User-Id': user?.id || 1
        }
      })
      setUploaded(response.data.uploaded)
    } catch (error) {
      console.error('检查上传状态失败:', error)
    }
  }

  // 压缩图片
  const compressImage = (file, maxWidth = 1920, maxHeight = 1080, quality = 0.85) => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader()
      reader.readAsDataURL(file)
      reader.onload = (event) => {
        const img = new Image()
        img.src = event.target.result
        img.onload = () => {
          let width = img.width
          let height = img.height
          
          // 计算缩放比例
          if (width > maxWidth || height > maxHeight) {
            const ratio = Math.min(maxWidth / width, maxHeight / height)
            width = width * ratio
            height = height * ratio
          }
          
          const canvas = document.createElement('canvas')
          canvas.width = width
          canvas.height = height
          const ctx = canvas.getContext('2d')
          ctx.drawImage(img, 0, 0, width, height)
          
          canvas.toBlob((blob) => {
            if (blob) {
              resolve(blob)
            } else {
              reject(new Error('图片压缩失败'))
            }
          }, 'image/jpeg', quality)
        }
        img.onerror = () => reject(new Error('图片加载失败'))
      }
      reader.onerror = () => reject(new Error('文件读取失败'))
    })
  }

  // 开始摄像头
  const startCamera = async () => {
    try {
      // 检测是否为移动设备
      const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
      
      if (isMobile) {
        // 移动端使用input[type=file]方法
        const fileInput = document.createElement('input');
        fileInput.type = 'file';
        fileInput.accept = 'image/*';
        fileInput.capture = 'camera';
        fileInput.onchange = async (e) => {
          const file = e.target.files[0];
          if (file) {
            try {
              setMessage('正在压缩图片...');
              const compressedImage = await compressImage(file);
              setImage(compressedImage);
              setIsAnnotating(true);
              setAnnotations([]);
              setMessage('');
            } catch (error) {
              console.error('图片压缩失败:', error);
              setMessage('图片处理失败，请重试');
            }
          }
        };
        fileInput.click();
      } else {
        // 桌面端使用getUserMedia
        const stream = await navigator.mediaDevices.getUserMedia({ video: true });
        videoRef.current.srcObject = stream;
        setCameraStarted(true);
        setMessage('');
      }
    } catch (error) {
      console.error('启动摄像头失败:', error);
      setMessage('启动摄像头失败，请检查权限');
    }
  }

  // 处理多图上传
  const handleMultipleUpload = async (e) => {
    const files = e.target.files;
    if (files.length === 0) return;
    
    try {
      setMessage(`正在上传 ${files.length} 张图片...`);
      const formData = new FormData();
      
      // 压缩每张图片
      for (let i = 0; i < files.length; i++) {
        const compressedImage = await compressImage(files[i]);
        formData.append('images', compressedImage, `image-${i}.jpg`);
      }
      
      const response = await axios.post(`${API_BASE_URL}/upload-multiple`, formData, {
        headers: {
          'X-User-Id': user?.id || 1
        },
        timeout: 60000 // 60秒超时
      });
      
      if (response.status === 200) {
        setMessage(`成功上传 ${response.data.images.length} 张图片`);
        setUploaded(true);
      } else {
        setMessage('上传失败，请重试');
      }
    } catch (error) {
      console.error('多图上传失败:', error);
      setMessage('上传失败，请重试');
    }
  }

  // 拍照
  const capturePhoto = () => {
    try {
      const canvas = canvasRef.current
      const video = videoRef.current
      
      if (!video || !video.srcObject) {
        setMessage('请先启动摄像头')
        return
      }
      
      canvas.width = video.videoWidth
      canvas.height = video.videoHeight
      canvas.getContext('2d').drawImage(video, 0, 0, canvas.width, canvas.height)
      canvas.toBlob((blob) => {
        if (blob) {
          setImage(blob)
          setIsAnnotating(true)
          setAnnotations([])
        } else {
          setMessage('拍照失败，请重试')
        }
      })
    } catch (error) {
      console.error('拍照失败:', error)
      setMessage('拍照失败，请重试')
    }
  }

  // 处理标注完成
  const handleAnnotate = (annotationData) => {
    setAnnotations(annotationData)
    setIsAnnotating(false)
  }

  // 上传图片
  const uploadImage = async () => {
    if (!image) {
      setMessage('请先拍照')
      return
    }

    try {
      const formData = new FormData()
      formData.append('image', image, 'checkpoint.jpg')
      formData.append('annotations', JSON.stringify(annotations))

      const response = await axios.post(`${API_BASE_URL}/upload`, formData, {
        headers: {
          'X-User-Id': user?.id || 1
        },
        timeout: 30000 // 30秒超时
      })
      
      if (response.status === 200) {
        setMessage('上传成功')
        setUploaded(true)
        // 重置状态
        setImage(null)
        setAnnotations([])
        setCameraStarted(false)
        if (videoRef.current?.srcObject) {
          videoRef.current.srcObject.getTracks().forEach(track => track.stop())
        }
      } else {
        setMessage('上传失败，请重试')
      }
    } catch (error) {
      console.error('上传失败:', error)
      if (error.response) {
        // 服务器返回错误
        setMessage(`上传失败: ${error.response.data?.error || '服务器错误'}`)
      } else if (error.request) {
        // 请求已发出但没有收到响应
        setMessage('上传失败: 服务器无响应')
      } else {
        // 请求配置出错
        setMessage(`上传失败: ${error.message}`)
      }
    }
  }

  // 如果未登录，显示登录界面
  if (!isLoggedIn) {
    return <Login onLogin={handleLogin} />
  }

  return (
    <div className="App">
      <header className="app-header">
        <h1>工厂5s点检系统</h1>
        <div className="nav-buttons">
          <button 
            className={`nav-button ${activePage === 'checkpoint' ? 'active' : ''}`}
            onClick={() => setActivePage('checkpoint')}
          >
            {t('nav.checkpoint')}
          </button>
          <button 
            className={`nav-button ${activePage === 'tasks' ? 'active' : ''}`}
            onClick={() => setActivePage('tasks')}
          >
            {t('nav.tasks')}
          </button>
          <button 
            className={`nav-button ${activePage === 'statistics' ? 'active' : ''}`}
            onClick={() => setActivePage('statistics')}
          >
            {t('nav.statistics')}
          </button>
          <button 
            className={`nav-button ${activePage === 'notification' ? 'active' : ''}`}
            onClick={() => setActivePage('notification')}
          >
            {t('nav.notification')}
          </button>
        </div>
        <div className="user-info">
          <span>{t('checkpoint.welcome')}{user?.username} ({user?.role === 'admin' ? t('checkpoint.admin') : t('checkpoint.user')})</span>
          <div className="lang-switcher">
            <button 
              className={`lang-button ${lang === 'zh' ? 'active' : ''}`}
              onClick={() => handleLangChange('zh')}
            >
              中
            </button>
            <button 
              className={`lang-button ${lang === 'en' ? 'active' : ''}`}
              onClick={() => handleLangChange('en')}
            >
              EN
            </button>
          </div>
          <button 
            onClick={() => setDarkMode(!darkMode)}
            className="theme-toggle"
            title={darkMode ? t('checkpoint.notCompleted') : t('checkpoint.completed')}
          >
            {darkMode ? '🌞' : '🌙'}
          </button>
          <button onClick={handleLogout} className="logout-button">{t('common.logout')}</button>
        </div>
      </header>
      
      {activePage === 'checkpoint' ? (
        <>
          <div className="camera-container">
            <video ref={videoRef} autoPlay className="video"></video>
            <canvas ref={canvasRef} className="canvas" style={{ display: 'none' }}></canvas>
            
            {!image ? (
              <div className="controls">
                <button onClick={startCamera}>启动摄像头</button>
                <button onClick={capturePhoto} disabled={!cameraStarted}>拍照</button>
                <label className="upload-button">
                  多图上传
                  <input 
                    type="file" 
                    accept="image/*" 
                    multiple 
                    onChange={handleMultipleUpload}
                    style={{ display: 'none' }}
                  />
                </label>
              </div>
            ) : isAnnotating ? (
              <ImageAnnotator 
                image={image} 
                onAnnotate={handleAnnotate} 
              />
            ) : (
              <div className="preview">
                <img src={URL.createObjectURL(image)} alt="预览" className="preview-image" />
                {annotations.length > 0 && (
                  <div className="annotations-info">
                    <p>标注数量: {annotations.length}</p>
                  </div>
                )}
                <div className="controls">
                  <button onClick={() => {
                    setIsAnnotating(true)
                  }}>添加标注</button>
                  <button onClick={() => {
                    setImage(null)
                    setCameraStarted(false)
                    if (videoRef.current?.srcObject) {
                      videoRef.current.srcObject.getTracks().forEach(track => track.stop())
                    }
                  }}>重拍</button>
                  <button onClick={uploadImage}>上传</button>
                </div>
              </div>
            )}
          </div>

          {message && <div className="message">{message}</div>}
          
          <div className="status">
            <p>今日上传状态: {uploaded ? '已完成' : '未完成'}</p>
          </div>
        </>
      ) : activePage === 'tasks' ? (
        <TaskManager user={user} />
      ) : activePage === 'statistics' ? (
        <Statistics user={user} />
      ) : (
        <Notification user={user} />
      )}
    </div>
  )
}

export default App