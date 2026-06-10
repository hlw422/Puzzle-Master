/**
 * 游戏页
 */

const app = getApp()
const storage = require('../../utils/storage')
const gameService = require('../../services/game')
const imageUtil = require('../../utils/image')

Page({
  /**
   * 页面的初始数据
   */
  data: {
    // 游戏状态
    gameState: null,
    // 当前步骤: selectImage, selectDifficulty, playing, completed
    currentStep: 'selectImage',
    // 选中的图片
    selectedImage: null,
    // 选中的难度
    selectedDifficulty: 'normal',
    // 难度配置
    difficultyConfig: gameService.DIFFICULTY_CONFIG,
    // 系统图片分类
    imageCategories: [
      { id: 'landscape', name: '风景', icon: '🏞' },
      { id: 'animal', name: '动物', icon: '🐱' },
      { id: 'anime', name: '动漫', icon: '🎌' },
      { id: 'architecture', name: '建筑', icon: '🏛' },
      { id: 'food', name: '美食', icon: '🍔' },
      { id: 'car', name: '汽车', icon: '🚗' },
      { id: 'people', name: '人物', icon: '👤' }
    ],
    // 选中的图片分类
    selectedCategory: 'landscape',
    // 系统图片列表
    systemImages: [],
    // 棋盘尺寸(rpx)，基于屏幕宽度 750rpx 的约 87%
    boardSize: 650,
    // 游戏数据
    gameData: {
      score: 0,
      time: 0,
      steps: 0
    },
    // 计时器
    timer: null,
    // 开始时间
    startTime: null,
    // 已用时间
    elapsedTime: 0,
    // 格式化时间
    formattedTime: '00:00',
    // 提示索引
    hintIndices: [],
    // 是否显示胜利动画
    showVictoryAnimation: false,
    // 胜利数据
    victoryData: null,
    // 加载状态
    loading: false,
    // 加载文本
    loadingText: '加载中...',
    // 是否每日挑战模式
    isDailyChallenge: false,
    // 每日挑战数据
    dailyChallengeData: null
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    // 检查是否是每日挑战模式
    if (options.mode === 'daily') {
      this.setData({
        isDailyChallenge: true,
        selectedDifficulty: options.difficulty || 'normal',
        selectedCategory: options.category || 'landscape'
      })
      this.loadSystemImages(options.category || 'landscape')
    }
  },

  /**
   * 生命周期函数--监听页面卸载
   */
  onUnload() {
    this.stopTimer()
    gameService.gameService.resetGame()
  },

  /**
   * 选择图片分类
   */
  onSelectCategory(e) {
    const { id } = e.currentTarget.dataset
    this.setData({ selectedCategory: id })
    this.loadSystemImages(id)
  },

  /**
   * 加载系统图片
   */
  async loadSystemImages(category) {
    try {
      const images = await imageUtil.getSystemImages(category)
      this.setData({ systemImages: images })
    } catch (err) {
      console.error('加载系统图片失败:', err)
      wx.showToast({
        title: '加载图片失败',
        icon: 'none'
      })
    }
  },

  /**
   * 选择系统图片
   */
  onSelectSystemImage(e) {
    const { url } = e.currentTarget.dataset
    this.setData({
      selectedImage: url,
      currentStep: 'selectDifficulty'
    })
  },

  /**
   * 选择本地图片
   */
  async onSelectLocalImage() {
    try {
      const tempFiles = await imageUtil.chooseImage({
        count: 1,
        sizeType: ['compressed'],
        sourceType: ['album', 'camera']
      })

      if (tempFiles.length > 0) {
        this.setData({
          selectedImage: tempFiles[0],
          currentStep: 'selectDifficulty'
        })
      }
    } catch (err) {
      console.error('选择图片失败:', err)
      wx.showToast({
        title: '选择图片失败',
        icon: 'none'
      })
    }
  },

  /**
   * 选择难度
   */
  onSelectDifficulty(e) {
    const { difficulty } = e.currentTarget.dataset
    this.setData({ selectedDifficulty: difficulty })
  },

  /**
   * 开始游戏
   */
  async onStartGame() {
    const { selectedImage, selectedDifficulty } = this.data

    if (!selectedImage) {
      wx.showToast({
        title: '请先选择图片',
        icon: 'none'
      })
      return
    }

    this.setData({
      loading: true,
      loadingText: '正在生成拼图...'
    })

    try {
      // 初始化游戏
      const gameState = await gameService.gameService.initGame(selectedDifficulty, selectedImage)

      this.setData({
        gameState,
        currentStep: 'playing',
        loading: false
      })

      // 开始计时
      this.startTimer()

      // 开始游戏
      gameService.gameService.startGame()
    } catch (err) {
      console.error('初始化游戏失败:', err)
      this.setData({ loading: false })
      wx.showToast({
        title: '初始化游戏失败',
        icon: 'none'
      })
    }
  },

  /**
   * 开始计时
   */
  startTimer() {
    this.setData({ startTime: Date.now() })

    const timer = setInterval(() => {
      const elapsed = (Date.now() - this.data.startTime) / 1000
      const mins = Math.floor(elapsed / 60)
      const secs = Math.floor(elapsed % 60)
      const formattedTime = `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`

      this.setData({
        elapsedTime: elapsed,
        formattedTime
      })
    }, 1000)

    this.setData({ timer })
  },

  /**
   * 停止计时
   */
  stopTimer() {
    if (this.data.timer) {
      clearInterval(this.data.timer)
      this.setData({ timer: null })
    }
  },

  /**
   * 处理拼图块交换
   */
  onSwapPieces(e) {
    const { index1, index2 } = e.detail

    const result = gameService.gameService.swapPieces(index1, index2)

    if (result.success) {
      // 更新游戏状态
      this.setData({
        gameState: gameService.gameService.getGameState(),
        'gameData.steps': this.data.gameData.steps + 1
      })

      // 检查是否完成
      if (result.isComplete) {
        this.onGameComplete()
      }
    }
  },

  /**
   * 处理撤销
   */
  onUndo() {
    const success = gameService.gameService.undoLastMove()
    if (success) {
      this.setData({
        gameState: gameService.gameService.getGameState(),
        'gameData.steps': Math.max(0, this.data.gameData.steps - 1)
      })
    }
  },

  /**
   * 处理提示
   */
  onHint() {
    const hintIndices = gameService.gameService.getHint()
    this.setData({ hintIndices })

    // 3秒后清除提示
    setTimeout(() => {
      this.setData({ hintIndices: [] })
    }, 3000)
  },

  /**
   * 处理暂停
   */
  onPause() {
    const gameState = gameService.gameService.getGameState()
    if (gameState.isPaused) {
      gameService.gameService.resumeGame()
      this.startTimer()
    } else {
      gameService.gameService.pauseGame()
      this.stopTimer()
    }

    this.setData({
      gameState: gameService.gameService.getGameState()
    })
  },

  /**
   * 处理重置
   */
  onReset() {
    wx.showModal({
      title: '确认重置',
      content: '确定要重新开始吗？当前进度将丢失。',
      success: (res) => {
        if (res.confirm) {
          this.stopTimer()
          gameService.gameService.resetGame()

          this.setData({
            gameState: null,
            currentStep: 'selectImage',
            selectedImage: null,
            gameData: { score: 0, time: 0, steps: 0 },
            elapsedTime: 0,
            formattedTime: '00:00',
            hintIndices: []
          })
        }
      }
    })
  },

  /**
   * 游戏完成
   */
  onGameComplete() {
    this.stopTimer()

    const { elapsedTime, gameData } = this.data
    const gameState = gameService.gameService.getGameState()

    // 计算分数
    const score = gameState.score
    const time = elapsedTime
    const steps = gameData.steps

    // 保存游戏记录
    const result = gameService.gameService.saveGameRecord()

    // 检查每日挑战
    let dailyReward = null
    if (this.data.isDailyChallenge) {
      dailyReward = gameService.gameService.completeDailyChallenge({
        score,
        time,
        steps
      })
    }

    this.setData({
      currentStep: 'completed',
      'gameData.score': score,
      'gameData.time': time,
      'gameData.steps': steps,
      showVictoryAnimation: true,
      victoryData: {
        score,
        time,
        steps,
        exp: result.exp,
        coins: result.coins,
        levelUp: result.levelUp,
        newLevel: result.newLevel,
        dailyReward
      }
    })
  },

  /**
   * 关闭胜利动画
   */
  onCloseVictoryAnimation() {
    this.setData({ showVictoryAnimation: false })
  },

  /**
   * 再来一局
   */
  onPlayAgain() {
    this.stopTimer()
    gameService.gameService.resetGame()

    this.setData({
      gameState: null,
      currentStep: 'selectImage',
      selectedImage: null,
      gameData: { score: 0, time: 0, steps: 0 },
      elapsedTime: 0,
      formattedTime: '00:00',
      hintIndices: [],
      showVictoryAnimation: false,
      victoryData: null
    })
  },

  /**
   * 返回首页
   */
  onBackHome() {
    wx.navigateBack()
  },

  /**
   * 分享成绩
   */
  onShareResult() {
    // 生成分享海报
    const { victoryData, selectedImage } = this.data
    const userInfo = app.globalData.userInfo || {}

    imageUtil.generateSharePoster({
      avatarUrl: userInfo.avatarUrl,
      nickname: userInfo.nickName || '拼图玩家',
      score: victoryData.score,
      time: victoryData.time,
      steps: victoryData.steps,
      puzzleImage: selectedImage
    }).then(posterPath => {
      wx.showShareImageMenu({
        path: posterPath,
        success: () => {
          wx.showToast({
            title: '分享成功',
            icon: 'success'
          })
        },
        fail: () => {
          wx.showToast({
            title: '分享失败',
            icon: 'none'
          })
        }
      })
    }).catch(err => {
      console.error('生成海报失败:', err)
      wx.showToast({
        title: '生成海报失败',
        icon: 'none'
      })
    })
  },

  /**
   * 观看广告自动完成
   */
  onWatchAd() {
    // 这里应该调用激励视频广告
    // 暂时直接完成
    wx.showModal({
      title: '观看广告',
      content: '观看广告后可以一键完成拼图，是否继续？',
      success: (res) => {
        if (res.confirm) {
          gameService.gameService.autoComplete()
          this.onGameComplete()
        }
      }
    })
  },

  /**
   * 分享小程序
   */
  onShareAppMessage() {
    return {
      title: '🧩 拼图大师 - 一起来挑战吧！',
      path: '/pages/home/home',
      imageUrl: '/assets/images/share.png'
    }
  }
})