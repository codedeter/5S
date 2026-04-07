const { sequelize } = require('../config/database')
const User = require('../models/User')
const Image = require('../models/Image')
const Annotation = require('../models/Annotation')
const Template = require('../models/Template')
const Task = require('../models/Task')

// 定义关联关系
User.hasMany(Image, { foreignKey: 'userId' })
Image.belongsTo(User, { foreignKey: 'userId' })

Image.hasMany(Annotation, { foreignKey: 'imageId' })
Annotation.belongsTo(Image, { foreignKey: 'imageId' })

Template.hasMany(Task, { foreignKey: 'templateId' })
Task.belongsTo(Template, { foreignKey: 'templateId' })

User.hasMany(Task, { foreignKey: 'assigneeId' })
Task.belongsTo(User, { foreignKey: 'assigneeId' })

// 初始化数据库
const initDatabase = async () => {
  try {
    // 同步数据库表
    await sequelize.sync({ force: true })
    console.log('数据库表创建成功')

    // 创建默认用户
    await User.create({
      username: 'admin',
      password: 'admin123',
      role: 'admin'
    })

    await User.create({
      username: 'user',
      password: 'user123',
      role: 'user'
    })

    // 创建默认模板
    await Template.create({
      name: '5s基础检查',
      items: ['整理', '整顿', '清扫', '清洁', '素养']
    })

    await Template.create({
      name: '生产设备检查',
      items: ['设备清洁', '设备润滑', '设备运行状态', '安全防护']
    })

    console.log('默认用户和模板创建成功')
    console.log('数据库初始化完成')
  } catch (error) {
    console.error('数据库初始化失败:', error)
  } finally {
    // 关闭数据库连接
    await sequelize.close()
  }
}

// 执行初始化
initDatabase()