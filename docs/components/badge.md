# Badge 徽标

展示未读计数、状态点或飘带标记。

## 何时使用

- 展示消息未读数、待办数量（数字徽标）
- 表示「有新动态」而不需要具体数字（红点）
- 展示业务状态（成功/处理中/错误/警告，状态点 + 文案）
- 卡片的角标文案（BadgeRibbon）

## 何时不用

| 场景                 | 应该用     |
| -------------------- | ---------- |
| 纯状态标签（无角标） | Tag 标签   |
| 整条提示信息         | Alert 提醒 |

## 基础用法

`count` 展示数字徽标（默认红色 danger）；`children` 决定是否锚定定位。

<demo src="./demos/badge/basic.vue" />

## 溢出与 0 值

超过 `overflowCount`（默认 99）显示「99+」（可访问名称仍用真实值）；`showZero` 控制 0 是否显示。

<demo src="./demos/badge/overflow.vue" />

## 红点与状态点

`dot` 为红点；`status` 渲染状态点 + 文案（五色，`processing` 有脉冲动画）。

<demo src="./demos/badge/status.vue" />

## 飘带 BadgeRibbon

`placement` 控制右上/左上（只改视觉位置，Dom 顺序不变）；`variant` 五色或 `color` 自定义。

<demo src="./demos/badge/ribbon.vue" />

## 无障碍

- 数字徽标 `aria-label` 默认「N 条未读」（`ariaLabel` 可覆盖；自定义 count 插槽以插槽文本为准）
- 溢出显示「99+」时 aria 仍用真实值「120 条未读」；字符串 count →「超过 N 条未读」
- 红点 aria「有未读」；状态点为装饰 `aria-hidden`，右侧文案可读
- processing 脉冲为纯视觉，不加 `aria-live`（避免长列表重复播报）
- BadgeRibbon：文案可读且 DOM 在 children 之后

## API

### Badge Props

| 属性          | 说明                                             | 类型                   | 默认值      |
| ------------- | ------------------------------------------------ | ---------------------- | ----------- |
| count         | 展示计数（数字或字符串）                         | `number \| string`     | -           |
| overflowCount | 溢出阈值                                         | `number`               | `99`        |
| showZero      | count 为 0 时是否显示                            | `boolean`              | `false`     |
| dot           | 红点形态                                         | `boolean`              | `false`     |
| variant       | 颜色：default/success/warning/error/info         | `string`               | danger      |
| size          | 尺寸：default / small                            | `'default' \| 'small'` | `'default'` |
| status        | 状态点：success/processing/error/warning/default | `string`               | -           |
| text          | 状态点文案                                       | `string`               | -           |
| offset        | 徽标偏移 [x, y]                                  | `[number, number]`     | -           |
| ariaLabel     | 可访问名称覆盖                                   | `string`               | -           |

Slots：`default`（锚定内容）、`count`（自定义徽标内容）。

### BadgeRibbon Props

| 属性      | 说明                         | 类型               | 默认值      |
| --------- | ---------------------------- | ------------------ | ----------- |
| text      | 飘带文案                     | `string`           | `''`        |
| placement | 位置：end 右上 / start 左上  | `'start' \| 'end'` | `'end'`     |
| variant   | 配色档位                     | `'primary' \| ...` | `'primary'` |
| color     | 自定义背景色（覆盖 variant） | `string`           | -           |

### 类型导出

```ts
import type {
  BadgeProps,
  BadgeRibbonProps,
  BadgeVariant,
  BadgeStatus,
} from '@aura-vue/components';
```

### CSS 类名

| 类名                      | 说明                                                      |
| ------------------------- | --------------------------------------------------------- |
| `.aura-badge`             | 徽标容器                                                  |
| `.aura-badge--standalone` | 独立形态                                                  |
| `.aura-badge-sup`         | 徽标节点（`--dot` / `--small` / `--pop` / `--{variant}`） |
| `.aura-badge-status`      | 状态点容器                                                |
| `.aura-badge-status-dot`  | 状态点（`--{status}` 五色）                               |
| `.aura-badge-ribbon`      | 飘带容器                                                  |
| `.aura-badge-ribbon-band` | 飘带本体（`--start` / `--{variant}`）                     |

## 相关文档

- [Avatar 头像](/components/avatar) — 头像角标
- [Tag 标签](/components/tag) — 非角标的状态标签
