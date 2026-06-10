/**
 * 首页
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
    // 签到信息
    signInInfo: null,
    // 统计数据
    stats: {
      consecutiveDays: 0,
      coins: 0,
      highScore: 0,
      totalCompleted: 0
    },
    // 每日挑战
    dailyChallenge: null,
    // 最近完成的作品
    recentWorks: [],
    // 是否显示签到弹窗
    showSignInModal: false,
    // 签到奖励
    signInReward: null,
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

    // 加载用户数据
    this.loadUserData()

    // 加载等级信息
    this.loadLevelInfo()

    // 检查签到
    this.checkSignIn()

    // 加载每日挑战
    this.loadDailyChallenge()

    // 加载最近作品
    this.loadRecentWorks()

    this.setData({ loading: false })
  },

  /**
   * 刷新数据
   */
  refreshData() {
    this.loadUserData()
    this.loadLevelInfo()
    this.loadRecentWorks()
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
    this.setData({
      userData,
      stats: {
        consecutiveDays: userData.signIn ? userData.signIn.count : 0,
        coins: userData.coins || 0,
        highScore: userData.highScore || 0,
        totalCompleted: userData.totalCompleted || 0
      }
    })
  },

  /**
   * 加载等级信息
   */
  loadLevelInfo() {
    const levelInfo = gameService.gameService.getLevelInfo()
    this.setData({ levelInfo })
  },

  /**
   * 检查签到
   */
  checkSignIn() {
    const userData = storage.userData.get()
    const today = new Date().toDateString()
    const lastSignIn = userData.signIn ? userData.signIn.lastDate : null

    if (lastSignIn !== today) {
      // 显示签到弹窗
      this.setData({
        showSignInModal: true,
        signInInfo: {
          consecutiveDays: userData.signIn ? userData.signIn.count : 0,
          todaySigned: false
        }
      })
    } else {
      this.setData({
        signInInfo: {
          consecutiveDays: userData.signIn ? userData.signIn.count : 0,
          todaySigned: true
        }
      })
    }
  },

  /**
   * 加载每日挑战
   */
  loadDailyChallenge() {
    const dailyChallenge = gameService.gameService.getDailyChallenge()
    this.setData({ dailyChallenge })
  },

  /**
   * 加载最近作品
   */
  loadRecentWorks() {
    const userData = storage.userData.get()
    const history = userData.history || []
    // 取最近6个作品
    const recentWorks = history.slice(0, 6).map(item => ({
      ...item,
      // 这里应该使用拼图完成后的图片
      // 暂时使用占位图
      image: item.image || '/assets/images/placeholder.png'
    }))
    this.setData({ recentWorks })
  },

  /**
   * 签到
   */
  onSignIn() {
    const result = storage.userData.signIn()
    if (result.success) {
      this.setData({
        showSignInModal: false,
        signInReward: result
      })

      // 刷新数据
      this.loadUserData()

      wx.showToast({
        title: `签到成功！获得${result.reward}金币`,
        icon: 'none',
        duration: 2000
      })
    } else {
      this.setData({
        showSignInModal: false
      })
    }
  },

  /**
   * 关闭签到弹窗
   */
  onCloseSignInModal() {
    this.setData({
      showSignInModal: false
    })
  },

  /**
   * 开始游戏
   */
  onStartGame() {
    wx.navigateTo({
      url: '/pages/game/game'
    })
  },

  /**
   * 打开排行榜
   */
  onOpenRanking() {
    wx.switchTab({
      url: '/pages/ranking/ranking'
    })
  },

  /**
   * 打开成就中心
   */
  onOpenAchievement() {
    wx.navigateTo({
      url: '/pages/achievement/achievement'
    })
  },

  /**
   * 打开每日挑战
   */
  onOpenDailyChallenge() {
    const { dailyChallenge } = this.data
    if (dailyChallenge && !dailyChallenge.isCompleted) {
      wx.navigateTo({
        url: `/pages/game/game?mode=daily&difficulty=${dailyChallenge.difficulty}&category=${dailyChallenge.category}`
      })
    } else {
      wx.showToast({
        title: '今日挑战已完成',
        icon: 'none'
      })
    }
  },

  /**
   * 打开设置
   */
  onOpenSettings() {
    wx.showActionSheet({
      itemList: ['声音设置', '震动设置', '清除数据', '关于'],
      success: (res) => {
        switch (res.tapIndex) {
          case 0:
            this.toggleSound()
            break
          case 1:
            this.toggleVibration()
            break
          case 2:
            this.clearData()
            break
          case 3:
            this.showAbout()
            break
        }
      }
    })
  },

  /**
   * 切换声音
   */
  toggleSound() {
    const settings = storage.gameSettings.get()
    const newSound = !settings.sound
    storage.gameSettings.update({ sound: newSound })
    wx.showToast({
      title: newSound ? '已开启声音' : '已关闭声音',
      icon: 'none'
    })
  },

  /**
   * 切换震动
   */
  toggleVibration() {
    const settings = storage.gameSettings.get()
    const newVibration = !settings.vibration
    storage.gameSettings.update({ vibration: newVibration })
    wx.showToast({
      title: newVibration ? '已开启震动' : '已关闭震动',
      icon: 'none'
    })
  },

  /**
   * 清除数据
   */
  clearData() {
    wx.showModal({
      title: '确认清除',
      content: '确定要清除所有数据吗？此操作不可恢复。',
      success: (res) => {
        if (res.confirm) {
          wx.clearStorageSync()
          // 重新初始化
          app.initStorage()
          app.loadUserData()
          this.initPage()
          wx.showToast({
            title: '数据已清除',
            icon: 'success'
          })
        }
      }
    })
  },

  /**
   * 显示关于
   */
  showAbout() {
    wx.showModal({
      title: '关于拼图大师',
      content: '拼图大师 v1.0.0\n一款休闲益智类拼图游戏\n\n© 2026 Puzzle Master',
      showCancel: false
    })
  },

  /**
   * 查看作品详情
   */
  onViewWork(e) {
    const { index } = e.currentTarget.dataset
    const work = this.data.recentWorks[index]
    if (work) {
      // 这里可以跳转到作品详情页
      wx.showToast({
        title: '查看作品详情',
        icon: 'none'
      })
    }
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