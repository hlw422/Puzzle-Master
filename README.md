# 拼图大师 (Puzzle Master)

一款休闲益智类微信小程序拼图游戏，达到可上线运营级别。

## 功能特色

### 核心功能
- **多种难度模式**：简单(3×3)、普通(4×4)、困难(5×5)、大师(6×6)、地狱(8×8)
- **图片来源**：系统图库(7个分类)和本地上传
- **拼图核心逻辑**：图片切割、Fisher-Yates随机打乱、点击/拖拽交换、自动完成检测
- **计分系统**：基于时间、步数和难度倍率的智能计分
- **胜利动画**：拼图归位、彩带效果、烟花效果、金币飞入钱包

### 社交功能
- **排行榜**：支持今日、本周、总榜三个维度
- **成就系统**：12个成就等级，从"拼图新手"到"拼图之神"
- **等级系统**：Lv1至Lv100，经验值和升级奖励
- **每日挑战**：每天自动生成挑战，提供额外奖励

### 高级功能
- **AI智能提示**：高亮正确位置
- **撤销功能**：支持撤销上一步操作
- **分享海报**：生成包含成绩的分享海报
- **数据存储**：本地存储，预留云开发接口

## 项目结构

```
miniprogram/
├── app.js                    # 应用入口
├── app.json                  # 应用配置
├── app.wxss                  # 全局样式
├── project.config.json       # 项目配置
├── sitemap.json              # 索引配置
├── pages/
│   ├── home/                 # 首页
│   ├── game/                 # 游戏页
│   ├── ranking/              # 排行榜
│   ├── profile/              # 个人中心
│   └── achievement/          # 成就中心
├── components/
│   ├── PuzzleBoard/          # 拼图面板组件
│   ├── PuzzlePiece/          # 拼图块组件
│   ├── ScorePanel/           # 分数面板组件
│   └── GameToolbar/          # 游戏工具栏组件
├── services/
│   ├── game.js               # 游戏核心服务
│   └── ranking.js            # 排行榜服务
├── utils/
│   ├── shuffle.js            # 洗牌算法
│   ├── storage.js            # 存储工具
│   └── image.js              # 图片处理工具
└── assets/
    └── images/               # 静态图片资源
```

## 技术栈

- **开发平台**：微信小程序原生开发
- **编程语言**：JavaScript (ES6+)
- **模板语言**：WXML
- **样式语言**：WXSS
- **组件化**：Component组件开发模式
- **数据管理**：本地存储(wx.setStorageSync) + 预留云开发接口
- **图片处理**：Canvas 2D API
- **动画**：CSS Animation + Canvas动画

## 设计规范

- **主色调**：#4F8CFF
- **成功色**：#34C759
- **警告色**：#FF9500
- **危险色**：#FF3B30
- **背景色**：#F5F7FB
- **圆角**：24rpx
- **阴影**：0 8rpx 24rpx rgba(0,0,0,0.08)
- **字体**：PingFang SC, -apple-system, sans-serif

## 性能优化

- 图片懒加载
- Canvas离屏操作
- 拖拽使用transform优化
- CSS硬件加速动画
- 内存及时释放
- 大图自动压缩

## 使用说明

1. 使用微信开发者工具打开项目
2. 在 `project.config.json` 中配置你的 AppID
3. 替换 `assets/images/` 中的占位图片为真实图片
4. 编译运行即可

## 开发说明

### 添加新的成就
在 `services/game.js` 的 `ACHIEVEMENTS` 数组中添加新的成就配置。

### 添加新的图片分类
在 `utils/image.js` 的 `getSystemImages` 函数中添加新的分类和图片。

### 修改难度配置
在 `services/game.js` 的 `DIFFICULTY_CONFIG` 对象中修改难度参数。

### 自定义样式
在 `app.wxss` 中修改全局CSS变量，或在各页面的WXSS文件中修改局部样式。

## 注意事项

1. 图片切割需要Canvas权限，确保在 `app.json` 中已声明
2. 拖拽功能在真机上效果更好，建议在真机上测试
3. 排行榜数据目前使用本地存储，生产环境建议使用云开发
4. 系统图片库需要替换为真实图片资源

## 许可证

© 2026 Puzzle Master. All rights reserved.