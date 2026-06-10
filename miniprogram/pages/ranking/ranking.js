/**
 * 排行榜页面
 */

const app = getApp()
const rankingService = require('../../services/ranking')
const storage = require('../../utils/storage')

Page({
  /**
   * 页面的初始数据
   */
  data: {
    // 当前选中的排行榜类型
    activeTab: 'all',
    // 排行榜类型
    tabs: [
      { id: 'today', name: '今日' },
      { id: 'week', name: '本周' },
      { id: 'all', name: '总榜' }
    ],
    // 排行榜数据
    rankingList: [],
    // 前三名
    topThree: [],
    // 用户排名
    userRank: 0,
    // 用户信息
    userInfo: null,
    // 加载状态
    loading: true,
    // 刷新状态
    refreshing: false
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
    this.loadRankingData()
  },

  /**
   * 初始化页面
   */
  initPage() {
    // 初始化排行榜服务
    rankingService.rankingService.init()

    // 获取用户信息
    const userInfo = app.globalData.userInfo
    this.setData({ userInfo })

    // 加载排行榜数据
    this.loadRankingData()
  },

  /**
   * 切换排行榜类型
   */
  onTabChange(e) {
    const { id } = e.currentTarget.dataset
    this.setData({ activeTab: id })
    this.loadRankingData()
  },

  /**
   * 加载排行榜数据
   */
  loadRankingData() {
    this.setData({ loading: true })

    const { activeTab, userInfo } = this.data

    // 获取排行榜数据
    const rankingList = rankingService.rankingService.getRankingList(activeTab, 50)

    // 获取前三名
    const topThree = rankingService.rankingService.getTopThree(activeTab)

    // 获取用户排名
    let userRank = 0
    if (userInfo && userInfo.nickName) {
      userRank = rankingService.rankingService.getUserRank(activeTab, userInfo.nickName)
    }

    this.setData({
      rankingList,
      topThree,
      userRank,
      loading: false,
      refreshing: false
    })
  },

  /**
   * 下拉刷新
   */
  onPullDownRefresh() {
    this.setData({ refreshing: true })
    this.loadRankingData()
    wx.stopPullDownRefresh()
  },

  /**
   * 查看用户详情
   */
  onViewUser(e) {
    const { index } = e.currentTarget.dataset
    const user = this.data.rankingList[index]
    if (user) {
      wx.showModal({
        title: user.nickname,
        content: `等级: Lv.${user.level}\n最高分: ${user.score}\n难度: ${user.difficulty}`,
        showCancel: false
      })
    }
  },

  /**
   * 分享排行榜
   */
  onShareAppMessage() {
    return {
      title: '🧩 拼图大师排行榜 - 快来看看你的排名！',
      path: '/pages/ranking/ranking',
      imageUrl: '/assets/images/share.png'
    }
  },

  /**
   * 生成模拟数据
   */
  onGenerateMockData() {
    wx.showModal({
      title: '生成模拟数据',
      content: '确定要生成模拟排行榜数据吗？这将用于开发测试。',
      success: (res) => {
        if (res.confirm) {
          rankingService.rankingService.generateMockData()
          this.loadRankingData()
          wx.showToast({
            title: '模拟数据已生成',
            icon: 'success'
          })
        }
      }
    })
  }
})