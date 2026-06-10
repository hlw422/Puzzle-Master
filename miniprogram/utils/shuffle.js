/**
 * 洗牌算法工具模块
 * 实现Fisher-Yates Shuffle算法
 */

/**
 * Fisher-Yates Shuffle算法
 * 时间复杂度: O(n)
 * 空间复杂度: O(1)
 * @param {Array} array - 要打乱的数组
 * @returns {Array} 打乱后的数组（原地修改）
 */
const fisherYatesShuffle = (array) => {
  if (!Array.isArray(array)) {
    throw new TypeError('参数必须是数组')
  }

  const length = array.length
  for (let i = length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[array[i], array[j]] = [array[j], array[i]]
  }
  return array
}

/**
 * 创建打乱的数组副本
 * @param {Array} array - 原数组
 * @returns {Array} 打乱后的新数组
 */
const shuffleArray = (array) => {
  const newArray = [...array]
  return fisherYatesShuffle(newArray)
}

/**
 * 生成打乱的索引数组
 * @param {number} length - 数组长度
 * @returns {Array<number>} 打乱的索引数组
 */
const shuffleIndices = (length) => {
  const indices = Array.from({ length }, (_, i) => i)
  return fisherYatesShuffle(indices)
}

/**
 * 检查拼图状态是否可解
 * 对于N*N的拼图，通过计算逆序数来判断
 * @param {Array<number>} state - 当前状态数组，state[i]表示位置i上的拼图块ID
 * @param {number} gridSize - 网格大小
 * @returns {boolean} 是否可解
 */
const isSolvable = (state, gridSize) => {
  // 计算逆序数
  let inversions = 0
  const length = state.length

  for (let i = 0; i < length - 1; i++) {
    for (let j = i + 1; j < length; j++) {
      // 忽略空白块（通常用0或null表示）
      if (state[i] && state[j] && state[i] > state[j]) {
        inversions++
      }
    }
  }

  // 对于奇数网格，逆序数为偶数时可解
  if (gridSize % 2 === 1) {
    return inversions % 2 === 0
  }

  // 对于偶数网格，需要考虑空白块所在行
  // 从底部开始数，空白块所在行数为偶数时，逆序数为奇数可解
  // 空白块所在行数为奇数时，逆序数为偶数可解
  const blankIndex = state.indexOf(0) // 假设空白块ID为0
  const blankRow = Math.floor(blankIndex / gridSize)
  const blankRowFromBottom = gridSize - blankRow

  if (blankRowFromBottom % 2 === 0) {
    return inversions % 2 === 1
  } else {
    return inversions % 2 === 0
  }
}

/**
 * 生成可解的拼图状态
 * 通过随机交换空白块相邻位置来打乱，确保可解性
 * @param {number} gridSize - 网格大小
 * @param {number} moves - 打乱步数（默认为网格大小的平方）
 * @returns {Array<number>} 打乱后的状态数组
 */
const generateSolvablePuzzle = (gridSize, moves = null) => {
  // 创建初始状态 [0, 1, 2, ..., gridSize*gridSize-1]
  // 其中0表示空白块
  const totalPieces = gridSize * gridSize
  const state = Array.from({ length: totalPieces }, (_, i) => i)

  // 默认打乱步数为网格大小的平方
  if (moves === null) {
    moves = totalPieces * 2
  }

  // 空白块初始位置在右下角
  let blankIndex = totalPieces - 1

  // 可能的移动方向：上、下、左、右
  const directions = [
    { row: -1, col: 0 }, // 上
    { row: 1, col: 0 },  // 下
    { row: 0, col: -1 }, // 左
    { row: 0, col: 1 }   // 右
  ]

  for (let i = 0; i < moves; i++) {
    const blankRow = Math.floor(blankIndex / gridSize)
    const blankCol = blankIndex % gridSize

    // 收集合法的移动方向
    const validMoves = []
    for (const dir of directions) {
      const newRow = blankRow + dir.row
      const newCol = blankCol + dir.col
      if (newRow >= 0 && newRow < gridSize && newCol >= 0 && newCol < gridSize) {
        validMoves.push(newRow * gridSize + newCol)
      }
    }

    // 随机选择一个方向移动
    const moveIndex = validMoves[Math.floor(Math.random() * validMoves.length)]

    // 交换空白块和目标块
    ;[state[blankIndex], state[moveIndex]] = [state[moveIndex], state[blankIndex]]
    blankIndex = moveIndex
  }

  return state
}

/**
 * 验证拼图状态是否完成
 * @param {Array<number>} state - 当前状态数组
 * @returns {boolean} 是否完成
 */
const isPuzzleComplete = (state) => {
  for (let i = 0; i < state.length - 1; i++) {
    if (state[i] !== i + 1) {
      return false
    }
  }
  // 最后一个位置应该是空白块（0）
  return state[state.length - 1] === 0
}

/**
 * 计算拼图完成度
 * @param {Array<number>} state - 当前状态数组
 * @returns {number} 完成百分比（0-100）
 */
const getCompletionPercentage = (state) => {
  let correct = 0
  const total = state.length - 1 // 排除空白块

  for (let i = 0; i < total; i++) {
    if (state[i] === i + 1) {
      correct++
    }
  }

  return Math.round((correct / total) * 100)
}

module.exports = {
  fisherYatesShuffle,
  shuffleArray,
  shuffleIndices,
  isSolvable,
  generateSolvablePuzzle,
  isPuzzleComplete,
  getCompletionPercentage
}