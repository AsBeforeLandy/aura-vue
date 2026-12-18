# Rate 评分

对事物进行快捷评价。

## 何时使用

- 用户对商品、内容、服务打分时
- 需要展示评分（只读态 `readonly` 或 `disabled`）

## 何时不用

| 场景             | 应该用                   |
| ---------------- | ------------------------ |
| 需要精确数值输入 | Input / Slider（待提供） |
| 二选一的偏好     | Radio 单选框             |

## 基础用法

双轨 `value` / `defaultValue`；`count` 控制星数。

<demo src="./demos/rate/basic.vue" />

## 半星

`allowHalf` 开启半星步进（0.5）；键盘 ←→ 步进 0.5。

<demo src="./demos/rate/half.vue" />

## 清空、禁用与只读

`allowClear`（默认开）点击已选值清空为 0；`disabled` 不可聚焦灰化；`readonly` 可聚焦只读。

<demo src="./demos/rate/disabled.vue" />

## 无障碍（role="slider"）

Rate 是**单 tab stop 复合滑块**：根 `role="slider"`，星星全部 `aria-hidden`。

| 属性                              | 说明                  |
| --------------------------------- | --------------------- |
| `aria-valuenow`                   | 当前值（对齐后）      |
| `aria-valuemin`                   | allowClear ? 0 : 1    |
| `aria-valuemax`                   | count                 |
| `aria-valuetext`                  | 「4.5 星」/「未评分」 |
| `aria-orientation`                | horizontal            |
| `aria-disabled` / `aria-readonly` | 对应态                |

- 键盘：←→↑↓ 步进（allowHalf 0.5 / 否则 1，clamp + 对齐）；Home→最小、End→最大；Space/Enter 无操作
- 请提供 `aria-label`（如「评分」）——未提供会在开发环境警告
- hover 预览只改视觉，不改 aria 值

## API

### Props

| 属性         | 说明                                 | 类型      | 默认值  |
| ------------ | ------------------------------------ | --------- | ------- |
| count        | 星数                                 | `number`  | `5`     |
| value        | 受控值（0 = 未评分）                 | `number`  | -       |
| defaultValue | 非受控初始值                         | `number`  | -       |
| allowHalf    | 允许半星                             | `boolean` | `false` |
| allowClear   | 点击已选值清空为 0                   | `boolean` | `true`  |
| disabled     | 禁用                                 | `boolean` | `false` |
| readonly     | 只读                                 | `boolean` | `false` |
| size         | sm 16 / md 20 / lg 24                | `string`  | `'md'`  |
| ariaLabel    | slider 可访问名称                    | `string`  | -       |
| name         | 字段名（API 预留，不渲染隐藏 input） | `string`  | -       |

### Events

| 事件         | 说明                        | 回调参数                  |
| ------------ | --------------------------- | ------------------------- |
| update:value | 值变化时触发                | `(value: number)`         |
| change       | 值变化时触发                | `(value: number)`         |
| hover-change | 悬浮预览变化（离开为 null） | `(value: number \| null)` |

### 类型导出

```ts
import type { RateProps, RateEmits } from '@aura-vue/components';
```

### CSS 类名

| 类名                                  | 说明                                    |
| ------------------------------------- | --------------------------------------- |
| `.aura-rate`                          | 容器（role=slider）                     |
| `.aura-rate--sm/--md/--lg`            | 尺寸档                                  |
| `.aura-rate--disabled` / `--readonly` | 禁用 / 只读                             |
| `.aura-rate-star`                     | 单星（`--full` / `--half` / `--empty`） |
| `.aura-rate-star-fill`                | 满星层（半星走 clip-path 左半）         |

## 相关文档

- [Form 表单](/components/form) — 评分校验（aria-invalid 接线）
- [Checkbox 多选框](/components/checkbox) — 其他选择控件
