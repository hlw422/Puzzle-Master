/**
 * GameToolbar 游戏工具栏组件
 * 负责显示撤销、提示、暂停等按钮
 */

Component({
  /**
   * 组件的属性列表
   */
  properties: {
    // 是否游戏暂停
    isPaused: {
      type: Boolean,
      value: false
    },
    // 是否游戏完成
    isComplete: {
      type: Boolean,
      value: false
    },
    // 是否可以撤销
    canUndo: {
      type: Boolean,
      value: false
    },
    // 剩余提示次数
    hintCount: {
      type: Number,
      value: 3
    },
    // 是否启用震动
    vibrationEnabled: {
      type: Boolean,
      value: true
    },
    // 是否启用声音
    soundEnabled: {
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
  data: {},

  /**
   * 组件的方法列表
   */
  methods: {
    /**
     * 处理撤销
     */
    onUndo() {
      if (!this.data.canUndo || this.data.isComplete) {
        return
      }
      this.vibrate('light')
      this.triggerEvent('undo')
    },

    /**
     * 处理提示
     */
    onHint() {
      if (this.data.hintCount <= 0 || this.data.isComplete) {
        return
      }
      this.vibrate('light')
      this.triggerEvent('hint')
    },

    /**
     * 处理暂停/继续
     */
    onPause() {
      if (this.data.isComplete) {
        return
      }
      this.vibrate('light')
      this.triggerEvent('pause')
    },

    /**
     * 处理重置
     */
    onReset() {
      this.vibrate('medium')
      this.triggerEvent('reset')
    },

    /**
     * 处理设置
     */
    onSettings() {
      this.triggerEvent('settings')
    },

    /**
     * 震动反馈
     */
    vibrate(type) {
      if (!this.data.vibrationEnabled) {
        return
      }

      if (type === 'light') {
        wx.vibrateShort({
          type: 'light'
        })
      } else if (type === 'medium') {
        wx.vibrateShort({
          type: 'medium'
        })
      }
    },

    /**
     * 播放声音
     */
    playSound(type) {
      if (!this.data.soundEnabled) {
        return
      }

      // 声音播放逻辑
      // 实际项目中需要音频文件
    }
  }
})