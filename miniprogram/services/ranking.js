/**
 * 排行榜服务
 * 管理排行榜数据，支持今日、本周、总榜
 */

const storage = require('../utils/storage')

/**
 * 排行榜类型
 */
const RANKING_TYPES = {
  TODAY: 'today',
  WEEK: 'week',
  ALL: 'all'
}

/**
 * 排行榜服务类
 */
class RankingService {
  constructor() {
    this.rankingData = {
      today: [],
      week: [],
      all: []
    }
  }

  /**
   * 初始化排行榜数据
   */
  init() {
    try {
      const savedData = wx.getStorageSync('rankingData')
      if (savedData) {
        this.rankingData = savedData
      }
      // 清理过期数据
      this.cleanExpiredData()
    } catch (e) {
      console.error('初始化排行榜失败:', e)
    }
  }

  /**
   * 清理过期数据
   */
  cleanExpiredData() {
    const now = new Date()
    const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime()
    const weekStart = this.getWeekStart(now).getTime()

    // 清理今日数据（保留今天的数据）
    this.rankingData.today = this.rankingData.today.filter(item => {
      return item.timestamp >= todayStart
    })

    // 清理本周数据（保留本周的数据）
    this.rankingData.week = this.rankingData.week.filter(item => {
      return item.timestamp >= weekStart
    })

    // 总榜数据保留所有
    // 但限制数量，避免数据过大
    if (this.rankingData.all.length > 1000) {
      this.rankingData.all = this.rankingData.all.slice(0, 1000)
    }

    this.saveData()
  }

  /**
   * 获取本周开始时间
   * @param {Date} date - 日期
   * @returns {Date} 本周开始日期
   */
  getWeekStart(date) {
    const d = new Date(date)
    const day = d.getDay()
    const diff = d.getDate() - day + (day === 0 ? -6 : 1) // 调整为周一开始
    return new Date(d.setDate(diff))
  }

  /**
   * 保存数据到本地存储
   */
  saveData() {
    try {
      wx.setStorageSync('rankingData', this.rankingData)
    } catch (e) {
      console.error('保存排行榜数据失败:', e)
    }
  }

  /**
   * 添加排行榜记录
   * @param {Object} record - 排行记录
   * @param {string} record.nickname - 昵称
   * @param {string} record.avatarUrl - 头像URL
   * @param {number} record.score - 分数
   * @param {number} record.level - 等级
   * @param {string} record.difficulty - 难度
   * @param {number} record.time - 完成时间
   * @param {number} record.steps - 步数
   */
  addRecord(record) {
    const now = Date.now()
    const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime()
    const weekStart = this.getWeekStart(new Date()).getTime()

    const rankingItem = {
      ...record,
      timestamp: now,
      id: `ranking_${now}_${Math.random().toString(36).substr(2, 9)}`
    }

    // 添加到今日排行榜
    this.rankingData.today.push(rankingItem)
    this.rankingData.today.sort((a, b) => b.score - a.score)
    if (this.rankingData.today.length > 100) {
      this.rankingData.today = this.rankingData.today.slice(0, 100)
    }

    // 添加到本周排行榜
    this.rankingData.week.push(rankingItem)
    this.rankingData.week.sort((a, b) => b.score - a.score)
    if (this.rankingData.week.length > 200) {
      this.rankingData.week = this.rankingData.week.slice(0, 200)
    }

    // 添加到总排行榜
    this.rankingData.all.push(rankingItem)
    this.rankingData.all.sort((a, b) => b.score - a.score)
    if (this.rankingData.all.length > 500) {
      this.rankingData.all = this.rankingData.all.slice(0, 500)
    }

    this.saveData()

    return {
      todayRank: this.getUserRank(RANKING_TYPES.TODAY, record.nickname),
      weekRank: this.getUserRank(RANKING_TYPES.WEEK, record.nickname),
      allRank: this.getUserRank(RANKING_TYPES.ALL, record.nickname)
    }
  }

  /**
   * 获取排行榜数据
   * @param {string} type - 排行榜类型
   * @param {number} limit - 获取数量
   * @returns {Array<Object>} 排行榜数据
   */
  getRankingList(type = RANKING_TYPES.ALL, limit = 50) {
    this.cleanExpiredData()

    let data = []
    switch (type) {
      case RANKING_TYPES.TODAY:
        data = this.rankingData.today
        break
      case RANKING_TYPES.WEEK:
        data = this.rankingData.week
        break
      case RANKING_TYPES.ALL:
      default:
        data = this.rankingData.all
        break
    }

    return data.slice(0, limit).map((item, index) => ({
      ...item,
      rank: index + 1
    }))
  }

  /**
   * 获取用户排名
   * @param {string} type - 排行榜类型
   * @param {string} nickname - 用户昵称
   * @returns {number} 排名（0表示未上榜）
   */
  getUserRank(type, nickname) {
    const data = this.getRankingList(type, 1000)
    const index = data.findIndex(item => item.nickname === nickname)
    return index === -1 ? 0 : index + 1
  }

  /**
   * 获取用户最高分
   * @param {string} nickname - 用户昵称
   * @returns {number} 最高分
   */
  getUserHighScore(nickname) {
    const allData = this.rankingData.all.filter(item => item.nickname === nickname)
    if (allData.length === 0) {
      return 0
    }
    return Math.max(...allData.map(item => item.score))
  }

  /**
   * 获取前三名数据
   * @param {string} type - 排行榜类型
   * @returns {Array<Object>} 前三名数据
   */
  getTopThree(type = RANKING_TYPES.ALL) {
    return this.getRankingList(type, 3)
  }

  /**
   * 模拟排行榜数据（用于开发测试）
   */
  generateMockData() {
    const mockUsers = [
      { nickname: '拼图达人', avatarUrl: '/assets/images/avatars/1.png', level: 15 },
      { nickname: '拼图高手', avatarUrl: '/assets/images/avatars/2.png', level: 12 },
      { nickname: '拼图新手', avatarUrl: '/assets/images/avatars/3.png', level: 8 },
      { nickname: '拼图大师', avatarUrl: '/assets/images/avatars/4.png', level: 20 },
      { nickname: '拼图专家', avatarUrl: '/assets/images/avatars/5.png', level: 18 },
      { nickname: '拼图爱好者', avatarUrl: '/assets/images/avatars/6.png', level: 10 },
      { nickname: '拼图之神', avatarUrl: '/assets/images/avatars/7.png', level: 25 },
      { nickname: '拼图传说', avatarUrl: '/assets/images/avatars/8.png', level: 22 },
      { nickname: '拼图王者', avatarUrl: '/assets/images/avatars/9.png', level: 30 },
      { nickname: '拼图宗师', avatarUrl: '/assets/images/avatars/10.png', level: 28 }
    ]

    const difficulties = ['easy', 'normal', 'hard', 'master', 'hell']
    const now = Date.now()

    // 生成今日数据
    for (let i = 0; i < 20; i++) {
      const user = mockUsers[Math.floor(Math.random() * mockUsers.length)]
      const difficulty = difficulties[Math.floor(Math.random() * difficulties.length)]
      const score = Math.floor(Math.random() * 50) + 50
      const time = Math.floor(Math.random() * 120) + 30
      const steps = Math.floor(Math.random() * 100) + 20

      this.rankingData.today.push({
        ...user,
        score,
        difficulty,
        time,
        steps,
        timestamp: now - Math.floor(Math.random() * 86400000),
        id: `mock_today_${i}`
      })
    }

    // 生成本周数据
    for (let i = 0; i < 50; i++) {
      const user = mockUsers[Math.floor(Math.random() * mockUsers.length)]
      const difficulty = difficulties[Math.floor(Math.random() * difficulties.length)]
      const score = Math.floor(Math.random() * 60) + 40
      const time = Math.floor(Math.random() * 150) + 20
      const steps = Math.floor(Math.random() * 120) + 15

      this.rankingData.week.push({
        ...user,
        score,
        difficulty,
        time,
        steps,
        timestamp: now - Math.floor(Math.random() * 604800000),
        id: `mock_week_${i}`
      })
    }

    // 生成总榜数据
    for (let i = 0; i < 100; i++) {
      const user = mockUsers[Math.floor(Math.random() * mockUsers.length)]
      const difficulty = difficulties[Math.floor(Math.random() * difficulties.length)]
      const score = Math.floor(Math.random() * 70) + 30
      const time = Math.floor(Math.random() * 180) + 15
      const steps = Math.floor(Math.random() * 150) + 10

      this.rankingData.all.push({
        ...user,
        score,
        difficulty,
        time,
        steps,
        timestamp: now - Math.floor(Math.random() * 2592000000),
        id: `mock_all_${i}`
      })
    }

    // 排序
    this.rankingData.today.sort((a, b) => b.score - a.score)
    this.rankingData.week.sort((a, b) => b.score - a.score)
    this.rankingData.all.sort((a, b) => b.score - a.score)

    this.saveData()
  }

  /**
   * 清空排行榜数据
   */
  clearData() {
    this.rankingData = {
      today: [],
      week: [],
      all: []
    }
    this.saveData()
  }

  /**
   * 获取排行榜统计信息
   * @returns {Object} 统计信息
   */
  getStats() {
    return {
      todayCount: this.rankingData.today.length,
      weekCount: this.rankingData.week.length,
      allCount: this.rankingData.all.length
    }
  }
}

// 创建单例
const rankingService = new RankingService()

module.exports = {
  rankingService,
  RANKING_TYPES
}