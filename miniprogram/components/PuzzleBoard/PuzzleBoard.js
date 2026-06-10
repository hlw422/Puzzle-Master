/**
 * PuzzleBoard 拼图面板组件
 * 负责渲染拼图面板和处理拼图块交换
 */

Component({
  /**
   * 组件的属性列表
   */
  properties: {
    // 拼图块数组
    pieces: {
      type: Array,
      value: []
    },
    // 网格大小
    gridSize: {
      type: Number,
      value: 4
    },
    // 面板尺寸(rpx)
    boardSize: {
      type: Number,
      value: 650
    },
    // 是否启用震动反馈
    vibrationEnabled: {
      type: Boolean,
      value: true
    },
    // 是否启用提示
    hintEnabled: {
      type: Boolean,
      value: false
    },
    // 提示的拼图块索引
    hintIndices: {
      type: Array,
      value: []
    },
    // 是否游戏完成
    isComplete: {
      type: Boolean,
      value: false
    },
    // 是否游戏暂停
    isPaused: {
      type: Boolean,
      value: false
    }
  },

  /**
   * 组件的初始数据
   */
  data: {
    // 每个拼图块的尺寸(rpx)
    pieceSize: 0,
    // 选中的拼图块索引
    selectedIndex: -1,
    // 拖拽状态
    dragState: {
      isDragging: false,
      dragIndex: -1,
      startX: 0,
      startY: 0,
      currentX: 0,
      currentY: 0
    },
    // 预计算的拼图块样式数组
    pieceStyles: []
  },

  /**
   * 组件的方法列表
   */
  methods: {
    /**
     * 初始化组件
     */
    init() {
      this.calculatePieceSize()
    },

    /**
     * 计算拼图块尺寸
     */
    calculatePieceSize() {
      const { boardSize, gridSize } = this.data
      if (!boardSize || !gridSize) return
      const pieceSize = Math.floor(boardSize / gridSize)
      this.setData({ pieceSize })
      this.updatePieceStyles()
    },

    /**
     * 预计算所有拼图块样式
     */
    updatePieceStyles() {
      const { pieces, pieceSize, gridSize, dragState, selectedIndex, hintIndices, isComplete } = this.data
      if (!pieces || pieces.length === 0 || !pieceSize) {
        this.setData({ pieceStyles: [] })
        return
      }

      const pieceStyles = pieces.map((piece, index) => {
        if (!piece) return ''

        const row = Math.floor(index / gridSize)
        const col = index % gridSize
        let x = col * pieceSize
        let y = row * pieceSize

        // 拖拽状态
        if (dragState.isDragging && dragState.dragIndex === index) {
          const deltaX = dragState.currentX - dragState.startX
          const deltaY = dragState.currentY - dragState.startY
          x += deltaX
          y += deltaY
        }

        const isSelected = selectedIndex === index
        const isHinted = hintIndices.indexOf(index) !== -1
        const isCorrect = piece.currentIndex === piece.correctIndex

        let style = 'left:' + x + 'rpx;top:' + y + 'rpx;width:' + pieceSize + 'rpx;height:' + pieceSize + 'rpx;'

        if (dragState.isDragging && dragState.dragIndex === index) {
          style += 'z-index:10;transform:scale(1.05);box-shadow:0 8rpx 24rpx rgba(0,0,0,0.3);'
        } else if (isSelected) {
          style += 'border:4rpx solid #4F8CFF;box-shadow:0 4rpx 12rpx rgba(79,140,255,0.3);'
        } else if (isHinted && !isComplete) {
          style += 'border:4rpx solid #34C759;box-shadow:0 4rpx 12rpx rgba(52,199,89,0.3);'
        } else if (isCorrect && !isComplete) {
          style += 'border:2rpx solid rgba(52,199,89,0.5);'
        }

        return style
      })

      this.setData({ pieceStyles })
    },

    /**
     * 处理拼图块点击
     */
    onPieceTap(e) {
      if (this.data.isComplete || this.data.isPaused) {
        return
      }

      const { index } = e.currentTarget.dataset
      const { selectedIndex } = this.data

      if (selectedIndex === -1) {
        this.setData({ selectedIndex: index })
        this.updatePieceStyles()
        this.vibrate('light')
      } else if (selectedIndex === index) {
        this.setData({ selectedIndex: -1 })
        this.updatePieceStyles()
      } else {
        this.swapPieces(selectedIndex, index)
        this.setData({ selectedIndex: -1 })
      }
    },

    /**
     * 处理拖拽开始
     */
    onDragStart(e) {
      if (this.data.isComplete || this.data.isPaused) {
        return
      }

      const { index } = e.currentTarget.dataset
      const touch = e.touches[0]

      this.setData({
        dragState: {
          isDragging: true,
          dragIndex: index,
          startX: touch.clientX,
          startY: touch.clientY,
          currentX: touch.clientX,
          currentY: touch.clientY
        }
      })

      this.updatePieceStyles()
      this.vibrate('light')
    },

    /**
     * 处理拖拽移动
     */
    onDragMove(e) {
      if (!this.data.dragState.isDragging) {
        return
      }

      const touch = e.touches[0]
      this.setData({
        'dragState.currentX': touch.clientX,
        'dragState.currentY': touch.clientY
      })
      this.updatePieceStyles()
    },

    /**
     * 处理拖拽结束
     */
    onDragEnd(e) {
      if (!this.data.dragState.isDragging) {
        return
      }

      const { dragIndex, startX, startY, currentX, currentY } = this.data.dragState
      const deltaX = currentX - startX
      const deltaY = currentY - startY

      const distance = Math.sqrt(deltaX * deltaX + deltaY * deltaY)

      if (distance > this.data.pieceSize * 0.3) {
        const targetIndex = this.calculateTargetIndex(dragIndex, deltaX, deltaY)

        if (targetIndex !== -1 && targetIndex !== dragIndex) {
          this.swapPieces(dragIndex, targetIndex)
        }
      }

      this.setData({
        dragState: {
          isDragging: false,
          dragIndex: -1,
          startX: 0,
          startY: 0,
          currentX: 0,
          currentY: 0
        }
      })
      this.updatePieceStyles()
    },

    /**
     * 计算目标索引
     */
    calculateTargetIndex(currentIndex, deltaX, deltaY) {
      const { gridSize } = this.data
      const row = Math.floor(currentIndex / gridSize)
      const col = currentIndex % gridSize

      let targetRow = row
      let targetCol = col

      if (Math.abs(deltaX) > Math.abs(deltaY)) {
        targetCol += deltaX > 0 ? 1 : -1
      } else {
        targetRow += deltaY > 0 ? 1 : -1
      }

      if (targetRow >= 0 && targetRow < gridSize && targetCol >= 0 && targetCol < gridSize) {
        return targetRow * gridSize + targetCol
      }

      return -1
    },

    /**
     * 交换拼图块
     */
    swapPieces(index1, index2) {
      this.vibrate('medium')
      this.triggerEvent('swap', { index1, index2 })
    },

    /**
     * 震动反馈
     */
    vibrate(type) {
      if (!this.data.vibrationEnabled) {
        return
      }

      try {
        if (type === 'light') {
          wx.vibrateShort({ type: 'light' })
        } else if (type === 'medium') {
          wx.vibrateShort({ type: 'medium' })
        }
      } catch (e) {
        // 忽略震动失败
      }
    }
  },

  /**
   * 组件生命周期
   */
  lifetimes: {
    attached() {
      this.init()
    }
  },

  /**
   * 属性监听器
   */
  observers: {
    'boardSize, gridSize': function() {
      this.calculatePieceSize()
    },
    'pieces': function() {
      this.updatePieceStyles()
    },
    'selectedIndex, hintIndices, isComplete': function() {
      this.updatePieceStyles()
    }
  }
})