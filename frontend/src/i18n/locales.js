// 语言文件
const locales = {
  zh: {
    // 通用
    common: {
      login: '登录',
      logout: '退出登录',
      save: '保存',
      cancel: '取消',
      submit: '提交',
      loading: '加载中...',
      error: '错误',
      success: '成功',
      warning: '警告',
      info: '信息'
    },
    // 登录页面
    login: {
      title: '工厂5s点检系统',
      subtitle: '请登录以继续',
      username: '用户名',
      password: '密码',
      loginButton: '登录',
      loading: '登录中...',
      error: '登录失败，请检查用户名和密码',
      hint: '测试账号:',
      adminUser: '管理员: admin / admin123',
      normalUser: '用户: user / user123'
    },
    // 导航
    nav: {
      checkpoint: '点检任务',
      tasks: '任务管理',
      statistics: '数据统计',
      notification: '通知中心'
    },
    // 点检任务
    checkpoint: {
      startCamera: '启动摄像头',
      capturePhoto: '拍照',
      addAnnotation: '添加标注',
      retake: '重拍',
      upload: '上传',
      uploadSuccess: '上传成功',
      uploadFailed: '上传失败，请重试',
      cameraFailed: '启动摄像头失败，请检查权限',
      noPhoto: '请先拍照',
      status: '今日上传状态: ',
      completed: '已完成',
      notCompleted: '未完成',
      welcome: '欢迎, ',
      admin: '管理员',
      user: '用户',
      annotationCount: '标注数量: '
    },
    // 任务管理
    tasks: {
      title: '任务管理',
      assignTask: '分配新任务',
      taskTitle: '任务标题',
      taskDescription: '任务描述',
      assignTo: '分配给',
      dueDate: '截止日期',
      assignButton: '分配任务',
      assignSuccess: '任务分配成功',
      assignFailed: '分配任务失败',
      taskList: '任务列表',
      noTasks: '暂无任务',
      complete: '完成',
      approve: '审批',
      reject: '拒绝',
      completeSuccess: '任务完成成功',
      completeFailed: '完成任务失败',
      approveSuccess: '任务审批成功',
      approveFailed: '审批任务失败',
      rejectSuccess: '任务拒绝成功',
      rejectFailed: '拒绝任务失败',
      status: '状态',
      pending: '待处理',
      completed: '已完成',
      approved: '已审批',
      rejected: '已拒绝'
    },
    // 数据统计
    statistics: {
      title: '数据统计',
      overview: '统计概览',
      totalUploads: '总上传次数',
      avgUploads: '平均上传次数',
      maxUploads: '最高上传次数',
      daily: '每日',
      weekly: '每周',
      monthly: '每月',
      dailyStats: '每日上传统计',
      weeklyStats: '每周上传统计',
      monthlyStats: '每月上传统计',
      noData: '暂无数据',
      details: '详细数据',
      date: '日期',
      week: '周',
      month: '月份',
      count: '上传次数'
    },
    // 通知中心
    notification: {
      title: '通知中心',
      stats: '通知统计',
      totalNotifications: '总通知',
      unreadNotifications: '未读通知',
      markAllRead: '全部标记为已读',
      notificationList: '通知列表',
      noNotifications: '暂无通知',
      markAsRead: '标记为已读',
      delete: '删除',
      settings: '通知设置',
      email: '邮件通知',
      sms: '短信通知',
      push: '系统通知',
      saveSettings: '保存设置',
      settingsSuccess: '通知设置更新成功',
      settingsFailed: '更新通知设置失败',
      markReadSuccess: '标记通知为已读成功',
      markReadFailed: '标记通知为已读失败',
      markAllReadSuccess: '标记所有通知为已读成功',
      markAllReadFailed: '标记所有通知为已读失败',
      deleteSuccess: '删除通知成功',
      deleteFailed: '删除通知失败'
    },
    // 图片标注
    annotator: {
      addAnnotation: '添加标注',
      addComment: '添加评论...',
      annotationList: '标注列表',
      completeAnnotation: '完成标注'
    }
  },
  en: {
    // 通用
    common: {
      login: 'Login',
      logout: 'Logout',
      save: 'Save',
      cancel: 'Cancel',
      submit: 'Submit',
      loading: 'Loading...',
      error: 'Error',
      success: 'Success',
      warning: 'Warning',
      info: 'Info'
    },
    // 登录页面
    login: {
      title: 'Factory 5S Checkpoint System',
      subtitle: 'Please login to continue',
      username: 'Username',
      password: 'Password',
      loginButton: 'Login',
      loading: 'Logging in...',
      error: 'Login failed, please check username and password',
      hint: 'Test accounts:',
      adminUser: 'Admin: admin / admin123',
      normalUser: 'User: user / user123'
    },
    // 导航
    nav: {
      checkpoint: 'Checkpoint',
      tasks: 'Task Management',
      statistics: 'Statistics',
      notification: 'Notification'
    },
    // 点检任务
    checkpoint: {
      startCamera: 'Start Camera',
      capturePhoto: 'Capture Photo',
      addAnnotation: 'Add Annotation',
      retake: 'Retake',
      upload: 'Upload',
      uploadSuccess: 'Upload successful',
      uploadFailed: 'Upload failed, please try again',
      cameraFailed: 'Failed to start camera, please check permissions',
      noPhoto: 'Please take a photo first',
      status: 'Today\'s upload status: ',
      completed: 'Completed',
      notCompleted: 'Not completed',
      welcome: 'Welcome, ',
      admin: 'Admin',
      user: 'User',
      annotationCount: 'Annotation count: '
    },
    // 任务管理
    tasks: {
      title: 'Task Management',
      assignTask: 'Assign New Task',
      taskTitle: 'Task Title',
      taskDescription: 'Task Description',
      assignTo: 'Assign To',
      dueDate: 'Due Date',
      assignButton: 'Assign Task',
      assignSuccess: 'Task assigned successfully',
      assignFailed: 'Failed to assign task',
      taskList: 'Task List',
      noTasks: 'No tasks',
      complete: 'Complete',
      approve: 'Approve',
      reject: 'Reject',
      completeSuccess: 'Task completed successfully',
      completeFailed: 'Failed to complete task',
      approveSuccess: 'Task approved successfully',
      approveFailed: 'Failed to approve task',
      rejectSuccess: 'Task rejected successfully',
      rejectFailed: 'Failed to reject task',
      status: 'Status',
      pending: 'Pending',
      completed: 'Completed',
      approved: 'Approved',
      rejected: 'Rejected'
    },
    // 数据统计
    statistics: {
      title: 'Statistics',
      overview: 'Statistics Overview',
      totalUploads: 'Total Uploads',
      avgUploads: 'Average Uploads',
      maxUploads: 'Maximum Uploads',
      daily: 'Daily',
      weekly: 'Weekly',
      monthly: 'Monthly',
      dailyStats: 'Daily Upload Statistics',
      weeklyStats: 'Weekly Upload Statistics',
      monthlyStats: 'Monthly Upload Statistics',
      noData: 'No data',
      details: 'Detailed Data',
      date: 'Date',
      week: 'Week',
      month: 'Month',
      count: 'Count'
    },
    // 通知中心
    notification: {
      title: 'Notification Center',
      stats: 'Notification Statistics',
      totalNotifications: 'Total Notifications',
      unreadNotifications: 'Unread Notifications',
      markAllRead: 'Mark All as Read',
      notificationList: 'Notification List',
      noNotifications: 'No notifications',
      markAsRead: 'Mark as Read',
      delete: 'Delete',
      settings: 'Notification Settings',
      email: 'Email Notification',
      sms: 'SMS Notification',
      push: 'System Notification',
      saveSettings: 'Save Settings',
      settingsSuccess: 'Notification settings updated successfully',
      settingsFailed: 'Failed to update notification settings',
      markReadSuccess: 'Notification marked as read successfully',
      markReadFailed: 'Failed to mark notification as read',
      markAllReadSuccess: 'All notifications marked as read successfully',
      markAllReadFailed: 'Failed to mark all notifications as read',
      deleteSuccess: 'Notification deleted successfully',
      deleteFailed: 'Failed to delete notification'
    },
    // 图片标注
    annotator: {
      addAnnotation: 'Add Annotation',
      addComment: 'Add comment...',
      annotationList: 'Annotation List',
      completeAnnotation: 'Complete Annotation'
    }
  }
}

export default locales