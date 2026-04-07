const schedule = require('node-schedule')
const fs = require('fs')
const path = require('path')

// 上传记录文件路径
const uploadLogPath = path.join(__dirname, '../uploads/upload-log.json')

// 定时检查未完成上传并报警
const checkUploadStatus = () => {
  // 每天晚上8点检查
  schedule.scheduleJob('0 20 * * *', () => {
    try {
      const today = new Date()
      today.setHours(0, 0, 0, 0)
      
      const tomorrow = new Date(today)
      tomorrow.setDate(tomorrow.getDate() + 1)

      // 读取上传记录
      if (!fs.existsSync(uploadLogPath)) {
        fs.writeFileSync(uploadLogPath, JSON.stringify([]))
      }
      
      const uploadLog = JSON.parse(fs.readFileSync(uploadLogPath, 'utf8'))
      
      // 计算今日上传次数
      const todayUploads = uploadLog.filter(item => {
        const uploadTime = new Date(item.uploadTime)
        return uploadTime >= today && uploadTime < tomorrow
      })

      if (todayUploads.length < 2) {
        console.log('报警：今日5s点检未完成上传，仅上传了', todayUploads.length, '次')
        // 实际生产环境中可以发送邮件或短信通知
      }
    } catch (error) {
      console.error('检查上传状态失败:', error)
    }
  })
}

// 每周清理图片
const cleanImages = () => {
  // 每周日凌晨1点清理
  schedule.scheduleJob('0 1 * * 0', () => {
    try {
      const oneWeekAgo = new Date()
      oneWeekAgo.setDate(oneWeekAgo.getDate() - 7)

      // 读取上传记录
      if (!fs.existsSync(uploadLogPath)) {
        fs.writeFileSync(uploadLogPath, JSON.stringify([]))
        return
      }
      
      const uploadLog = JSON.parse(fs.readFileSync(uploadLogPath, 'utf8'))
      
      // 查找一周前的图片
      const oldImages = uploadLog.filter(item => {
        const uploadTime = new Date(item.uploadTime)
        return uploadTime < oneWeekAgo
      })

      // 删除图片文件
      oldImages.forEach(image => {
        const imagePath = path.join(__dirname, '../', image.path)
        if (fs.existsSync(imagePath)) {
          fs.unlinkSync(imagePath)
        }
      })

      // 从上传记录中删除旧记录
      const newUploadLog = uploadLog.filter(item => {
        const uploadTime = new Date(item.uploadTime)
        return uploadTime >= oneWeekAgo
      })

      fs.writeFileSync(uploadLogPath, JSON.stringify(newUploadLog))

      console.log('清理完成，删除了', oldImages.length, '张图片')
    } catch (error) {
      console.error('清理图片失败:', error)
    }
  })
}

// 启动定时任务
const startSchedules = () => {
  checkUploadStatus()
  cleanImages()
  console.log('定时任务已启动')
}

module.exports = { startSchedules }