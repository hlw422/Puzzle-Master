/**
 * 图片处理工具模块
 * 提供图片选择、压缩、切割等功能
 */

/**
 * 选择图片
 * @param {Object} options - 选项
 * @param {number} options.count - 最多可以选择的图片数量，默认1
 * @param {Array<string>} options.sizeType - 图片尺寸类型，默认['compressed']
 * @param {Array<string>} options.sourceType - 图片来源，默认['album', 'camera']
 * @returns {Promise<Array<string>>} 选择的图片临时文件路径数组
 */
const chooseImage = (options = {}) => {
  return new Promise((resolve, reject) => {
    wx.chooseMedia({
      count: options.count || 1,
      mediaType: ['image'],
      sizeType: options.sizeType || ['compressed'],
      sourceType: options.sourceType || ['album', 'camera'],
      success: (res) => {
        const tempFiles = res.tempFiles.map(file => file.tempFilePath)
        resolve(tempFiles)
      },
      fail: (err) => {
        if (err.errMsg.includes('cancel')) {
          resolve([])
        } else {
          reject(err)
        }
      }
    })
  })
}

/**
 * 获取图片信息
 * @param {string} src - 图片路径
 * @returns {Promise<Object>} 图片信息
 */
const getImageInfo = (src) => {
  return new Promise((resolve, reject) => {
    wx.getImageInfo({
      src,
      success: (res) => {
        resolve({
          width: res.width,
          height: res.height,
          path: res.path,
          type: res.type
        })
      },
      fail: reject
    })
  })
}

/**
 * 压缩图片
 * @param {string} src - 图片路径
 * @param {Object} options - 压缩选项
 * @param {number} options.quality - 压缩质量，0-100，默认80
 * @param {number} options.maxWidth - 最大宽度，默认1024
 * @param {number} options.maxHeight - 最大高度，默认1024
 * @returns {Promise<string>} 压缩后的图片临时文件路径
 */
const compressImage = (src, options = {}) => {
  return new Promise(async (resolve, reject) => {
    try {
      const imageInfo = await getImageInfo(src)
      const { width, height } = imageInfo
      const maxWidth = options.maxWidth || 1024
      const maxHeight = options.maxHeight || 1024

      // 如果图片尺寸在限制内，直接返回原图
      if (width <= maxWidth && height <= maxHeight) {
        resolve(src)
        return
      }

      // 计算压缩后的尺寸
      let newWidth = width
      let newHeight = height

      if (width > maxWidth) {
        newWidth = maxWidth
        newHeight = Math.round(height * (maxWidth / width))
      }

      if (newHeight > maxHeight) {
        newHeight = maxHeight
        newWidth = Math.round(newWidth * (maxHeight / newHeight))
      }

      // 使用Canvas压缩图片
      const canvas = wx.createOffscreenCanvas({ type: '2d', width: newWidth, height: newHeight })
      const ctx = canvas.getContext('2d')
      const image = canvas.createImage()

      // 先设置 onload/onerror，再设置 src（避免竞态）
      image.onload = () => {
        try {
          ctx.drawImage(image, 0, 0, newWidth, newHeight)
          wx.canvasToTempFilePath({
            canvas,
            success: (res) => resolve(res.tempFilePath),
            fail: (err) => {
              console.error('canvasToTempFilePath 失败:', err)
              resolve(src) // 降级：返回原图
            }
          })
        } catch (drawErr) {
          console.error('Canvas 绘制失败:', drawErr)
          resolve(src) // 降级：返回原图
        }
      }

      image.onerror = (err) => {
        console.error('图片加载失败:', err)
        resolve(src) // 降级：返回原图
      }

      image.src = src
    } catch (err) {
      console.error('压缩图片异常:', err)
      resolve(src) // 降级：返回原图
    }
  })
}

/**
 * 裁剪图片为正方形
 * @param {string} src - 图片路径
 * @param {number} size - 裁剪后的尺寸，默认为图片短边
 * @returns {Promise<string>} 裁剪后的图片临时文件路径
 */
const cropToSquare = (src, size = 0) => {
  return new Promise(async (resolve, reject) => {
    try {
      const imageInfo = await getImageInfo(src)
      const { width, height } = imageInfo

      // 如果已经是正方形，直接返回
      if (width === height) {
        resolve(src)
        return
      }

      // 计算裁剪区域（居中裁剪）
      const minSide = Math.min(width, height)
      const cropSize = size || minSide
      const x = (width - minSide) / 2
      const y = (height - minSide) / 2

      // 使用Canvas裁剪
      const canvas = wx.createOffscreenCanvas({ type: '2d', width: cropSize, height: cropSize })
      const ctx = canvas.getContext('2d')
      const image = canvas.createImage()

      image.onload = () => {
        try {
          ctx.drawImage(image, x, y, minSide, minSide, 0, 0, cropSize, cropSize)
          wx.canvasToTempFilePath({
            canvas,
            success: (res) => resolve(res.tempFilePath),
            fail: (err) => {
              console.error('裁剪 canvasToTempFilePath 失败:', err)
              resolve(src) // 降级：返回原图
            }
          })
        } catch (drawErr) {
          console.error('裁剪 Canvas 绘制失败:', drawErr)
          resolve(src)
        }
      }

      image.onerror = (err) => {
        console.error('裁剪图片加载失败:', err)
        resolve(src)
      }

      image.src = src
    } catch (err) {
      console.error('裁剪图片异常:', err)
      resolve(src)
    }
  })
}

/**
 * 切割图片为拼图块
 * @param {string} src - 图片路径
 * @param {number} gridSize - 网格大小（3、4、5、6、8）
 * @returns {Promise<Array<Object>>} 拼图块数组，每个元素包含 { id, imagePart }
 */
const cutImageIntoPieces = (src, gridSize) => {
  return new Promise(async (resolve, reject) => {
    try {
      const imageInfo = await getImageInfo(src)
      const { width, height } = imageInfo

      // 确保图片是正方形
      let imageSrc = src
      if (width !== height) {
        imageSrc = await cropToSquare(src)
      }

      // 获取裁剪后的图片信息
      const croppedInfo = await getImageInfo(imageSrc)
      const pieceSize = Math.floor(croppedInfo.width / gridSize)

      if (pieceSize <= 0) {
        reject(new Error('拼图块尺寸无效: ' + pieceSize))
        return
      }

      // 加载图片到离屏 Canvas
      const canvas = wx.createOffscreenCanvas({ type: '2d', width: pieceSize, height: pieceSize })
      const ctx = canvas.getContext('2d')
      const image = canvas.createImage()

      image.onload = () => {
        const pieces = []
        try {
          for (let row = 0; row < gridSize; row++) {
            for (let col = 0; col < gridSize; col++) {
              const id = row * gridSize + col
              const x = col * pieceSize
              const y = row * pieceSize

              // 清空并绘制当前块
              ctx.clearRect(0, 0, pieceSize, pieceSize)
              ctx.drawImage(image, x, y, pieceSize, pieceSize, 0, 0, pieceSize, pieceSize)

              // 导出为临时文件（同步方式获取 data URL 再转换）
              const tempFilePath = canvasToTempFile(canvas)
              if (tempFilePath) {
                pieces.push({ id, imagePart: tempFilePath })
              } else {
                // 如果导出失败，使用 data URL 作为备用
                pieces.push({ id, imagePart: '' })
              }
            }
          }
          resolve(pieces)
        } catch (loopErr) {
          console.error('切割循环出错:', loopErr)
          reject(loopErr)
        }
      }

      image.onerror = (err) => {
        console.error('切割图片加载失败:', err)
        reject(err)
      }

      image.src = imageSrc
    } catch (err) {
      console.error('切割图片异常:', err)
      reject(err)
    }
  })
}

/**
 * 将 canvas 内容转为临时文件（同步阻塞版本）
 */
const canvasToTempFile = (canvas) => {
  try {
    // 使用 toDataURL 获取 base64 数据
    const dataURL = canvas.toDataURL('image/png')
    if (!dataURL || dataURL === 'data:,') {
      return null
    }

    // 将 base64 写入临时文件
    const fs = wx.getFileSystemManager()
    const filePath = `${wx.env.USER_DATA_PATH}/puzzle_${Date.now()}_${Math.random().toString(36).substr(2, 9)}.png`

    // 移除 data URL 前缀
    const base64Data = dataURL.replace(/^data:image\/\w+;base64,/, '')
    fs.writeFileSync(filePath, base64Data, 'base64')

    return filePath
  } catch (err) {
    console.error('canvasToTempFile 失败:', err)
    return null
  }
}

/**
 * 生成拼图数据
 * @param {string} src - 图片路径
 * @param {number} gridSize - 网格大小
 * @returns {Promise<Object>} 拼图数据
 */
const generatePuzzleData = async (src, gridSize) => {
  try {
    // 压缩图片
    const compressedSrc = await compressImage(src, {
      maxWidth: 1024,
      maxHeight: 1024,
      quality: 90
    })

    // 切割图片
    const pieces = await cutImageIntoPieces(compressedSrc, gridSize)

    // 为每个拼图块添加正确位置索引
    const puzzlePieces = pieces.map((piece, index) => ({
      id: piece.id,
      correctIndex: index,
      currentIndex: index,
      imagePart: piece.imagePart
    }))

    return {
      gridSize,
      pieces: puzzlePieces,
      originalImage: compressedSrc
    }
  } catch (err) {
    console.error('生成拼图数据失败:', err)
    throw err
  }
}

/**
 * 获取系统图片库图片
 * @param {string} category - 图片分类
 * @returns {Promise<Array<Object>>} 图片列表
 */
const getSystemImages = (category) => {
  // 系统图片库（实际项目中应从服务器获取）
  const imageLibrary = {
    landscape: [
      { id: 1, name: '山川河流', url: '/assets/images/system/landscape/1.jpg', thumbnail: '/assets/images/system/landscape/1_thumb.jpg' },
      { id: 2, name: '海边日落', url: '/assets/images/system/landscape/2.jpg', thumbnail: '/assets/images/system/landscape/2_thumb.jpg' },
      { id: 3, name: '森林小径', url: '/assets/images/system/landscape/3.jpg', thumbnail: '/assets/images/system/landscape/3_thumb.jpg' }
    ],
    animal: [
      { id: 4, name: '可爱猫咪', url: '/assets/images/system/animal/1.jpg', thumbnail: '/assets/images/system/animal/1_thumb.jpg' },
      { id: 5, name: '忠诚小狗', url: '/assets/images/system/animal/2.jpg', thumbnail: '/assets/images/system/animal/2_thumb.jpg' },
      { id: 6, name: '森林鹿', url: '/assets/images/system/animal/3.jpg', thumbnail: '/assets/images/system/animal/3_thumb.jpg' }
    ],
    anime: [
      { id: 7, name: '动漫少女', url: '/assets/images/system/anime/1.jpg', thumbnail: '/assets/images/system/anime/1_thumb.jpg' },
      { id: 8, name: '机甲战士', url: '/assets/images/system/anime/2.jpg', thumbnail: '/assets/images/system/anime/2_thumb.jpg' },
      { id: 9, name: '魔法世界', url: '/assets/images/system/anime/3.jpg', thumbnail: '/assets/images/system/anime/3_thumb.jpg' }
    ],
    architecture: [
      { id: 10, name: '现代建筑', url: '/assets/images/system/architecture/1.jpg', thumbnail: '/assets/images/system/architecture/1_thumb.jpg' },
      { id: 11, name: '古典城堡', url: '/assets/images/system/architecture/2.jpg', thumbnail: '/assets/images/system/architecture/2_thumb.jpg' },
      { id: 12, name: '桥梁工程', url: '/assets/images/system/architecture/3.jpg', thumbnail: '/assets/images/system/architecture/3_thumb.jpg' }
    ],
    food: [
      { id: 13, name: '精致甜点', url: '/assets/images/system/food/1.jpg', thumbnail: '/assets/images/system/food/1_thumb.jpg' },
      { id: 14, name: '美食拼盘', url: '/assets/images/system/food/2.jpg', thumbnail: '/assets/images/system/food/2_thumb.jpg' },
      { id: 15, name: '水果盛宴', url: '/assets/images/system/food/3.jpg', thumbnail: '/assets/images/system/food/3_thumb.jpg' }
    ],
    car: [
      { id: 16, name: '超级跑车', url: '/assets/images/system/car/1.jpg', thumbnail: '/assets/images/system/car/1_thumb.jpg' },
      { id: 17, name: '经典老爷车', url: '/assets/images/system/car/2.jpg', thumbnail: '/assets/images/system/car/2_thumb.jpg' },
      { id: 18, name: '未来概念车', url: '/assets/images/system/car/3.jpg', thumbnail: '/assets/images/system/car/3_thumb.jpg' }
    ],
    people: [
      { id: 19, name: '时尚人像', url: '/assets/images/system/people/1.jpg', thumbnail: '/assets/images/system/people/1_thumb.jpg' },
      { id: 20, name: '运动瞬间', url: '/assets/images/system/people/2.jpg', thumbnail: '/assets/images/system/people/2_thumb.jpg' },
      { id: 21, name: '艺术肖像', url: '/assets/images/system/people/3.jpg', thumbnail: '/assets/images/system/people/3_thumb.jpg' }
    ]
  }

  return new Promise((resolve) => {
    // 模拟网络延迟
    setTimeout(() => {
      resolve(imageLibrary[category] || [])
    }, 300)
  })
}

/**
 * 保存图片到相册
 * @param {string} src - 图片路径
 * @returns {Promise<boolean>} 是否成功
 */
const saveImageToAlbum = (src) => {
  return new Promise((resolve, reject) => {
    wx.saveImageToPhotosAlbum({
      filePath: src,
      success: () => {
        resolve(true)
      },
      fail: (err) => {
        if (err.errMsg.includes('cancel')) {
          resolve(false)
        } else {
          reject(err)
        }
      }
    })
  })
}

/**
 * 生成分享海报
 * @param {Object} data - 海报数据
 * @param {string} data.avatarUrl - 头像URL
 * @param {string} data.nickname - 昵称
 * @param {number} data.score - 分数
 * @param {number} data.time - 完成时间（秒）
 * @param {number} data.steps - 步数
 * @param {string} data.puzzleImage - 拼图图片
 * @returns {Promise<string>} 海报图片临时文件路径
 */
const generateSharePoster = (data) => {
  return new Promise(async (resolve, reject) => {
    try {
      const canvas = wx.createOffscreenCanvas({ type: '2d', width: 750, height: 1334 })
      const ctx = canvas.getContext('2d')

      // 背景
      ctx.fillStyle = '#F5F7FB'
      ctx.fillRect(0, 0, 750, 1334)

      // 标题
      ctx.fillStyle = '#4F8CFF'
      ctx.font = 'bold 48px sans-serif'
      ctx.textAlign = 'center'
      ctx.fillText('🧩 拼图大师', 375, 100)

      // 拼图图片
      if (data.puzzleImage) {
        const image = canvas.createImage()
        image.src = data.puzzleImage

        await new Promise((res) => {
          image.onload = res
          image.onerror = res
        })

        // 绘制圆角矩形图片
        const imgX = 125
        const imgY = 150
        const imgWidth = 500
        const imgHeight = 500
        const radius = 24

        ctx.save()
        ctx.beginPath()
        ctx.moveTo(imgX + radius, imgY)
        ctx.lineTo(imgX + imgWidth - radius, imgY)
        ctx.arcTo(imgX + imgWidth, imgY, imgX + imgWidth, imgY + radius, radius)
        ctx.lineTo(imgX + imgWidth, imgY + imgHeight - radius)
        ctx.arcTo(imgX + imgWidth, imgY + imgHeight, imgX + imgWidth - radius, imgY + imgHeight, radius)
        ctx.lineTo(imgX + radius, imgY + imgHeight)
        ctx.arcTo(imgX, imgY + imgHeight, imgX, imgY + imgHeight - radius, radius)
        ctx.lineTo(imgX, imgY + radius)
        ctx.arcTo(imgX, imgY, imgX + radius, imgY, radius)
        ctx.closePath()
        ctx.clip()
        ctx.drawImage(image, imgX, imgY, imgWidth, imgHeight)
        ctx.restore()
      }

      // 成绩信息
      ctx.fillStyle = '#1A1A2E'
      ctx.font = 'bold 36px sans-serif'
      ctx.textAlign = 'center'
      ctx.fillText('🎉 挑战成功！', 375, 720)

      ctx.font = '28px sans-serif'
      ctx.fillStyle = '#4A4A68'
      ctx.fillText(`得分: ${data.score}`, 375, 780)
      ctx.fillText(`耗时: ${formatTime(data.time)}`, 375, 830)
      ctx.fillText(`步数: ${data.steps}步`, 375, 880)

      // 用户信息
      ctx.fillStyle = '#1A1A2E'
      ctx.font = '24px sans-serif'
      ctx.fillText(`${data.nickname}`, 375, 960)

      // 底部信息
      ctx.fillStyle = '#8E8EA0'
      ctx.font = '20px sans-serif'
      ctx.fillText('快来挑战我吧！', 375, 1200)
      ctx.fillText('扫码下载拼图大师', 375, 1240)

      // 导出图片
      wx.canvasToTempFilePath({
        canvas,
        success: (res) => {
          resolve(res.tempFilePath)
        },
        fail: reject
      })
    } catch (err) {
      reject(err)
    }
  })
}

/**
 * 格式化时间
 * @param {number} seconds - 秒数
 * @returns {string} 格式化后的时间
 */
const formatTime = (seconds) => {
  const mins = Math.floor(seconds / 60)
  const secs = Math.floor(seconds % 60)
  return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
}

module.exports = {
  chooseImage,
  getImageInfo,
  compressImage,
  cropToSquare,
  cutImageIntoPieces,
  generatePuzzleData,
  getSystemImages,
  saveImageToAlbum,
  generateSharePoster,
  formatTime
}