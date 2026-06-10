/**
 * 个人中心页面
 */

const app = getApp()
const storage = require('../../utils/storage')
const gameService = require('../../services/game')

Page({
  /**
   * 页面的初始数据
   */
  data: {
    // 用户信息
    userInfo: null,
    // 用户数据
    userData: null,
    // 等级信息
    levelInfo: null,
    // 统计数据
    stats: {
      totalCompleted: 0,
      averageTime: 0,
      highScore: 0,
      totalSteps: 0,
      totalCoins: 0
    },
    // 历史记录
    history: [],
    // 设置
    settings: {
      sound: true,
      vibration: true,
      difficulty: 'normal'
    },
    // 加载状态
    loading: true
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad() {
    this.initPage()
  },

  /**
   * 生命周期函数--监听页面显示
   */
  onShow() {
    this.refreshData()
  },

  /**
   * 初始化页面
   */
  initPage() {
    this.setData({ loading: true })

    // 获取用户信息
    this.getUserInfo()

    // 加载数据
    this.loadUserData()
    this.loadLevelInfo()
    this.loadStats()
    this.loadHistory()
    this.loadSettings()

    this.setData({ loading: false })
  },

  /**
   * 刷新数据
   */
  refreshData() {
    this.loadUserData()
    this.loadLevelInfo()
    this.loadStats()
    this.loadHistory()
  },

  /**
   * 获取用户信息
   */
  getUserInfo() {
    const userInfo = app.globalData.userInfo
    this.setData({ userInfo })
  },

  /**
   * 加载用户数据
   */
  loadUserData() {
    const userData = storage.userData.get()
    this.setData({ userData })
  },

  /**
   * 加载等级信息
   */
  loadLevelInfo() {
    const levelInfo = gameService.gameService.getLevelInfo()
    this.setData({ levelInfo })
  },

  /**
   * 加载统计数据
   */
  loadStats() {
    const userData = storage.userData.get()
    const history = userData.history || []

    // 计算平均时间
    let averageTime = 0
    if (history.length > 0) {
      const totalTime = history.reduce((sum, item) => sum + (item.time || 0), 0)
      averageTime = Math.round(totalTime / history.length)
    }

    // 计算总步数
    const totalSteps = history.reduce((sum, item) => sum + (item.steps || 0), 0)

    this.setData({
      stats: {
        totalCompleted: userData.totalCompleted || 0,
        averageTime,
        highScore: userData.highScore || 0,
        totalSteps,
        totalCoins: userData.coins || 0
      }
    })
  },

  /**
   * 加载历史记录
   */
  loadHistory() {
    const userData = storage.userData.get()
    const history = (userData.history || []).slice(0, 20) // 只显示最近20条
    this.setData({ history })
  },

  /**
   * 加载设置
   */
  loadSettings() {
    const settings = storage.gameSettings.get()
    this.setData({ settings })
  },

  /**
   * 切换声音设置
   */
  onToggleSound() {
    const { settings } = this.data
    const newSound = !settings.sound
    storage.gameSettings.update({ sound: newSound })
    this.setData({
      'settings.sound': newSound
    })
    wx.showToast({
      title: newSound ? '已开启声音' : '已关闭声音',
      icon: 'none'
    })
  },

  /**
   * 切换震动设置
   */
  onToggleVibration() {
    const { settings } = this.data
    const newVibration = !settings.vibration
    storage.gameSettings.update({ vibration: newVibration })
    this.setData({
      'settings.vibration': newVibration
    })
    wx.showToast({
      title: newVibration ? '已开启震动' : '已关闭震动',
      icon: 'none'
    })
  },

  /**
   * 选择默认难度
   */
  onSelectDifficulty() {
    const difficulties = ['简单', '普通', '困难', '大师', '地狱']
    const difficultyValues = ['easy', 'normal', 'hard', 'master', 'hell']

    wx.showActionSheet({
      itemList: difficulties,
      success: (res) => {
        const difficulty = difficultyValues[res.tapIndex]
        storage.gameSettings.update({ difficulty })
        this.setData({
          'settings.difficulty': difficulty
        })
        wx.showToast({
          title: `默认难度已设为${difficulties[res.tapIndex]}`,
          icon: 'none'
        })
      }
    })
  },

  /**
   * 查看历史记录详情
   */
  onViewHistory(e) {
    const { index } = e.currentTarget.dataset
    const record = this.data.history[index]

    if (record) {
      const difficultyMap = {
        easy: '简单',
        normal: '普通',
        hard: '困难',
        master: '大师',
        hell: '地狱'
      }

      wx.showModal({
        title: '游戏记录',
        content: `难度: ${difficultyMap[record.difficulty] || record.difficulty}\n得分: ${record.score}\n耗时: ${record.time}秒\n步数: ${record.steps}步\n日期: ${new Date(record.timestamp).toLocaleDateString()}`,
        showCancel: false,
        confirmText: '知道了'
      })
    }
  },

  /**
   * 清除历史记录
   */
  onClearHistory() {
    wx.showModal({
      title: '确认清除',
      content: '确定要清除所有历史记录吗？此操作不可恢复。',
      success: (res) => {
        if (res.confirm) {
          storage.userData.update({ history: [] })
          this.loadHistory()
          wx.showToast({
            title: '历史记录已清除',
            icon: 'success'
          })
        }
      }
    })
  },

  /**
   * 清除所有数据
   */
  onClearAllData() {
    wx.showModal({
      title: '确认清除',
      content: '确定要清除所有数据吗？这将包括用户信息、历史记录、成就等所有数据。此操作不可恢复。',
      success: (res) => {
        if (res.confirm) {
          wx.clearStorageSync()
          // 重新初始化
          app.initStorage()
          app.loadUserData()
          this.initPage()
          wx.showToast({
            title: '所有数据已清除',
            icon: 'success'
          })
        }
      }
    })
  },

  /**
   * 关于我们
   */
  onAbout() {
    wx.showModal({
      title: '关于拼图大师',
      content: '拼图大师 v1.0.0\n\n一款休闲益智类拼图游戏\n\n功能特色：\n• 多种难度模式\n• 系统图库和本地上传\n• 成就系统\n• 排行榜\n• 每日挑战\n\n© 2026 Puzzle Master',
      showCancel: false,
      confirmText: '知道了'
    })
  },

  /**
   * 分享小程序
   */
  onShareAppMessage() {
    return {
      title: '🧩 拼图大师 - 一起来玩拼图吧！',
      path: '/pages/home/home',
      imageUrl: '/assets/images/share.png'
    }
  },

  /**
   * 分享到朋友圈
   */
  onShareTimeline() {
    return {
      title: '🧩 拼图大师 - 一起来玩拼图吧！',
      imageUrl: '/assets/images/share.png'
    }
  }
})