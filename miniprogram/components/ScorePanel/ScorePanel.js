/**
 * ScorePanel 分数面板组件
 * 负责显示分数、计时器、步数等信息
 */

Component({
  /**
   * 组件的属性列表
   */
  properties: {
    // 分数
    score: {
      type: Number,
      value: 0
    },
    // 已用时间（秒）
    time: {
      type: Number,
      value: 0
    },
    // 步数
    steps: {
      type: Number,
      value: 0
    },
    // 难度级别
    difficulty: {
      type: String,
      value: 'normal'
    },
    // 是否显示详细信息
    showDetail: {
      type: Boolean,
      value: true
    },
    // 是否紧凑模式
    compact: {
      type: Boolean,
      value: false
    }
  },

  /**
   * 组件的初始数据
   */
  data: {
    // 格式化后的时间
    formattedTime: '00:00',
    // 难度标签
    difficultyLabel: '普通',
    // 难度颜色
    difficultyColor: '#4F8CFF',
    // 计时器
    timer: null,
    // 开始时间
    startTime: null,
    // 已用时间（毫秒）
    elapsedTime: 0
  },

  /**
   * 组件的方法列表
   */
  methods: {
    /**
     * 初始化组件
     */
    init() {
      this.updateDifficultyLabel()
    },

    /**
     * 更新难度标签
     */
    updateDifficultyLabel() {
      const difficultyMap = {
        easy: { label: '简单', color: '#34C759' },
        normal: { label: '普通', color: '#4F8CFF' },
        hard: { label: '困难', color: '#FF9500' },
        master: { label: '大师', color: '#FF3B30' },
        hell: { label: '地狱', color: '#5856D6' }
      }

      const difficultyInfo = difficultyMap[this.data.difficulty] || difficultyMap.normal
      this.setData({
        difficultyLabel: difficultyInfo.label,
        difficultyColor: difficultyInfo.color
      })
    },

    /**
     * 格式化时间
     */
    formatTime(seconds) {
      const mins = Math.floor(seconds / 60)
      const secs = Math.floor(seconds % 60)
      return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
    },

    /**
     * 开始计时
     */
    startTimer() {
      this.setData({
        startTime: Date.now(),
        elapsedTime: 0
      })

      const timer = setInterval(() => {
        const elapsed = (Date.now() - this.data.startTime) / 1000
        this.setData({
          elapsedTime: elapsed,
          formattedTime: this.formatTime(elapsed)
        })
      }, 1000)

      this.setData({ timer })
    },

    /**
     * 暂停计时
     */
    pauseTimer() {
      if (this.data.timer) {
        clearInterval(this.data.timer)
        this.setData({ timer: null })
      }
    },

    /**
     * 继续计时
     */
    resumeTimer() {
      if (!this.data.timer && this.data.startTime) {
        const timer = setInterval(() => {
          const elapsed = this.data.elapsedTime + (Date.now() - this.data.startTime) / 1000
          this.setData({
            elapsedTime: elapsed,
            formattedTime: this.formatTime(elapsed)
          })
        }, 1000)

        this.setData({ timer })
      }
    },

    /**
     * 重置计时器
     */
    resetTimer() {
      this.pauseTimer()
      this.setData({
        startTime: null,
        elapsedTime: 0,
        formattedTime: '00:00'
      })
    },

    /**
     * 获取已用时间
     */
    getElapsedTime() {
      return this.data.elapsedTime
    },

    /**
     * 更新分数
     */
    updateScore(score) {
      this.setData({ score })
    },

    /**
     * 更新步数
     */
    updateSteps(steps) {
      this.setData({ steps })
    }
  },

  /**
   * 组件生命周期
   */
  lifetimes: {
    attached() {
      this.init()
    },
    detached() {
      this.pauseTimer()
    }
  },

  /**
   * 属性监听器
   */
  observers: {
    'difficulty': function() {
      this.updateDifficultyLabel()
    },
    'time': function(time) {
      this.setData({
        formattedTime: this.formatTime(time)
      })
    }
  }
})