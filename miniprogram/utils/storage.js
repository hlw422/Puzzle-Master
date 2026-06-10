/**
 * 本地存储工具模块
 * 提供Promise封装的存储操作
 */

/**
 * 同步获取存储数据
 * @param {string} key - 存储键名
 * @param {*} defaultValue - 默认值
 * @returns {*} 存储的数据
 */
const getSync = (key, defaultValue = null) => {
  try {
    const value = wx.getStorageSync(key)
    return value !== '' && value !== undefined ? value : defaultValue
  } catch (e) {
    console.error(`获取存储失败 [${key}]:`, e)
    return defaultValue
  }
}

/**
 * 同步设置存储数据
 * @param {string} key - 存储键名
 * @param {*} value - 要存储的数据
 * @returns {boolean} 是否成功
 */
const setSync = (key, value) => {
  try {
    wx.setStorageSync(key, value)
    return true
  } catch (e) {
    console.error(`设置存储失败 [${key}]:`, e)
    return false
  }
}

/**
 * 异步获取存储数据
 * @param {string} key - 存储键名
 * @param {*} defaultValue - 默认值
 * @returns {Promise<*>} 存储的数据
 */
const get = (key, defaultValue = null) => {
  return new Promise((resolve) => {
    wx.getStorage({
      key,
      success: (res) => {
        resolve(res.data !== '' && res.data !== undefined ? res.data : defaultValue)
      },
      fail: () => {
        resolve(defaultValue)
      }
    })
  })
}

/**
 * 异步设置存储数据
 * @param {string} key - 存储键名
 * @param {*} value - 要存储的数据
 * @returns {Promise<boolean>} 是否成功
 */
const set = (key, value) => {
  return new Promise((resolve) => {
    wx.setStorage({
      key,
      data: value,
      success: () => {
        resolve(true)
      },
      fail: () => {
        resolve(false)
      }
    })
  })
}

/**
 * 同步删除存储数据
 * @param {string} key - 存储键名
 * @returns {boolean} 是否成功
 */
const removeSync = (key) => {
  try {
    wx.removeStorageSync(key)
    return true
  } catch (e) {
    console.error(`删除存储失败 [${key}]:`, e)
    return false
  }
}

/**
 * 异步删除存储数据
 * @param {string} key - 存储键名
 * @returns {Promise<boolean>} 是否成功
 */
const remove = (key) => {
  return new Promise((resolve) => {
    wx.removeStorage({
      key,
      success: () => {
        resolve(true)
      },
      fail: () => {
        resolve(false)
      }
    })
  })
}

/**
 * 同步清空所有存储
 * @returns {boolean} 是否成功
 */
const clearSync = () => {
  try {
    wx.clearStorageSync()
    return true
  } catch (e) {
    console.error('清空存储失败:', e)
    return false
  }
}

/**
 * 异步清空所有存储
 * @returns {Promise<boolean>} 是否成功
 */
const clear = () => {
  return new Promise((resolve) => {
    wx.clearStorage({
      success: () => {
        resolve(true)
      },
      fail: () => {
        resolve(false)
      }
    })
  })
}

/**
 * 获取存储信息
 * @returns {Promise<Object>} 存储信息
 */
const getInfo = () => {
  return new Promise((resolve) => {
    wx.getStorageInfo({
      success: (res) => {
        resolve({
          keys: res.keys,
          currentSize: res.currentSize,
          limitSize: res.limitSize
        })
      },
      fail: () => {
        resolve({
          keys: [],
          currentSize: 0,
          limitSize: 0
        })
      }
    })
  })
}

/**
 * 用户数据操作
 */
const userData = {
  /**
   * 获取用户数据
   * @returns {Object} 用户数据
   */
  get() {
    return getSync('userData', {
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
    })
  },

  /**
   * 保存用户数据
   * @param {Object} data - 用户数据
   * @returns {boolean} 是否成功
   */
  set(data) {
    const currentData = this.get()
    const newData = { ...currentData, ...data }
    return setSync('userData', newData)
  },

  /**
   * 更新用户数据的部分字段
   * @param {Object} updates - 要更新的字段
   * @returns {boolean} 是否成功
   */
  update(updates) {
    const currentData = this.get()
    const newData = { ...currentData, ...updates }
    return setSync('userData', newData)
  },

  /**
   * 增加经验值
   * @param {number} amount - 经验值
   * @returns {Object} { levelUp: boolean, newLevel: number }
   */
  addExp(amount) {
    const data = this.get()
    let { level, exp } = data
    exp += amount
    let levelUp = false
    let expNeeded = level * 100

    while (exp >= expNeeded) {
      exp -= expNeeded
      level++
      expNeeded = level * 100
      levelUp = true
    }

    this.update({ level, exp })
    return { levelUp, newLevel: level }
  },

  /**
   * 增加金币
   * @param {number} amount - 金币数量
   * @returns {boolean} 是否成功
   */
  addCoins(amount) {
    const data = this.get()
    const coins = (data.coins || 0) + amount
    return this.update({ coins })
  },

  /**
   * 消费金币
   * @param {number} amount - 金币数量
   * @returns {boolean} 是否成功
   */
  spendCoins(amount) {
    const data = this.get()
    if ((data.coins || 0) < amount) {
      return false
    }
    const coins = data.coins - amount
    return this.update({ coins })
  },

  /**
   * 添加游戏历史记录
   * @param {Object} record - 游戏记录
   * @returns {boolean} 是否成功
   */
  addHistory(record) {
    const data = this.get()
    const history = data.history || []
    history.unshift({
      ...record,
      timestamp: Date.now()
    })
    // 只保留最近100条记录
    if (history.length > 100) {
      history.splice(100)
    }
    return this.update({ history })
  },

  /**
   * 更新最高分
   * @param {number} score - 分数
   * @returns {boolean} 是否是新纪录
   */
  updateHighScore(score) {
    const data = this.get()
    if (score > (data.highScore || 0)) {
      this.update({ highScore: score })
      return true
    }
    return false
  },

  /**
   * 增加完成次数
   * @returns {number} 新的完成次数
   */
  incrementCompleted() {
    const data = this.get()
    const totalCompleted = (data.totalCompleted || 0) + 1
    this.update({ totalCompleted })
    return totalCompleted
  },

  /**
   * 解锁成就
   * @param {string} achievementId - 成就ID
   * @returns {boolean} 是否是新解锁
   */
  unlockAchievement(achievementId) {
    const data = this.get()
    const achievements = data.achievements || []
    if (!achievements.includes(achievementId)) {
      achievements.push(achievementId)
      this.update({ achievements })
      return true
    }
    return false
  },

  /**
   * 签到
   * @returns {Object} { success: boolean, consecutiveDays: number, reward: number }
   */
  signIn() {
    const data = this.get()
    const today = new Date().toDateString()
    const signIn = data.signIn || { count: 0, lastDate: null }

    if (signIn.lastDate === today) {
      return { success: false, consecutiveDays: signIn.count, reward: 0 }
    }

    const yesterday = new Date()
    yesterday.setDate(yesterday.getDate() - 1)
    const isConsecutive = signIn.lastDate === yesterday.toDateString()

    const consecutiveDays = isConsecutive ? signIn.count + 1 : 1
    const reward = Math.min(consecutiveDays * 10, 100) // 最多100金币

    this.update({
      signIn: {
        count: consecutiveDays,
        lastDate: today
      }
    })
    this.addCoins(reward)

    return { success: true, consecutiveDays, reward }
  }
}

/**
 * 游戏设置操作
 */
const gameSettings = {
  /**
   * 获取游戏设置
   * @returns {Object} 游戏设置
   */
  get() {
    const data = userData.get()
    return data.settings || {
      sound: true,
      vibration: true,
      difficulty: 'normal'
    }
  },

  /**
   * 更新游戏设置
   * @param {Object} settings - 要更新的设置
   * @returns {boolean} 是否成功
   */
  update(settings) {
    const currentSettings = this.get()
    const newSettings = { ...currentSettings, ...settings }
    return userData.update({ settings: newSettings })
  }
}

module.exports = {
  getSync,
  setSync,
  get,
  set,
  removeSync,
  remove,
  clearSync,
  clear,
  getInfo,
  userData,
  gameSettings
}