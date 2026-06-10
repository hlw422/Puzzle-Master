/**
 * 性能优化工具模块
 * 提供性能监控和优化功能
 */

/**
 * 节流函数
 * @param {Function} func - 要节流的函数
 * @param {number} wait - 等待时间（毫秒）
 * @returns {Function} 节流后的函数
 */
const throttle = (func, wait) => {
  let timeout = null
  let previous = 0

  return function (...args) {
    const now = Date.now()
    const remaining = wait - (now - previous)

    if (remaining <= 0) {
      if (timeout) {
        clearTimeout(timeout)
        timeout = null
      }
      previous = now
      func.apply(this, args)
    } else if (!timeout) {
      timeout = setTimeout(() => {
        previous = Date.now()
        timeout = null
        func.apply(this, args)
      }, remaining)
    }
  }
}

/**
 * 防抖函数
 * @param {Function} func - 要防抖的函数
 * @param {number} wait - 等待时间（毫秒）
 * @param {boolean} immediate - 是否立即执行
 * @returns {Function} 防抖后的函数
 */
const debounce = (func, wait, immediate = false) => {
  let timeout = null

  return function (...args) {
    const later = () => {
      timeout = null
      if (!immediate) {
        func.apply(this, args)
      }
    }

    const callNow = immediate && !timeout

    if (timeout) {
      clearTimeout(timeout)
    }

    timeout = setTimeout(later, wait)

    if (callNow) {
      func.apply(this, args)
    }
  }
}

/**
 * 内存监控
 */
const memoryMonitor = {
  /**
   * 获取内存使用情况
   * @returns {Object} 内存使用信息
   */
  getMemoryUsage() {
    if (wx.getPerformance) {
      const performance = wx.getPerformance()
      const memory = performance.memory
      return {
        usedJSHeapSize: memory.usedJSHeapSize,
        totalJSHeapSize: memory.totalJSHeapSize,
        jsHeapSizeLimit: memory.jsHeapSizeLimit
      }
    }
    return null
  },

  /**
   * 检查内存是否紧张
   * @returns {boolean} 是否内存紧张
   */
  isMemoryLow() {
    const usage = this.getMemoryUsage()
    if (usage) {
      // 如果已用内存超过限制的80%，认为内存紧张
      return usage.usedJSHeapSize > usage.jsHeapSizeLimit * 0.8
    }
    return false
  },

  /**
   * 建议垃圾回收
   */
  suggestGC() {
    if (this.isMemoryLow()) {
      console.warn('内存使用率过高，建议清理资源')
      // 可以触发一些清理逻辑
      this.cleanupResources()
    }
  },

  /**
   * 清理资源
   */
  cleanupResources() {
    // 清理临时文件
    wx.getSavedFileList({
      success: (res) => {
        if (res.fileList.length > 10) {
          // 只保留最近的10个文件
          const filesToDelete = res.fileList.slice(10)
          filesToDelete.forEach(file => {
            wx.removeSavedFile({
              filePath: file.filePath
            })
          })
        }
      }
    })
  }
}

/**
 * 渲染优化
 */
const renderOptimizer = {
  /**
   * 请求动画帧
   * @param {Function} callback - 回调函数
   * @returns {number} 动画帧ID
   */
  requestAnimationFrame(callback) {
    return wx.createSelectorQuery().selectViewport().boundingClientRect(() => {
      callback(Date.now())
    }).exec()
  },

  /**
   * 批量更新数据
   * @param {Object} page - 页面实例
   * @param {Object} data - 要更新的数据
   */
  batchUpdate(page, data) {
    // 将多个数据更新合并为一次setData
    page.setData(data)
  },

  /**
   * 避免频繁setData
   * @param {Object} page - 页面实例
   * @param {number} interval - 最小间隔（毫秒）
   * @returns {Function} 优化后的setData函数
   */
  throttleSetData(page, interval = 16) {
    let lastTime = 0
    let pendingData = {}
    let timer = null

    return (data) => {
      const now = Date.now()
      const elapsed = now - lastTime

      // 合并数据
      pendingData = { ...pendingData, ...data }

      if (elapsed >= interval) {
        // 立即更新
        page.setData(pendingData)
        pendingData = {}
        lastTime = now
      } else if (!timer) {
        // 延迟更新
        timer = setTimeout(() => {
          page.setData(pendingData)
          pendingData = {}
          lastTime = Date.now()
          timer = null
        }, interval - elapsed)
      }
    }
  }
}

/**
 * 图片优化
 */
const imageOptimizer = {
  /**
   * 预加载图片
   * @param {Array<string>} urls - 图片URL数组
   * @returns {Promise<Array>} 预加载结果
   */
  preloadImages(urls) {
    const promises = urls.map(url => {
      return new Promise((resolve, reject) => {
        wx.getImageInfo({
          src: url,
          success: resolve,
          fail: reject
        })
      })
    })

    return Promise.allSettled(promises)
  },

  /**
   * 懒加载图片
   * @param {string} src - 图片URL
   * @param {string} placeholder - 占位图URL
   * @returns {Object} 图片属性
   */
  lazyLoad(src, placeholder = '/assets/images/placeholder.png') {
    return {
      src,
      placeholder,
      lazyLoad: true
    }
  },

  /**
   * 压缩图片
   * @param {string} src - 图片路径
   * @param {number} quality - 压缩质量 (0-100)
   * @param {number} maxWidth - 最大宽度
   * @param {number} maxHeight - 最大高度
   * @returns {Promise<string>} 压缩后的图片路径
   */
  compressImage(src, quality = 80, maxWidth = 1024, maxHeight = 1024) {
    return new Promise((resolve, reject) => {
      wx.compressImage({
        src,
        quality,
        success: (res) => resolve(res.tempFilePath),
        fail: reject
      })
    })
  }
}

/**
 * 触摸优化
 */
const touchOptimizer = {
  /**
   * 防止重复点击
   * @param {Function} func - 要执行的函数
   * @param {number} delay - 防重复点击延迟（毫秒）
   * @returns {Function} 优化后的函数
   */
  preventDoubleTap(func, delay = 300) {
    let lastTapTime = 0

    return function (...args) {
      const now = Date.now()
      if (now - lastTapTime > delay) {
        lastTapTime = now
        return func.apply(this, args)
      }
    }
  },

  /**
   * 优化触摸事件
   * @param {Object} e - 触摸事件
   * @returns {Object} 优化后的触摸信息
   */
  optimizeTouchEvent(e) {
    if (!e.touches || e.touches.length === 0) {
      return null
    }

    const touch = e.touches[0]
    return {
      x: touch.clientX,
      y: touch.clientY,
      timestamp: Date.now()
    }
  }
}

/**
 * 存储优化
 */
const storageOptimizer = {
  /**
   * 异步存储
   * @param {string} key - 存储键
   * @param {*} value - 存储值
   * @returns {Promise<boolean>} 是否成功
   */
  asyncSet(key, value) {
    return new Promise((resolve) => {
      wx.setStorage({
        key,
        data: value,
        success: () => resolve(true),
        fail: () => resolve(false)
      })
    })
  },

  /**
   * 异步读取
   * @param {string} key - 存储键
   * @param {*} defaultValue - 默认值
   * @returns {Promise<*>} 存储值
   */
  asyncGet(key, defaultValue = null) {
    return new Promise((resolve) => {
      wx.getStorage({
        key,
        success: (res) => resolve(res.data),
        fail: () => resolve(defaultValue)
      })
    })
  },

  /**
   * 清理过期数据
   * @param {number} maxAge - 最大保留时间（毫秒）
   */
  cleanupExpiredData(maxAge = 7 * 24 * 60 * 60 * 1000) {
    try {
      const res = wx.getStorageInfoSync()
      const keys = res.keys

      keys.forEach(key => {
        try {
          const data = wx.getStorageSync(key)
          if (data && data.timestamp) {
            const age = Date.now() - data.timestamp
            if (age > maxAge) {
              wx.removeStorageSync(key)
            }
          }
        } catch (e) {
          // 忽略错误
        }
      })
    } catch (e) {
      console.error('清理过期数据失败:', e)
    }
  }
}

module.exports = {
  throttle,
  debounce,
  memoryMonitor,
  renderOptimizer,
  imageOptimizer,
  touchOptimizer,
  storageOptimizer
}