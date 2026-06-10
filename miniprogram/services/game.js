/**
 * 游戏核心服务
 * 管理游戏状态、计分、成就、等级等
 */

const storage = require('../utils/storage')
const shuffle = require('../utils/shuffle')
const imageUtil = require('../utils/image')

/**
 * 难度配置
 */
const DIFFICULTY_CONFIG = {
  easy: {
    gridSize: 3,
    factor: 1,
    label: '简单',
    description: '3×3 拼图'
  },
  normal: {
    gridSize: 4,
    factor: 1.5,
    label: '普通',
    description: '4×4 拼图'
  },
  hard: {
    gridSize: 5,
    factor: 2,
    label: '困难',
    description: '5×5 拼图'
  },
  master: {
    gridSize: 6,
    factor: 3,
    label: '大师',
    description: '6×6 拼图'
  },
  hell: {
    gridSize: 8,
    factor: 5,
    label: '地狱',
    description: '8×8 拼图'
  }
}

/**
 * 成就配置
 */
const ACHIEVEMENTS = [
  {
    id: 'first_complete',
    title: '拼图新手',
    description: '完成第一次拼图',
    icon: '🎯',
    reward: 50,
    condition: (userData) => userData.totalCompleted >= 1
  },
  {
    id: 'complete_10',
    title: '拼图爱好者',
    description: '完成10次拼图',
    icon: '⭐',
    reward: 100,
    condition: (userData) => userData.totalCompleted >= 10
  },
  {
    id: 'complete_50',
    title: '拼图达人',
    description: '完成50次拼图',
    icon: '🏆',
    reward: 200,
    condition: (userData) => userData.totalCompleted >= 50
  },
  {
    id: 'complete_100',
    title: '拼图专家',
    description: '完成100次拼图',
    icon: '👑',
    reward: 500,
    condition: (userData) => userData.totalCompleted >= 100
  },
  {
    id: 'complete_200',
    title: '拼图大师',
    description: '完成200次拼图',
    icon: '💎',
    reward: 1000,
    condition: (userData) => userData.totalCompleted >= 200
  },
  {
    id: 'complete_500',
    title: '拼图传说',
    description: '完成500次拼图',
    icon: '🌟',
    reward: 2000,
    condition: (userData) => userData.totalCompleted >= 500
  },
  {
    id: 'complete_1000',
    title: '拼图之神',
    description: '完成1000次拼图',
    icon: '👼',
    reward: 5000,
    condition: (userData) => userData.totalCompleted >= 1000
  },
  {
    id: 'speed_30',
    title: '闪电快手',
    description: '在30秒内完成任意难度',
    icon: '⚡',
    reward: 150,
    condition: (userData, gameData) => gameData && gameData.time <= 30
  },
  {
    id: 'perfect_score',
    title: '完美通关',
    description: '获得90分以上的成绩',
    icon: '💯',
    reward: 200,
    condition: (userData, gameData) => gameData && gameData.score >= 90
  },
  {
    id: 'hell_complete',
    title: '地狱征服者',
    description: '完成地狱模式',
    icon: '😈',
    reward: 1000,
    condition: (userData, gameData) => gameData && gameData.difficulty === 'hell'
  },
  {
    id: 'daily_7',
    title: '周冠军',
    description: '连续完成7天每日挑战',
    icon: '📅',
    reward: 300,
    condition: (userData) => userData.signIn && userData.signIn.count >= 7
  },
  {
    id: 'collector',
    title: '收藏家',
    description: '使用过所有难度模式',
    icon: '🎨',
    reward: 250,
    condition: (userData) => {
      const difficulties = userData.playedDifficulties || []
      return difficulties.length >= 5
    }
  }
]

/**
 * 等级经验值配置
 */
const LEVEL_CONFIG = {
  // 每级所需经验 = level * baseExp
  baseExp: 100,
  // 每次完成获得的基础经验
  baseReward: 50,
  // 难度经验加成
  difficultyBonus: {
    easy: 0,
    normal: 10,
    hard: 20,
    master: 50,
    hell: 100
  },
  // 等级奖励（每10级）
  levelRewards: {
    10: { coins: 100, title: '拼图学徒' },
    20: { coins: 200, title: '拼图能手' },
    30: { coins: 300, title: '拼图高手' },
    40: { coins: 400, title: '拼图精英' },
    50: { coins: 500, title: '拼图专家' },
    60: { coins: 600, title: '拼图大师' },
    70: { coins: 700, title: '拼图宗师' },
    80: { coins: 800, title: '拼图传说' },
    90: { coins: 900, title: '拼图王者' },
    100: { coins: 1000, title: '拼图之神' }
  }
}

/**
 * 游戏服务类
 */
class GameService {
  constructor() {
    this.gameState = null
    this.timer = null
    this.startTime = null
    this.pauseTime = null
    this.history = []
  }

  /**
   * 初始化游戏
   * @param {string} difficulty - 难度级别
   * @param {string} imageSrc - 图片路径
   * @returns {Promise<Object>} 游戏状态
   */
  async initGame(difficulty, imageSrc) {
    const config = DIFFICULTY_CONFIG[difficulty]
    if (!config) {
      throw new Error(`无效的难度级别: ${difficulty}`)
    }

    try {
      // 生成拼图数据
      const puzzleData = await imageUtil.generatePuzzleData(imageSrc, config.gridSize)

      // 打乱拼图块
      const shuffledPieces = shuffle.shuffleArray(puzzleData.pieces)

      // 重新分配当前索引
      shuffledPieces.forEach((piece, index) => {
        piece.currentIndex = index
      })

      // 创建游戏状态
      this.gameState = {
        difficulty,
        gridSize: config.gridSize,
        factor: config.factor,
        pieces: shuffledPieces,
        originalImage: puzzleData.originalImage,
        steps: 0,
        startTime: null,
        endTime: null,
        isComplete: false,
        isPaused: false,
        isPlaying: false,
        score: 0,
        history: []
      }

      return this.gameState
    } catch (err) {
      console.error('初始化游戏失败:', err)
      throw err
    }
  }

  /**
   * 开始游戏
   */
  startGame() {
    if (!this.gameState) {
      throw new Error('游戏未初始化')
    }

    this.gameState.isPlaying = true
    this.gameState.startTime = Date.now()
    this.startTime = Date.now()

    // 启动计时器
    this.startTimer()
  }

  /**
   * 启动计时器
   */
  startTimer() {
    this.timer = setInterval(() => {
      if (this.gameState && this.gameState.isPlaying && !this.gameState.isPaused) {
        const elapsed = (Date.now() - this.startTime) / 1000
        this.gameState.elapsedTime = elapsed
      }
    }, 100)
  }

  /**
   * 暂停游戏
   */
  pauseGame() {
    if (!this.gameState || !this.gameState.isPlaying) {
      return
    }

    this.gameState.isPaused = true
    this.pauseTime = Date.now()

    // 停止计时器
    if (this.timer) {
      clearInterval(this.timer)
      this.timer = null
    }
  }

  /**
   * 继续游戏
   */
  resumeGame() {
    if (!this.gameState || !this.gameState.isPlaying) {
      return
    }

    this.gameState.isPaused = false

    // 调整开始时间
    if (this.pauseTime) {
      const pauseDuration = Date.now() - this.pauseTime
      this.startTime += pauseDuration
    }

    // 重新启动计时器
    this.startTimer()
  }

  /**
   * 交换拼图块
   * @param {number} index1 - 第一个拼图块的索引
   * @param {number} index2 - 第二个拼图块的索引
   * @returns {Object} { success: boolean, isComplete: boolean }
   */
  swapPieces(index1, index2) {
    if (!this.gameState || !this.gameState.isPlaying || this.gameState.isPaused) {
      return { success: false, isComplete: false }
    }

    const pieces = this.gameState.pieces

    // 保存历史状态（用于撤销）
    this.gameState.history.push({
      index1,
      index2,
      piece1: { ...pieces[index1] },
      piece2: { ...pieces[index2] }
    })

    // 交换拼图块
    const temp = pieces[index1]
    pieces[index1] = pieces[index2]
    pieces[index2] = temp

    // 更新当前索引
    pieces[index1].currentIndex = index1
    pieces[index2].currentIndex = index2

    // 增加步数
    this.gameState.steps++

    // 检查是否完成
    const isComplete = this.checkCompletion()
    if (isComplete) {
      this.completeGame()
    }

    return { success: true, isComplete }
  }

  /**
   * 撤销上一步操作
   * @returns {boolean} 是否成功
   */
  undoLastMove() {
    if (!this.gameState || this.gameState.history.length === 0) {
      return false
    }

    const lastMove = this.gameState.history.pop()
    const pieces = this.gameState.pieces

    // 恢复之前的状态
    pieces[lastMove.index1] = lastMove.piece1
    pieces[lastMove.index2] = lastMove.piece2

    // 更新当前索引
    pieces[lastMove.index1].currentIndex = lastMove.index1
    pieces[lastMove.index2].currentIndex = lastMove.index2

    // 减少步数
    this.gameState.steps--

    return true
  }

  /**
   * 检查拼图是否完成
   * @returns {boolean} 是否完成
   */
  checkCompletion() {
    if (!this.gameState) {
      return false
    }

    const pieces = this.gameState.pieces
    for (let i = 0; i < pieces.length; i++) {
      if (pieces[i].currentIndex !== pieces[i].correctIndex) {
        return false
      }
    }
    return true
  }

  /**
   * 完成游戏
   */
  completeGame() {
    if (!this.gameState) {
      return
    }

    this.gameState.isPlaying = false
    this.gameState.isComplete = true
    this.gameState.endTime = Date.now()

    // 停止计时器
    if (this.timer) {
      clearInterval(this.timer)
      this.timer = null
    }

    // 计算分数
    this.gameState.score = this.calculateScore()

    // 保存游戏记录
    this.saveGameRecord()
  }

  /**
   * 计算分数
   * @returns {number} 分数
   */
  calculateScore() {
    if (!this.gameState) {
      return 0
    }

    const { factor, steps, startTime, endTime } = this.gameState
    const time = (endTime - startTime) / 1000 // 秒

    // 分数公式：difficultyFactor * 10000 / (time + steps)
    const score = Math.round(factor * 10000 / (time + steps))

    // 根据完成度调整分数
    const completionBonus = this.getCompletionBonus()

    return Math.min(100, Math.max(0, score + completionBonus))
  }

  /**
   * 获取完成度奖励
   * @returns {number} 奖励分数
   */
  getCompletionBonus() {
    // 如果步数很少，给予额外奖励
    const { steps, gridSize } = this.gameState
    const optimalMoves = gridSize * gridSize // 理想步数

    if (steps <= optimalMoves) {
      return 10
    } else if (steps <= optimalMoves * 2) {
      return 5
    }
    return 0
  }

  /**
   * 保存游戏记录
   */
  saveGameRecord() {
    if (!this.gameState || !this.gameState.isComplete) {
      return
    }

    const { difficulty, steps, startTime, endTime, score, originalImage } = this.gameState
    const time = (endTime - startTime) / 1000

    const record = {
      difficulty,
      gridSize: this.gameState.gridSize,
      steps,
      time,
      score,
      image: originalImage,
      timestamp: Date.now()
    }

    // 保存到历史记录
    storage.userData.addHistory(record)

    // 更新最高分
    storage.userData.updateHighScore(score)

    // 增加完成次数
    const totalCompleted = storage.userData.incrementCompleted()

    // 计算经验值
    const exp = this.calculateExp()
    const expResult = storage.userData.addExp(exp)

    // 计算金币奖励
    const coins = this.calculateCoins()
    storage.userData.addCoins(coins)

    // 检查成就
    this.checkAchievements(totalCompleted, record)

    // 记录玩过的难度
    this.recordDifficulty(difficulty)

    return {
      score,
      time,
      steps,
      exp,
      coins,
      levelUp: expResult.levelUp,
      newLevel: expResult.newLevel
    }
  }

  /**
   * 计算经验值
   * @returns {number} 经验值
   */
  calculateExp() {
    const { difficulty, score } = this.gameState
    const config = DIFFICULTY_CONFIG[difficulty]

    // 基础经验 + 难度奖励 + 分数加成
    const baseExp = LEVEL_CONFIG.baseReward
    const difficultyBonus = LEVEL_CONFIG.difficultyBonus[difficulty] || 0
    const scoreBonus = Math.floor(score / 10) * 5

    return baseExp + difficultyBonus + scoreBonus
  }

  /**
   * 计算金币奖励
   * @returns {number} 金币数量
   */
  calculateCoins() {
    const { difficulty, score } = this.gameState
    const config = DIFFICULTY_CONFIG[difficulty]

    // 基础金币 + 难度奖励 + 分数加成
    const baseCoins = 10
    const difficultyBonus = Math.floor(config.factor * 5)
    const scoreBonus = Math.floor(score / 20) * 5

    return baseCoins + difficultyBonus + scoreBonus
  }

  /**
   * 检查成就
   * @param {number} totalCompleted - 总完成次数
   * @param {Object} gameData - 游戏数据
   */
  checkAchievements(totalCompleted, gameData) {
    const userData = storage.userData.get()
    const newAchievements = []

    ACHIEVEMENTS.forEach(achievement => {
      if (achievement.condition(userData, gameData)) {
        const isNew = storage.userData.unlockAchievement(achievement.id)
        if (isNew) {
          newAchievements.push(achievement)
          // 成就奖励金币
          storage.userData.addCoins(achievement.reward)
        }
      }
    })

    return newAchievements
  }

  /**
   * 记录玩过的难度
   * @param {string} difficulty - 难度级别
   */
  recordDifficulty(difficulty) {
    const userData = storage.userData.get()
    const playedDifficulties = userData.playedDifficulties || []

    if (!playedDifficulties.includes(difficulty)) {
      playedDifficulties.push(difficulty)
      storage.userData.update({ playedDifficulties })
    }
  }

  /**
   * 获取提示（高亮正确位置）
   * @returns {Array<number>} 需要高亮的拼图块索引
   */
  getHint() {
    if (!this.gameState || !this.gameState.isPlaying) {
      return []
    }

    const pieces = this.gameState.pieces
    const incorrectPieces = []

    // 找出位置不正确的拼图块
    for (let i = 0; i < pieces.length; i++) {
      if (pieces[i].currentIndex !== pieces[i].correctIndex) {
        incorrectPieces.push(i)
      }
    }

    // 随机选择一个不正确的拼图块
    if (incorrectPieces.length > 0) {
      const randomIndex = Math.floor(Math.random() * incorrectPieces.length)
      return [incorrectPieces[randomIndex]]
    }

    return []
  }

  /**
   * 自动完成拼图（观看广告后）
   */
  autoComplete() {
    if (!this.gameState) {
      return false
    }

    const pieces = this.gameState.pieces

    // 按正确顺序排列
    pieces.sort((a, b) => a.correctIndex - b.correctIndex)

    // 更新当前索引
    pieces.forEach((piece, index) => {
      piece.currentIndex = index
    })

    // 完成游戏
    this.completeGame()

    return true
  }

  /**
   * 获取游戏状态
   * @returns {Object} 游戏状态
   */
  getGameState() {
    return this.gameState ? { ...this.gameState } : null
  }

  /**
   * 获取当前时间
   * @returns {number} 已用时间（秒）
   */
  getElapsedTime() {
    if (!this.gameState || !this.gameState.isPlaying) {
      return 0
    }

    if (this.gameState.isPaused) {
      return (this.pauseTime - this.startTime) / 1000
    }

    return (Date.now() - this.startTime) / 1000
  }

  /**
   * 重置游戏
   */
  resetGame() {
    if (this.timer) {
      clearInterval(this.timer)
      this.timer = null
    }

    this.gameState = null
    this.startTime = null
    this.pauseTime = null
    this.history = []
  }

  /**
   * 获取成就列表
   * @returns {Array<Object>} 成就列表
   */
  getAchievements() {
    const userData = storage.userData.get()
    const unlockedAchievements = userData.achievements || []

    return ACHIEVEMENTS.map(achievement => ({
      ...achievement,
      unlocked: unlockedAchievements.includes(achievement.id)
    }))
  }

  /**
   * 获取等级信息
   * @returns {Object} 等级信息
   */
  getLevelInfo() {
    const userData = storage.userData.get()
    const { level, exp } = userData
    const expNeeded = level * LEVEL_CONFIG.baseExp
    const progress = Math.min(100, Math.round((exp / expNeeded) * 100))

    // 获取当前称号
    let title = '拼图新手'
    const levelThresholds = Object.keys(LEVEL_CONFIG.levelRewards).map(Number).sort((a, b) => b - a)
    for (const threshold of levelThresholds) {
      if (level >= threshold) {
        title = LEVEL_CONFIG.levelRewards[threshold].title
        break
      }
    }

    return {
      level,
      exp,
      expNeeded,
      progress,
      title
    }
  }

  /**
   * 获取每日挑战
   * @returns {Object} 每日挑战数据
   */
  getDailyChallenge() {
    const today = new Date()
    const dateStr = `${today.getFullYear()}-${today.getMonth() + 1}-${today.getDate()}`

    // 使用日期作为种子生成随机数
    const seed = this.hashCode(dateStr)
    const random = this.seededRandom(seed)

    // 生成每日难度
    const difficulties = Object.keys(DIFFICULTY_CONFIG)
    const difficultyIndex = Math.floor(random() * difficulties.length)
    const difficulty = difficulties[difficultyIndex]

    // 生成每日图片索引
    const imageCategories = ['landscape', 'animal', 'anime', 'architecture', 'food', 'car', 'people']
    const categoryIndex = Math.floor(random() * imageCategories.length)
    const category = imageCategories[categoryIndex]

    // 检查是否已完成今日挑战
    const userData = storage.userData.get()
    const dailyChallenge = userData.dailyChallenge || {}
    const isCompleted = dailyChallenge.date === dateStr && dailyChallenge.completed

    return {
      date: dateStr,
      difficulty,
      category,
      isCompleted,
      reward: {
        coins: 50,
        exp: 100
      }
    }
  }

  /**
   * 完成每日挑战
   * @param {Object} gameData - 游戏数据
   * @returns {Object} 奖励信息
   */
  completeDailyChallenge(gameData) {
    const today = new Date()
    const dateStr = `${today.getFullYear()}-${today.getMonth() + 1}-${today.getDate()}`

    // 保存每日挑战完成状态
    storage.userData.update({
      dailyChallenge: {
        date: dateStr,
        completed: true,
        score: gameData.score,
        time: gameData.time
      }
    })

    // 发放奖励
    const reward = {
      coins: 50,
      exp: 100
    }

    storage.userData.addCoins(reward.coins)
    storage.userData.addExp(reward.exp)

    return reward
  }

  /**
   * 哈希函数
   * @param {string} str - 字符串
   * @returns {number} 哈希值
   */
  hashCode(str) {
    let hash = 0
    for (let i = 0; i < str.length; i++) {
      const char = str.charCodeAt(i)
      hash = ((hash << 5) - hash) + char
      hash = hash & hash // 转换为32位整数
    }
    return Math.abs(hash)
  }

  /**
   * 种子随机数生成器
   * @param {number} seed - 种子
   * @returns {Function} 随机数生成函数
   */
  seededRandom(seed) {
    let s = seed
    return function() {
      s = (s * 9301 + 49297) % 233280
      return s / 233280
    }
  }
}

// 创建单例
const gameService = new GameService()

module.exports = {
  gameService,
  DIFFICULTY_CONFIG,
  ACHIEVEMENTS,
  LEVEL_CONFIG
}