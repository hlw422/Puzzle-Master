// app.js
App({
  onLaunch() {
    // 初始化本地存储
    this.initStorage()
    // 检查小程序更新
    this.checkUpdate()
    // 加载用户数据
    this.loadUserData()
  },

  globalData: {
    userInfo: null,
    userData: null,
    systemInfo: null,
    statusBarHeight: 0,
    navBarHeight: 44,
    theme: {
      primary: '#4F8CFF',
      primaryLight: '#6BA0FF',
      primaryDark: '#3B7BF7',
      success: '#34C759',
      warning: '#FF9500',
      danger: '#FF3B30',
      background: '#F5F7FB',
      white: '#FFFFFF',
      textPrimary: '#1A1A2E',
      textSecondary: '#4A4A68',
      textTertiary: '#8E8EA0',
      shadow: '0 8rpx 24rpx rgba(0,0,0,0.08)',
      borderRadius: '24rpx'
    }
  },

  // 初始化本地存储
  initStorage() {
    try {
      const userData = wx.getStorageSync('userData')
      if (!userData) {
        // 初始化默认用户数据
        const defaultUserData = {
          level: 1,
          exp: 0,
          coins: 100,
          totalCompleted: 0,
          highScore: 0,
          achievements: [],
          history: [],
          settings: {
            sound: true,
            vibration: true,
            difficulty: 'normal'
          },
          signIn: {
            count: 0,
            lastDate: null
          }
        }
        wx.setStorageSync('userData', defaultUserData)
      }
    } catch (e) {
      console.error('初始化存储失败:', e)
    }
  },

  // 检查小程序更新
  checkUpdate() {
    if (wx.canIUse('getUpdateManager')) {
      const updateManager = wx.getUpdateManager()
      updateManager.onCheckForUpdate((res) => {
        if (res.hasUpdate) {
          updateManager.onUpdateReady(() => {
            wx.showModal({
              title: '更新提示',
              content: '新版本已经准备好，是否重启应用？',
              success(res) {
                if (res.confirm) {
                  updateManager.applyUpdate()
                }
              }
            })
          })
          updateManager.onUpdateFailed(() => {
            wx.showModal({
              title: '更新提示',
              content: '新版本下载失败，请检查网络后重试',
              showCancel: false
            })
          })
        }
      })
    }
  },

  // 加载用户数据
  loadUserData() {
    try {
      const userData = wx.getStorageSync('userData')
      this.globalData.userData = userData || {}
    } catch (e) {
      console.error('加载用户数据失败:', e)
      this.globalData.userData = {}
    }
  },

  // 获取系统信息
  getSystemInfo() {
    if (!this.globalData.systemInfo) {
      try {
        const systemInfo = wx.getSystemInfoSync()
        this.globalData.systemInfo = systemInfo
        this.globalData.statusBarHeight = systemInfo.statusBarHeight || 20
      } catch (e) {
        console.error('获取系统信息失败:', e)
      }
    }
    return this.globalData.systemInfo
  },

  // 保存用户数据
  saveUserData(data) {
    try {
      const userData = this.globalData.userData || {}
      const newUserData = { ...userData, ...data }
      wx.setStorageSync('userData', newUserData)
      this.globalData.userData = newUserData
      return true
    } catch (e) {
      console.error('保存用户数据失败:', e)
      return false
    }
  },

  // 增加经验值
  addExp(amount) {
    const userData = this.globalData.userData || {}
    let { level, exp } = userData
    exp += amount
    // 计算升级所需经验（简单公式：level * 100）
    let expNeeded = level * 100
    while (exp >= expNeeded) {
      exp -= expNeeded
      level++
      expNeeded = level * 100
      // 升级奖励
      this.addCoins(level * 10)
      wx.showToast({
        title: `恭喜升级到 Lv.${level}`,
        icon: 'none',
        duration: 2000
      })
    }
    this.saveUserData({ level, exp })
  },

  // 增加金币
  addCoins(amount) {
    const userData = this.globalData.userData || {}
    const coins = (userData.coins || 0) + amount
    this.saveUserData({ coins })
  },

  // 消费金币
  spendCoins(amount) {
    const userData = this.globalData.userData || {}
    if ((userData.coins || 0) < amount) {
      return false
    }
    const coins = userData.coins - amount
    this.saveUserData({ coins })
    return true
  }
})