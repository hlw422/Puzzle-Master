/**
 * 成就中心页面
 */

const app = getApp()
const gameService = require('../../services/game')
const storage = require('../../utils/storage')

Page({
  /**
   * 页面的初始数据
   */
  data: {
    // 成就列表
    achievements: [],
    // 统计信息
    stats: {
      total: 0,
      unlocked: 0,
      progress: 0
    },
    // 用户数据
    userData: null,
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
    this.loadAchievements()
  },

  /**
   * 初始化页面
   */
  initPage() {
    this.loadAchievements()
  },

  /**
   * 加载成就数据
   */
  loadAchievements() {
    this.setData({ loading: true })

    // 获取成就列表
    const achievements = gameService.gameService.getAchievements()

    // 获取用户数据
    const userData = storage.userData.get()

    // 计算统计信息
    const total = achievements.length
    const unlocked = achievements.filter(a => a.unlocked).length
    const progress = total > 0 ? Math.round((unlocked / total) * 100) : 0

    this.setData({
      achievements,
      userData,
      stats: {
        total,
        unlocked,
        progress
      },
      loading: false
    })
  },

  /**
   * 查看成就详情
   */
  onViewAchievement(e) {
    const { index } = e.currentTarget.dataset
    const achievement = this.data.achievements[index]

    if (achievement) {
      wx.showModal({
        title: achievement.title,
        content: `${achievement.description}\n\n奖励: ${achievement.reward} 金币\n状态: ${achievement.unlocked ? '已解锁' : '未解锁'}`,
        showCancel: false,
        confirmText: '知道了'
      })
    }
  },

  /**
   * 分享成就
   */
  onShareAchievement(e) {
    const { index } = e.currentTarget.dataset
    const achievement = this.data.achievements[index]

    if (achievement && achievement.unlocked) {
      wx.showShareImageMenu({
        path: '/assets/images/share.png',
        success: () => {
          wx.showToast({
            title: '分享成功',
            icon: 'success'
          })
        }
      })
    }
  },

  /**
   * 分享小程序
   */
  onShareAppMessage() {
    return {
      title: '🧩 拼图大师成就中心 - 快来解锁所有成就！',
      path: '/pages/achievement/achievement',
      imageUrl: '/assets/images/share.png'
    }
  }
})