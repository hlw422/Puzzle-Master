/**
 * PuzzlePiece 拼图块组件
 * 负责渲染单个拼图块
 */

Component({
  /**
   * 组件的属性列表
   */
  properties: {
    // 拼图块数据
    piece: {
      type: Object,
      value: {}
    },
    // 拼图块尺寸
    size: {
      type: Number,
      value: 100
    },
    // 是否选中
    selected: {
      type: Boolean,
      value: false
    },
    // 是否拖拽中
    dragging: {
      type: Boolean,
      value: false
    },
    // 是否正确
    correct: {
      type: Boolean,
      value: false
    },
    // 是否提示
    hinted: {
      type: Boolean,
      value: false
    },
    // 拖拽偏移
    dragOffset: {
      type: Object,
      value: { x: 0, y: 0 }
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
     * 处理点击事件
     */
    onTap() {
      this.triggerEvent('tap', {
        index: this.properties.piece.currentIndex
      })
    },

    /**
     * 处理触摸开始
     */
    onTouchStart(e) {
      this.triggerEvent('dragstart', {
        index: this.properties.piece.currentIndex,
        touch: e.touches[0]
      })
    },

    /**
     * 处理触摸移动
     */
    onTouchMove(e) {
      this.triggerEvent('dragmove', {
        index: this.properties.piece.currentIndex,
        touch: e.touches[0]
      })
    },

    /**
     * 处理触摸结束
     */
    onTouchEnd() {
      this.triggerEvent('dragend', {
        index: this.properties.piece.currentIndex
      })
    },

    /**
     * 获取拼图块样式
     */
    getPieceStyle() {
      const { size, selected, dragging, correct, hinted, dragOffset } = this.data
      let style = `
        width: ${size}px;
        height: ${size}px;
      `

      if (dragging) {
        style += `
          transform: translate(${dragOffset.x}px, ${dragOffset.y}px) scale(1.05);
          z-index: 10;
          box-shadow: 0 8rpx 24rpx rgba(0,0,0,0.3);
        `
      } else if (selected) {
        style += `
          border: 4rpx solid #4F8CFF;
          box-shadow: 0 4rpx 12rpx rgba(79,140,255,0.3);
          z-index: 5;
        `
      } else if (hinted) {
        style += `
          border: 4rpx solid #34C759;
          box-shadow: 0 4rpx 12rpx rgba(52,199,89,0.3);
        `
      } else if (correct) {
        style += `
          border: 2rpx solid rgba(52,199,89,0.5);
        `
      }

      return style
    }
  }
})