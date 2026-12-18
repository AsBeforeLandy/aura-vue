# Avatar 头像

用来代表用户或事物，支持图片、文字与图标三种内容形态，可组成头像组。

## 何时使用

- 需要展示用户头像、群组头像或占位标识时
- 需要用文字 initials 或图标作为图片加载失败/无图时的回退时
- 需要把多个头像叠放并展示「+N」折叠时（AvatarGroup）

## 何时不用

| 场景                  | 应该用                        |
| --------------------- | ----------------------------- |
| 需要可点击的用户入口  | Button + Avatar（遮罩或组合） |
| 状态标记（在线/离线） | Badge 状态点                  |

## 基础用法

`src` 有值时渲染图片（img 的 `alt` 是唯一可访问名称来源）；空 `src` 或加载失败会回退到默认插槽文本 / icon 插槽。

<demo src="./demos/avatar/basic.vue" />

## 尺寸与形状

`size` 支持 `sm`(24px) / `md`(32px) / `lg`(40px) 或数字（字号按尺寸自动 clamp）；`shape` 圆 / 方；`variant="primary"` 主色底。

<demo src="./demos/avatar/size.vue" />

## 头像组

`AvatarGroup` 提供 `-8px` 叠层与分隔环；`maxCount` 折叠为「+N」尾项（`aria-label="另有 N 位"`）。

<demo src="./demos/avatar/group.vue" />

## 无障碍

- 图片模式：`alt` 传播到 `<img>`（未传时取纯文本 children 推断）
- 图片失败回退：img 节点移除；回退内容无文本时根 `aria-label` 用 alt 兜底（无 alt 则「头像」）；文字 initials 可读时不重复 aria-label
- icon 插槽 `aria-hidden`；头像全程不可聚焦（展示型）
- AvatarGroup：`role="group"` + `aria-label`（默认「共 N 位」，可用 `ariaLabel` 覆盖）

## 设计规范

| 项   | 规范                                                   |
| ---- | ------------------------------------------------------ |
| 尺寸 | sm 24 / md 32（对齐 32px 控件基准）/ lg 40；数字自定义 |
| 形状 | circle 50% / square 6px（对齐全局圆角语言）            |
| 叠层 | -8px 负边距 + 2px `--aura-bg` 环；前项在上             |
| 回退 | 图片失败退化为纯色头像（无特殊错误样式）               |

## API

### Avatar Props

| 属性    | 说明                                  | 类型                             | 默认值      |
| ------- | ------------------------------------- | -------------------------------- | ----------- |
| src     | 图片地址（空/未传直接回退）           | `string`                         | -           |
| alt     | 替代文本（缺省推断：纯文本 children） | `string`                         | -           |
| size    | 尺寸档位或像素数字                    | `'sm' \| 'md' \| 'lg' \| number` | `'md'`      |
| shape   | 形状                                  | `'circle' \| 'square'`           | `'circle'`  |
| variant | 配色                                  | `'default' \| 'primary'`         | `'default'` |

Slots：`default`（文字 initials）、`icon`（图标，装饰化 aria-hidden）。

### AvatarGroup Props

| 属性      | 说明                                   | 类型                             | 默认值 |
| --------- | -------------------------------------- | -------------------------------- | ------ |
| maxCount  | 最多显示数，超出折叠「+N」（<=0 忽略） | `number`                         | -      |
| size      | 透传给子 Avatar（未传保持子项设置）    | `'sm' \| 'md' \| 'lg' \| number` | -      |
| shape     | 透传给子 Avatar                        | `'circle' \| 'square'`           | -      |
| ariaLabel | 组可访问名称（默认「共 N 位」）        | `string`                         | -      |

### 类型导出

```ts
import type { AvatarProps, AvatarGroupProps } from '@aura-vue/components';
```

### CSS 类名

| 类名                            | 说明       |
| ------------------------------- | ---------- |
| `.aura-avatar`                  | 容器       |
| `.aura-avatar--sm/--md/--lg`    | 尺寸档     |
| `.aura-avatar--circle/--square` | 形状       |
| `.aura-avatar--primary`         | 主色底     |
| `.aura-avatar-group`            | 头像组     |
| `.aura-avatar-group-rest`       | 「+N」尾项 |

## 相关文档

- [Badge 徽标](/components/badge) — 头像角标状态
- [Card 卡片](/components/card) — 搭配 CardMeta 使用
