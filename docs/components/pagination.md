# Pagination 分页器

长列表分页导航，支持页码折叠、每页条数选择与快速跳转。

## 何时使用

- 需要对表格、列表内容分页浏览时
- 需要展示总条数并允许切换每页条数时
- 数据量大、需要快速跳转到指定页时

## 何时不用

| 场景                 | 应该用               |
| -------------------- | -------------------- |
| 无限滚动加载         | Scrollbar + 业务逻辑 |
| 内容可一次性全部展示 | 不需要分页           |

## 基础用法

`total` 必填；页码折叠规则为「首尾常驻 + 当前页 ±2 可见 + 省略号占位」。

<demo src="./demos/pagination/basic.vue" />

## 每页条数与快速跳转

`showSizeChanger` 显示条数选择器（复用 Select，sm 档）；`showQuickJumper` 显示跳转输入框——输入超出范围的页码会**自动 clamp 到边界提交**，非法输入复位并播报。

<demo src="./demos/pagination/features.vue" />

## 总条数自定义

`total` 插槽（作用域 `{ total, range: [起始, 结束] }`）自定义展示。

<demo src="./demos/pagination/custom-total.vue" />

## 简洁模式

`simple` 用「输入框 / 总页数」替代页码列表。

<demo src="./demos/pagination/simple.vue" />

## 紧凑尺寸

`size="sm"`（28px 高 / 12px 字号）服务 ProTable 等紧凑表格场景。

<demo src="./demos/pagination/size.vue" />

## 键盘与无障碍

- 容器 `<nav aria-label="分页">`；页码为 `ul > li > button`（保留列表语义），prev/next 在列表外
- 页码 button 输出 `aria-label="第 N 页"`；`aria-current="page"` 仅当前页输出
- 省略号 `aria-hidden`（不可聚焦）；prev/next 到首/尾页原生 `disabled`
- jumper 为原生 text input（`inputmode="numeric"`），提交异常经 `aria-live="polite"` 播报

## 受控 / 非受控

| 传入                                    | 模式   | 行为                             |
| --------------------------------------- | ------ | -------------------------------- |
| `v-model:current` / `v-model:page-size` | 受控   | 外部不回填则视觉复位             |
| `defaultCurrent` / `defaultPageSize`    | 非受控 | 组件内部自持，同时向上 emit 通知 |

:::tip
**pageSize 变化时组件自动 clamp current**：如 current=8、pageSize 从 10 改为 50（总页数从 10 变 2），current 自动修正为 2 并 emit。超界的 current 是无效状态，组件在必经路径上做语义修正，业务无需重复写 clamp。
:::

## 设计规范

| 项     | 规范                                                       |
| ------ | ---------------------------------------------------------- |
| 页码项 | 32px（md）/ 28px（sm），无边框纯文字，圆角 6px             |
| 当前页 | 主色填充白字（与 Checkbox/Radio 的选中语言同构）           |
| hover  | bg-soft 底（无边框控件的既有 hover 语言）                  |
| 省略号 | 纯文本 •••，不做 hover 展开五连页码（jumper 承担快速导航） |
| 段间距 | 8px；total 与操作段之间 16px（独立信息块）                 |

## API

### Props

| 属性             | 说明                                | 类型           | 默认值              |
| ---------------- | ----------------------------------- | -------------- | ------------------- |
| current          | 受控当前页（从 1 开始）             | `number`       | -                   |
| defaultCurrent   | 非受控初始页码                      | `number`       | `1`                 |
| pageSize         | 受控每页条数                        | `number`       | -                   |
| defaultPageSize  | 非受控初始每页条数                  | `number`       | `10`                |
| total            | 数据总条数                          | `number`       | `0`                 |
| pageSizes        | 每页条数可选项                      | `number[]`     | `[10, 20, 50, 100]` |
| showSizeChanger  | 显示条数选择器（复用 Select sm 档） | `boolean`      | `false`             |
| showQuickJumper  | 显示快速跳转输入框                  | `boolean`      | `false`             |
| simple           | 简洁模式                            | `boolean`      | `false`             |
| hideOnSinglePage | 只有一页时隐藏整个分页器            | `boolean`      | `false`             |
| disabled         | 禁用全部交互                        | `boolean`      | `false`             |
| size             | 尺寸档位                            | `'md' \| 'sm'` | `'md'`              |

### Events

| 事件            | 说明                 | 回调参数                           |
| --------------- | -------------------- | ---------------------------------- |
| update:current  | 当前页变化时触发     | `(value: number)`                  |
| update:pageSize | 每页条数变化时触发   | `(value: number)`                  |
| change          | 页码或条数变化时触发 | `(page: number, pageSize: number)` |

### Slots

| 名称  | 说明             | 作用域                                       |
| ----- | ---------------- | -------------------------------------------- |
| total | 自定义总条数展示 | `{ total: number; range: [number, number] }` |

### 类型导出

```ts
import type { PaginationProps, PaginationEmits } from '@aura-vue/components';
```

### CSS 类名

| 类名                            | 说明                        |
| ------------------------------- | --------------------------- |
| `.aura-pagination`              | 容器（nav）                 |
| `.aura-pagination--simple`      | 简洁模式                    |
| `.aura-pagination--sm`          | sm 档                       |
| `.aura-pagination-item`         | 页码项（`--active` 当前页） |
| `.aura-pagination-ellipsis`     | 省略号                      |
| `.aura-pagination-prev / -next` | 上一页 / 下一页按钮         |
| `.aura-pagination-total`        | 总条数                      |
| `.aura-pagination-jumper`       | 快速跳转                    |
| `.aura-pagination-size-changer` | 条数选择器                  |

## 相关文档

- [Select 选择器](/components/select) — sizeChanger 复用的下拉组件
- [ProTable 高级表格](/business/pro-table) — 分页的典型业务场景
