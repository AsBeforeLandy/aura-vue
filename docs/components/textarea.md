# Textarea 多行输入

多行文本输入，与 Input 视觉同构，支持字数统计、原生截断与高度自适应。

## 何时使用

- 需要输入长文本或多行内容时（备注、反馈、简介、评论）
- 需要限制并展示字数时（配合 `maxlength` + `showCount`）
- 需要输入框随内容增高时（`autoSize`）

## 何时不用

| 场景               | 应该用        |
| ------------------ | ------------- |
| 单行短文本         | Input 输入框  |
| 从固定选项中挑一个 | Select 选择器 |

## 基础用法

与 Input 一致的边框 / 聚焦 / 禁用视觉；默认 3 行，可手动纵向拉伸。

<demo src="./demos/textarea/basic.vue" />

## 字数统计

`showCount` 显示计数（框外右下角），达到 `maxlength` 上限时计数变红。截断由**原生 maxlength** 负责，不做手动截断。

<demo src="./demos/textarea/count.vue" />

:::tip
计数对读屏用户隐藏（`aria-hidden`）——原生 maxlength 已向读屏告知上限，逐键播报计数是噪音灾难。达上限时组件会经 `aria-live="polite"` 播报一次「已达最大字数 N 字」，回落再达上限才再次播报。
:::

## 高度自适应

`autoSize` 开启后高度随内容增长（行高 1.5 计算），高度变化无过渡动画——textarea 高度动画会导致光标跳动。

<demo src="./demos/textarea/autosize.vue" />

## 表单联动

配合 Form / FormItem 做声明式校验；输入触发 `change` 类规则、失焦触发 `blur` 类规则。校验失败时错误文案经 `aria-describedby` 与字段关联。

<demo src="./demos/textarea/form.vue" />

## 中文输入（IME）

与 Input 相同的 composition 守卫：组词期间不写值、不复位 DOM，`compositionend` 后再取最终文本。组词期间计数仍实时更新（读 DOM 真实值），用户能看到正在输入的拼音字数。

## 受控 / 非受控

| 传入                         | 模式   | 行为                                   |
| ---------------------------- | ------ | -------------------------------------- |
| `v-model`（即 `modelValue`） | 受控   | 值完全由外部驱动，外部不更新则显示不变 |
| `defaultValue`               | 非受控 | 组件内部自持状态，同时向上 emit 通知   |

:::warning
受控模式下必须让值回流，否则输入会被"吃掉"（与 Input 相同）：`<Textarea v-model="value" />`。
:::

## 设计规范

| 项       | 规范                                              |
| -------- | ------------------------------------------------- |
| 尺寸     | rows 默认 3；padding 6px 10px；行高 1.5           |
| 宽度     | `width: 100%`（不设 max-width，多行需随容器伸展） |
| 拉伸     | `resize: vertical`（横向自由拉伸会打破表单栅格）  |
| 计数     | 框外右下角 12px；达上限变 `--aura-color-danger`   |
| autoSize | 高度变化明确不过渡                                |

## API

### Props

| 属性         | 说明                            | 类型      | 默认值  |
| ------------ | ------------------------------- | --------- | ------- |
| modelValue   | 受控值（传入即视为受控模式）    | `string`  | -       |
| defaultValue | 非受控模式初始值                | `string`  | -       |
| placeholder  | 占位文案                        | `string`  | `''`    |
| disabled     | 是否禁用                        | `boolean` | `false` |
| maxlength    | 最大字数（原生 maxlength 截断） | `number`  | -       |
| showCount    | 是否显示字数统计                | `boolean` | `false` |
| rows         | 默认行数                        | `number`  | `3`     |
| autoSize     | 高度自适应内容                  | `boolean` | `false` |

### Events

| 事件              | 说明               | 回调参数            |
| ----------------- | ------------------ | ------------------- |
| update:modelValue | 输入内容变化时触发 | `(value: string)`   |
| change            | 输入内容变化时触发 | `(value: string)`   |
| blur              | 失焦时触发         | `(evt: FocusEvent)` |

### 类型导出

```ts
import type { TextareaProps, TextareaEmits } from '@aura-vue/components';
```

### CSS 类名

| 类名                           | 说明                 |
| ------------------------------ | -------------------- |
| `.aura-textarea`               | 容器                 |
| `.aura-textarea--disabled`     | 禁用态               |
| `.aura-textarea-inner`         | 原生 `textarea` 元素 |
| `.aura-textarea-count`         | 字数统计             |
| `.aura-textarea-count--danger` | 达上限（红色）       |

### 表单联动

处于 FormItem 内时自动接入校验：输入触发 `change` 类规则、失焦触发 `blur` 类规则。详见 [Form 表单](/components/form)。

## 相关文档

- [Input 输入框](/components/input) — 单行短文本
- [Form 表单](/components/form) — 声明式校验
- [组件设计规范](/guide/design#受控与非受控) — 双轨模式实现原理
