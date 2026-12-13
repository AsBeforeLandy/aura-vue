# Checkbox 多选框

在一组选项中选择一个或多个，支持半选（indeterminate）与双轨受控。

## 何时使用

- 需要在多个选项中进行多选时
- 需要表达「全选 / 部分选中 / 全不选」三态时（配合 `indeterminate`）
- 布尔型确认（如协议勾选）且需要与 Form 联动校验时

## 何时不用

| 场景                 | 应该用       |
| -------------------- | ------------ |
| 从一组选项中只选一个 | Radio 单选框 |
| 是 / 否的即时开关    | Switch 开关  |
| 需要用户输入内容     | Input 输入框 |

## 基础用法

`label` 属性或默认插槽设置文字；包裹式 label 让点击文字也能切换。

<demo src="./demos/checkbox/basic.vue" />

## 半选（indeterminate）

半选是**纯视觉状态**，不改变 `checked` 的语义。常用于「全选」场景：

- 全选框的选中 = 全部子项选中，半选 = 部分选中
- 半选态点击一次进入选中，同时半选自动清除（`update:indeterminate(false)`）

<demo src="./demos/checkbox/indeterminate.vue" />

:::warning
`indeterminate` 是原生 checkbox 的 **JS property 而非 HTML attribute**，组件内部经 `watchEffect` 同步并在挂载后补设一次。受控使用时请监听 `update:indeterminate` 并回传，否则视觉会停在半选。
:::

## 禁用

未选禁用与已选禁用呈现两种视觉：已选禁用保留勾选痕迹（转灰色），明确表达「状态是历史的、当前不可操作」。

<demo src="./demos/checkbox/disabled.vue" />

## 受控 / 非受控

| 传入                         | 模式   | 行为                                   |
| ---------------------------- | ------ | -------------------------------------- |
| `v-model`（即 `modelValue`） | 受控   | 值完全由外部驱动，外部不更新则显示不变 |
| `defaultValue`               | 非受控 | 组件内部自持状态，同时向上 emit 通知   |

## 无障碍

- 原生 `<input type="checkbox">` 承担全部语义（键盘 Space 切换、form 提交、读屏朗读），自绘方框 `aria-hidden`
- 处于 FormItem 内校验失败时自动输出 `aria-invalid="true"` 并经 `aria-describedby` 关联错误文案

## 设计规范

| 项     | 规范                                              |
| ------ | ------------------------------------------------- |
| 方框   | 16×16px，圆角 2px（全局 6px 圆角在小控件上过软）  |
| 勾选态 | 主色填充 + 白色 SVG 对勾（缩放无损，无 DPI 锯齿） |
| 间距   | 方框与文字 8px；横向组间距 16px                   |
| 禁用   | 实色灰填充（不用透明度，避免边框发虚）            |
| 动效   | 勾与填充过渡走 `--aura-duration-fast` 令牌        |

## API

### Props

| 属性                 | 说明                 | 类型      | 默认值  |
| -------------------- | -------------------- | --------- | ------- |
| modelValue           | 受控选中值           | `boolean` | -       |
| defaultValue         | 非受控初始值         | `boolean` | -       |
| indeterminate        | 受控半选态           | `boolean` | -       |
| defaultIndeterminate | 非受控半选初始值     | `boolean` | `false` |
| disabled             | 是否禁用             | `boolean` | `false` |
| label                | 标签文本（插槽优先） | `string`  | `''`    |

### Events

| 事件                 | 说明                         | 回调参数             |
| -------------------- | ---------------------------- | -------------------- |
| update:modelValue    | 选中状态变化时触发           | `(value: boolean)`   |
| update:indeterminate | 半选清除时触发（半选态点击） | `(value: boolean)`   |
| change               | 选中状态变化时触发           | `(checked: boolean)` |

### 类型导出

```ts
import type { CheckboxProps, CheckboxEmits } from '@aura-vue/components';
```

### CSS 类名

| 类名                            | 说明                   |
| ------------------------------- | ---------------------- |
| `.aura-checkbox`                | 容器（label）          |
| `.aura-checkbox--checked`       | 选中态                 |
| `.aura-checkbox--indeterminate` | 半选态（优先于选中态） |
| `.aura-checkbox--disabled`      | 禁用态                 |
| `.aura-checkbox-input`          | 原生 input（视觉隐藏） |
| `.aura-checkbox-inner`          | 自绘方框               |
| `.aura-checkbox-label`          | 文字标签               |

### 表单联动

处于 FormItem 内时自动接入校验：值变化触发 `change` 类规则，校验失败后 `aria-invalid` 与错误文案自动接线。详见 [Form 表单](/components/form)。

## 组合使用

放在 CheckboxGroup 内（带 `value`）即成为组员：选中状态由组值（数组）驱动、
校验由组统一触发。组内置 `checkAll` 时，全选框的选中 / 半选 / 禁用均自动派生。
详见 [CheckboxGroup 多选组](/components/checkbox-group)。

## 相关文档

- [CheckboxGroup 多选组](/components/checkbox-group) — 多选集合
- [Radio 单选框](/components/radio) — 单选场景
- [Switch 开关](/components/switch) — 即时布尔切换
- [Form 表单](/components/form) — 声明式校验
