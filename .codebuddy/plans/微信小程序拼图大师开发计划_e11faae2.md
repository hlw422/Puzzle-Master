---
name: 微信小程序拼图大师开发计划
overview: 开发一个完整的微信小程序《拼图大师》拼图游戏，包含首页、游戏页面、排行榜、个人中心、成就系统等核心功能，实现拼图核心算法、计分系统、每日挑战等特性，达到可上线运营级别。
design:
  architecture:
    component: tdesign
  styleKeywords:
    - Apple HIG
    - 简洁治愈
    - 卡通质感
    - 卡片布局
    - 微动画交互
  fontSystem:
    fontFamily: PingFang SC
    heading:
      size: 36rpx
      weight: 600
    subheading:
      size: 28rpx
      weight: 500
    body:
      size: 26rpx
      weight: 400
  colorSystem:
    primary:
      - "#4F8CFF"
      - "#3B7BF7"
      - "#6BA0FF"
    background:
      - "#F5F7FB"
      - "#FFFFFF"
      - "#F0F2F5"
    text:
      - "#1A1A2E"
      - "#4A4A68"
      - "#8E8EA0"
    functional:
      - "#34C759"
      - "#FF9500"
      - "#FF3B30"
      - "#5856D6"
todos:
  - id: foundation
    content: 创建项目骨架：app.js/app.json/app.wxss/project.config.json，utils工具模块(storage/shuffle/image)
    status: completed
  - id: services
    content: 实现services层：game.js游戏服务(状态/计分/成就/等级)和ranking.js排行榜服务
    status: completed
    dependencies:
      - foundation
  - id: puzzle-components
    content: 实现PuzzleBoard和PuzzlePiece组件：图片切割、拼图面板渲染、点击/拖拽交换、震动反馈
    status: completed
    dependencies:
      - foundation
      - services
  - id: ui-components
    content: 实现ScorePanel和GameToolbar组件：分数显示、计时器、撤销/提示/暂停工具栏
    status: completed
    dependencies:
      - foundation
      - services
  - id: home-game-pages
    content: 实现首页和游戏页：首页卡片布局统计展示，游戏页完整流程(选图/选难度/游戏/胜利动画)
    status: completed
    dependencies:
      - puzzle-components
      - ui-components
  - id: secondary-pages
    content: 实现排行榜、成就中心、个人中心页面：列表展示/成就网格/个人信息统计
    status: completed
    dependencies:
      - services
  - id: advanced-features
    content: 实现高级功能和收尾：每日挑战、AI提示、撤销功能、分享海报、性能优化、全局样式打磨
    status: completed
    dependencies:
      - home-game-pages
---

## 产品概述

《拼图大师（Puzzle Master）》是一款面向微信小程序平台的休闲益智类拼图游戏，目标达到可上线运营级别。用户可从系统图库选择或上传自定义图片，选择不同难度（3x3至8x8），通过点击或拖拽完成拼图挑战，查看排行榜、解锁成就、获得金币奖励。

## 核心功能

**首页**：卡片式布局，展示连续签到、金币数量、历史最高分、完成拼图数量统计，提供开始游戏、排行榜、成就中心、每日挑战、设置等入口，底部随机展示玩家完成作品。

**拼图游戏**：支持5种难度模式（简单3x3、普通4x4、困难5x5、大师6x6、地狱8x8），图片来源包括系统图库（风景/动物/动漫/建筑/美食/汽车/人物7个分类）和本地上传。核心逻辑包括图片切割为NxN块、Fisher-Yates随机打乱、点击交换和拖拽交换两种操作方式、实时完成检测。支持撤销一步操作。

**计分系统**：基于完成时间、步数和难度倍率计算分数，公式为 score = difficultyFactor * 10000 / (time + steps)。

**胜利动画**：拼图归位动画、彩带效果、烟花效果、金币飞入钱包动画，展示耗时/步数/得分。

**每日挑战**：每天自动生成图片和难度，提供金币/经验/称号奖励。

**成就系统**：从"拼图新手"（完成1次）到"拼图之神"（完成1000次）共5个等级成就，每个成就含id/title/description/reward/icon。

**等级系统**：Lv1至Lv100，完成拼图获得经验，升级解锁头像框/称号/金币奖励。

**排行榜**：支持今日/本周/总榜三个维度，显示头像/昵称/等级/最高分，前三名特殊展示。

**个人中心**：显示头像/昵称/等级/经验条/金币，统计完成次数/平均耗时/最高纪录，历史记录列表。

**高级功能**：AI智能提示（高亮正确位置）、观看激励广告一键完成、撤销一步、分享海报生成（含成绩/二维码/头像/昵称）。

**数据存储**：本地使用wx.setStorageSync()保存用户信息/历史成绩/成就数据/设置，预留云开发接口用于排行榜同步和数据备份。

## UI设计规范

整体风格简洁、治愈、卡通、Apple风格、微信小游戏质感。主色#4F8CFF，成功#34C759，警告#FF9500，危险#FF3B30，背景#F5F7FB，圆角24rpx，阴影box-shadow: 0 8rpx 24rpx rgba(0,0,0,.08)。

## 技术栈选择

- **开发平台**：微信小程序原生开发
- **编程语言**：JavaScript（ES6+）
- **模板语言**：WXML
- **样式语言**：WXSS
- **组件化**：Component组件开发模式
- **数据管理**：本地存储(wx.setStorageSync) + 预留云开发接口
- **图片处理**：Canvas 2D API进行图片切割
- **动画**：CSS Animation + Canvas动画 + wx.createAnimation

## 技术架构

### 架构模式

采用分层架构设计：

- **表现层**：页面(WXML/WXSS) + 组件(Components)
- **业务逻辑层**：Service服务模块(game.js, ranking.js)
- **数据层**：Storage工具封装 + 预留云开发接口
- **工具层**：通用工具函数(shuffle.js, image.js, storage.js)

### 数据流

用户操作 -> 事件处理 -> Service业务逻辑 -> Storage数据持久化 -> 页面状态更新 -> UI渲染

### 核心算法设计

1. **图片切割**：使用Canvas 2D API将原图绘制到离屏Canvas，按NxN网格切割为独立图片数据，每块保存id/correctIndex/currentIndex/imagePart(临时文件路径)
2. **Fisher-Yates Shuffle**：标准算法确保随机性，同时保证可复原性（通过空白位/空位交换实现）
3. **拼图移动**：点击模式-选中两块交换；拖拽模式-touchstart/touchmove/touchend事件处理，支持缩放/阴影/震动反馈
4. **完成检测**：每次移动后遍历所有块检查currentIndex===correctIndex

### 性能优化策略

- 图片懒加载：列表页使用lazy-load属性
- Canvas优化：离屏Canvas操作，避免频繁创建/销毁
- 拖拽优化：使用transform代替top/left，减少重排
- 动画优化：CSS硬件加速(will-change/transform3d)
- 内存控制：及时释放临时Canvas和图片资源
- 大图压缩：上传图片超过阈值时压缩处理

## 实现方案

### 项目结构

```
miniprogram/
├── app.js                    # 应用入口，全局状态初始化
├── app.json                  # 应用配置，页面路由/窗口/tabBar
├── app.wxss                  # 全局样式变量和基础样式
├── project.config.json       # 项目配置
├── sitemap.json              # 小程序索引配置
├── pages/
│   ├── home/                 # 首页
│   │   ├── home.js
│   │   ├── home.json
│   │   ├── home.wxml
│   │   └── home.wxss
│   ├── game/                 # 游戏页
│   │   ├── game.js
│   │   ├── game.json
│   │   ├── game.wxml
│   │   └── game.wxss
│   ├── ranking/              # 排行榜
│   │   ├── ranking.js
│   │   ├── ranking.json
│   │   ├── ranking.wxml
│   │   └── ranking.wxss
│   ├── profile/              # 个人中心
│   │   ├── profile.js
│   │   ├── profile.json
│   │   ├── profile.wxml
│   │   └── profile.wxss
│   └── achievement/          # 成就中心
│       ├── achievement.js
│       ├── achievement.json
│       ├── achievement.wxml
│       └── achievement.wxss
├── components/
│   ├── PuzzleBoard/          # 拼图面板组件
│   │   ├── PuzzleBoard.js
│   │   ├── PuzzleBoard.json
│   │   ├── PuzzleBoard.wxml
│   │   └── PuzzleBoard.wxss
│   ├── PuzzlePiece/          # 拼图块组件
│   │   ├── PuzzlePiece.js
│   │   ├── PuzzlePiece.json
│   │   ├── PuzzlePiece.wxml
│   │   └── PuzzlePiece.wxss
│   ├── ScorePanel/           # 分数面板组件
│   │   ├── ScorePanel.js
│   │   ├── ScorePanel.json
│   │   ├── ScorePanel.wxml
│   │   └── ScorePanel.wxss
│   └── GameToolbar/          # 游戏工具栏组件
│       ├── GameToolbar.js
│       ├── GameToolbar.json
│       ├── GameToolbar.wxml
│       └── GameToolbar.wxss
├── services/
│   ├── game.js               # 游戏核心服务（状态管理/计分/成就/等级）
│   └── ranking.js            # 排行榜服务
├── utils/
│   ├── shuffle.js            # Fisher-Yates洗牌算法
│   ├── storage.js            # 本地存储封装
│   └── image.js              # 图片处理工具（切割/压缩/选择）
└── assets/
    └── images/               # 静态图片资源
```

### 关键数据结构

**拼图块(Piece)**:

```javascript
{
  id: Number,           // 唯一标识
  correctIndex: Number, // 正确位置索引
  currentIndex: Number, // 当前位置索引
  imagePart: String     // 切割后的临时图片路径
}
```

**游戏状态(GameState)**:

```javascript
{
  mode: String,         // 'easy'|'normal'|'hard'|'master'|'hell'
  gridSize: Number,     // 3/4/5/6/8
  pieces: Array,        // 拼图块数组
  steps: Number,        // 步数
  startTime: Number,    // 开始时间戳
  isComplete: Boolean,  // 是否完成
  history: Array        // 操作历史（用于撤销）
}
```

**用户数据(UserData)**:

```javascript
{
  level: Number,
  exp: Number,
  coins: Number,
  totalCompleted: Number,
  highScore: Number,
  achievements: Array,
  history: Array,
  settings: Object
}
```

## 实现注意事项

**图片切割**：使用wx.canvasToTempFilePath导出切割后的图片时需注意API异步特性，使用Promise封装串行处理避免并发问题。

**拖拽实现**：使用cover-view或movable-view实现拖拽，避免普通view被其他元素遮挡的问题。touch事件中使用requestAnimationFrame节流。

**Fisher-Yates Shuffle**：标准实现从后往前遍历交换，时间复杂度O(n)。确保生成的拼图状态可解（通过空白位移动的方式打乱而非纯随机）。

**性能关键点**：

- 8x8模式有64块拼图，切割和渲染都是性能瓶颈，需要分批处理
- 拖拽时避免触发整个拼图面板重绘，仅更新移动的块
- 胜利动画使用CSS动画而非JS逐帧，启用硬件加速

**数据安全**：成就和金币数据仅本地存储，防篡改需在读取时做校验。

## 设计风格

采用Apple HIG风格结合微信小游戏质感，整体简洁治愈卡通。使用圆角卡片布局，柔和阴影营造层次感。主色调为蓝色系#4F8CFF，搭配纯白背景和浅灰辅助色，营造清新明亮的视觉体验。

首页采用卡片式信息展示，顶部用户信息区域，中间统计卡片横向排列，底部大按钮突出主要操作。游戏页全屏沉浸式设计，拼图区域居中最大化，工具栏底部悬浮。胜利时播放粒子动画和金币特效。

排行榜采用列表卡片样式，前三名使用金银铜特殊样式。成就页采用网格布局展示成就徽章，已解锁与未解锁形成视觉对比。个人中心采用顶部信息卡片+统计数据+历史列表的结构。

整体交互强调微动画反馈：按钮点击缩放、卡片hover阴影变化、页面切换平滑过渡、拼图块拖拽实时阴影跟随。

## Agent Extensions

### SubAgent

- **code-explorer**
- 用途：在实现过程中探索微信小程序API文档和最佳实践，验证Canvas切割、拖拽实现等技术方案
- 预期产出：确认关键API用法和性能优化策略

### Skill

- **wx_cloud_dev** (微信云开发知识库)
- 用途：查询微信小程序原生开发API、组件用法、Canvas操作、动画实现等技术细节
- 预期产出：获取准确的微信小程序API调用方式和云开发接口规范