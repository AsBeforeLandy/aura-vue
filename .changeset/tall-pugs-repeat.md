---
'@aura-vue/components': minor
---

新增第九批组件：**Avatar 头像（+ AvatarGroup 头像组）**、**Badge 徽标（+ BadgeRibbon 飘带）**、**Card 卡片（+ CardMeta / CardGrid / tabs 模式）**、**Result 结果页**、**Rate 评分（role="slider"）**。

### 组件亮点

- **Avatar / AvatarGroup**：img alt 传播 + onError 移除回退（无内容时根 aria-label 兜底「头像」）、数字 size 字号 clamp、叠层 -8px + 2px 环 + 「+N」尾项（aria「另有 N 位」）
- **Badge / BadgeRibbon**：count 归一化（溢出「99+」但 aria 用真实值「120 条未读」）、dot/status 五色（processing 脉冲环 + reduced-motion 显式关）、数字变化 pop、Ribbon 右上悬空直带
- **Card**：variant default/outlined/elevated（`glass` 不支持→按 default 渲染 + dev warn；elevated 暗色改边框 fallback）、loading 骨架（aria-busy）、hoverable 纯视觉（不造假按钮语义）、**tabs 模式完整 WAI-ARIA**（roving tabindex + ←→ 循环跳禁用 + Home/End）、CardMeta / CardGrid 分隔线
- **Result**：四型柔底圆环 + 404/403/500 纯数字字形（装饰 aria-hidden）、title 真实 heading（titleLevel 1-6）
- **Rate**：**`role="slider"` 单 tab stop 复合控件**——aria-valuenow/valuemin/valuemax/valuetext（「4.5 星」/「未评分」）、step 对齐数学（allowHalf 0.5，toFixed(1) 防浮点尾）、半星双层 + clip-path 左半、hover 预览不污染 aria、FormItem 接线（GROUP_CONTROL_FLAG）

### 设计令牌

新增 3 个十六进制柔和表面令牌（亮暗成对，与既有 rgba 旧名并存不改）：`--aura-color-success-soft` / `--aura-color-warning-soft` / `--aura-color-danger-soft`（Result 图标圆底）。

### 体积预算

size-limit components 38 → **49 kB**：本批实测 47.01 kB（五组新增 8.89 kB——Avatar 1.88 / Badge 1.61 / Card 2.55 / Result 0.93 / Rate 1.93，每组含 2-3 个子组件）。
