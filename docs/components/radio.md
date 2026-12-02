# Radio 单选框

在一组选项中选择一个。RadioGroup 管理选中状态与键盘导航，支持横排 / 竖排。

## 何时使用

- 从一组互斥选项中选择一个时（支付方式、库存状态、配送时段等）
- 选项数量在 2~5 个、且希望全部可见时（更多选项用 Select）

## 何时不用

| 场景                      | 应该用          |
| ------------------------- | --------------- |
| 需要多选                  | Checkbox 多选框 |
| 是 / 否的即时开关         | Switch 开关     |
| 选项多或带搜索            | Select 选择器   |
| 布尔切换且语义是「开/关」 | Switch 开关     |

## 基础用法

RadioGroup 通过 `v-model` 绑定选中值，Radio 的 `value` 标识选项。

<demo src="./demos/radio/basic.vue" />

## 竖排

`vertical` 切换竖排，行高 32px 与输入类控件节奏对齐。

<demo src="./demos/radio/vertical.vue" />

## 禁用

组级 `disabled` 级联全部子项；单项 `disabled` 只禁用自身，其余可选。方向键导航会跳过禁用项。

<demo src="./demos/radio/disabled.vue" />

## 键盘交互

| 按键  | 行为                                                |
| ----- | --------------------------------------------------- |
| ← / ↑ | 焦点与选中移到上一个可用项（环绕）                  |
| → / ↓ | 焦点与选中移到下一个可用项（环绕）                  |
| Tab   | 一次进入组（落在 roving tabindex 锚点项），再按离开 |

- 方向键自动选中并同步焦点，跳过禁用项
- 有选中项 → 锚点在选中项；无选中 → 第一个可用项；全禁用 → 整组键盘不可达

## 无障碍

- 原生 `<input type="radio">` + 同 `name` 互斥兜底；自绘外圈 `aria-hidden`
- 容器 `role="radiogroup"`；`label` prop 渲染为 visually-hidden 节点并经 `aria-labelledby` 关联（不传则不输出 aria 属性，由 FormItem 的标签机制承担）
- 处于 FormItem 内时，FormItem 的 label 自动降级为 `span`（避免单个 label 包裹多个 radio 的无效 HTML）

## 受控 / 非受控

| 传入                         | 模式   | 行为                                     |
| ---------------------------- | ------ | ---------------------------------------- |
| `v-model`（即 `modelValue`） | 受控   | 父层不回填时焦点已转移、视觉保持受控原值 |
| `defaultValue`               | 非受控 | 内部自持，同时向上 emit 通知             |

## 设计规范

| 项     | 规范                                                        |
| ------ | ----------------------------------------------------------- |
| 外圈   | 16px 圆 + 1px 描边                                          |
| 内点   | 8px（外径 50%），主色实心                                   |
| 选中态 | 主色描边 + 主色内点（不整体填充——与 Checkbox 保持形状区分） |
| 间距   | 外圈与文字 8px；横排项间距 16px；竖排行高 32px              |
| 动效   | 内点 scale 出场走 `--aura-duration-fast` 令牌               |

## API

### RadioGroup Props

| 属性         | 说明                                        | 类型               | 默认值  |
| ------------ | ------------------------------------------- | ------------------ | ------- |
| modelValue   | 受控选中值                                  | `string \| number` | -       |
| defaultValue | 非受控初始值                                | `string \| number` | -       |
| disabled     | 组级禁用（级联全部子项）                    | `boolean`          | `false` |
| name         | 原生 name（未传生成内部递增 name）          | `string`           | -       |
| label        | 组标签（visually-hidden + aria-labelledby） | `string`           | -       |
| vertical     | 竖排布局                                    | `boolean`          | `false` |

### Radio Props

| 属性         | 说明                   | 类型               | 默认值  |
| ------------ | ---------------------- | ------------------ | ------- |
| value        | 该项取值               | `string \| number` | 必填    |
| modelValue   | 独立使用时的受控值     | `string \| number` | -       |
| defaultValue | 独立使用时的非受控初值 | `string \| number` | -       |
| disabled     | 禁用该项               | `boolean`          | `false` |
| name         | 覆盖组注入的原生 name  | `string`           | -       |
| label        | 标签文本（插槽优先）   | `string`           | `''`    |

### Events

| 事件              | 说明             | 回调参数                    |
| ----------------- | ---------------- | --------------------------- |
| update:modelValue | 选中值变化时触发 | `(value: string \| number)` |
| change            | 选中值变化时触发 | `(value: string \| number)` |

### 类型导出

```ts
import type {
  RadioProps,
  RadioGroupProps,
  RadioEmits,
  RadioGroupEmits,
} from '@aura-vue/components';
```

### CSS 类名

| 类名                          | 说明              |
| ----------------------------- | ----------------- |
| `.aura-radio-group`           | 组容器            |
| `.aura-radio-group--vertical` | 竖排修饰符        |
| `.aura-radio`                 | 单项容器（label） |
| `.aura-radio--checked`        | 选中态            |
| `.aura-radio--disabled`       | 禁用态            |
| `.aura-radio-inner`           | 自绘外圈          |
| `.aura-radio-dot`             | 内点              |

### 表单联动

处于 FormItem 内时自动接入校验：选中变化触发 `change` 类规则。详见 [Form 表单](/components/form)。

## 相关文档

- [Checkbox 多选框](/components/checkbox) — 多选场景
- [Select 选择器](/components/select) — 选项较多时
- [Form 表单](/components/form) — 声明式校验
