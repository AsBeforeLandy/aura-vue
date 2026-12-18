# Result 结果页

用于展示操作结果、状态提示或错误页（404/403/500）。

## 何时使用

- 操作完成后反馈结果（成功 / 失败 / 警告 / 信息）
- 页面级错误状态（404 / 403 / 500）
- 需要引导用户下一步操作（extra 按钮区）

## 何时不用

| 场景                   | 应该用       |
| ---------------------- | ------------ |
| 轻量的行内提示         | Alert 提醒   |
| 空数据状态（列表为空） | Empty 空状态 |

## 基础用法

`status` 决定图标与主题色；`title` 渲染为真实 heading 标签。

<demo src="./demos/result/basic.vue" />

## 数字型

`404` / `403` / `500` 使用纯数字大号字形（装饰性 `aria-hidden`）；请务必提供 `title` 承载语义。

<demo src="./demos/result/numeric.vue" />

## 操作区与附加内容

`extra` 插槽放操作按钮（居中）；默认插槽放内容区（左对齐）。

<demo src="./demos/result/extra.vue" />

## 无障碍

- `title` 渲染真实 heading 标签（`titleLevel` 1-6，默认 `h2`）
- `subtitle` 紧随 title 按 DOM 顺序读取（不挂 aria-describedby）
- icon 容器整块 `aria-hidden`（含自定义 icon 插槽）；404/403/500 数字字形同样 `aria-hidden`（不读「4 0 4」）
- 根容器无 role

## API

### Props

| 属性       | 说明                                               | 类型     | 默认值   |
| ---------- | -------------------------------------------------- | -------- | -------- |
| status     | success / error / warning / info / 404 / 403 / 500 | `string` | `'info'` |
| title      | 主标题                                             | `string` | `''`     |
| subtitle   | 副标题                                             | `string` | `''`     |
| titleLevel | 标题层级 1-6                                       | `number` | `2`      |

Slots：`icon`（自定义图标）、`extra`（操作区）、`default`（内容区）。

### 类型导出

```ts
import type { ResultProps, ResultStatus } from '@aura-vue/components';
```

### CSS 类名

| 类名                       | 说明                  |
| -------------------------- | --------------------- |
| `.aura-result`             | 容器                  |
| `.aura-result--success` 等 | 类型修饰符            |
| `.aura-result-icon`        | 图标区（aria-hidden） |
| `.aura-result-numeric`     | 数字字形（404 等）    |
| `.aura-result-title`       | 标题                  |
| `.aura-result-subtitle`    | 副标题                |
| `.aura-result-extra`       | 操作区                |
| `.aura-result-content`     | 内容区（左对齐）      |

## 相关文档

- [Alert 提醒](/components/alert) — 行内轻提示
- [Empty 空状态](/components/empty) — 列表空态
