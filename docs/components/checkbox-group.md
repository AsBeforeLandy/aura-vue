# CheckboxGroup 多选组

Checkbox 的组形态：数据驱动或插槽组织多选集合，内置全选（check-all）与半选派生。

## 何时使用

- 在一组选项中进行多选（权限点、标签集、筛选项）
- 需要「全选 / 部分选中 / 全不选」三态联动时
- 需要与 Form 配合做整组校验时

## 何时不用

| 场景                 | 应该用                |
| -------------------- | --------------------- |
| 单选                 | RadioGroup            |
| 无组概念的单个勾选   | Checkbox              |
| 选项需要输入自定义值 | Select 多选（待提供） |

## 基础用法

`label` 设置组标签（读屏分组名）；子项用 Checkbox 的 `value` 标识。

<demo src="./demos/checkbox-group/basic.vue" />

## options 数据模式

数据驱动渲染——与默认插槽双模式并存，混用时 options 优先渲染。

<demo src="./demos/checkbox-group/options.vue" />

## 全选（check-all）

内置 `checkAll`，派生只按**可用项**计算：全部可用项选中 → checked、部分 → indeterminate、全不选 → false。点击全选只增删可用项，disabled 项的选中状态不受影响。

<demo src="./demos/checkbox-group/check-all.vue" />

## 禁用与竖排

组级 `disabled` 级联全部子项；`vertical` 切换竖排（行距 8px，多选清单密度优先）。

<demo src="./demos/checkbox-group/vertical.vue" />

## 键盘与无障碍

- 原生 `<input type="checkbox">` 承担全部语义，Tab 逐项可达（多选无方向键选中惯例）
- 容器 `role="group"` + `aria-labelledby`（label prop）；无 label 不输出 aria 属性
- 组值变化触发 FormItem 的 change 校验（组级统一，子项不重复触发）
- 校验失败时组容器输出 `aria-invalid="true"` 并经 `aria-describedby` 关联错误文案

## 双轨模式

| 传入                         | 模式   | 行为                                 |
| ---------------------------- | ------ | ------------------------------------ |
| `v-model`（即 `modelValue`） | 受控   | 组值由外部驱动，外部不更新则显示不变 |
| `defaultValue`               | 非受控 | 组件内部自持，同时向上 emit 通知     |

:::tip
传入的组值应只含 options / 子项中存在的 value——**组件对不存在项原样保留、不裁剪**（避免静默篡改受控数据），check-all 的派生也只按当前 options 计算。
:::

## 设计规范

| 项   | 规范                                                                                                        |
| ---- | ----------------------------------------------------------------------------------------------------------- |
| 间距 | 横排项间距 16px（与 RadioGroup 一致）；竖排行距 8px（多选清单密度优先，与 RadioGroup 的 32px 行高有意分歧） |
| 全选 | 组首普通成员，无视觉分隔；半选复用 Checkbox 半选横线规格                                                    |
| 禁用 | 组级禁用逐项加 `--disabled`，与单项禁用像素一致                                                             |

## API

### Props

| 属性         | 说明                                             | 类型                            | 默认值  |
| ------------ | ------------------------------------------------ | ------------------------------- | ------- |
| modelValue   | 受控组值（选中项 value 集合）                    | `(string \| number)[]`          | -       |
| defaultValue | 非受控初始组值                                   | `(string \| number)[]`          | `[]`    |
| options      | 数据驱动选项（`{ label, value, disabled }`）     | `CheckboxGroupOption[]`         | `[]`    |
| checkAll     | 内置全选（`true` 默认文案 / `{ label }` 自定义） | `boolean \| { label?: string }` | -       |
| vertical     | 竖排布局                                         | `boolean`                       | `false` |
| disabled     | 组级禁用（级联全部子项）                         | `boolean`                       | `false` |
| label        | 组标签（visually-hidden + aria-labelledby）      | `string`                        | -       |

### Events

| 事件              | 说明           | 回调参数                        |
| ----------------- | -------------- | ------------------------------- |
| update:modelValue | 组值变化时触发 | `(value: (string \| number)[])` |
| change            | 组值变化时触发 | `(value: (string \| number)[])` |

### 类型导出

```ts
import type {
  CheckboxGroupProps,
  CheckboxGroupEmits,
  CheckboxGroupOption,
} from '@aura-vue/components';
```

### CSS 类名

| 类名                             | 说明       |
| -------------------------------- | ---------- |
| `.aura-checkbox-group`           | 组容器     |
| `.aura-checkbox-group--vertical` | 竖排修饰符 |
| `.aura-checkbox-group--disabled` | 组级禁用   |

### 表单联动

处于 FormItem 内时自动接入校验：**组值变化**触发 `change` 类规则（子项不重复触发）。组型控件会使 FormItem 的 label 降级为 `span`（避免单 label 包多控件的无效 HTML）。详见 [Form 表单](/components/form)。

## 相关文档

- [Checkbox 多选框](/components/checkbox) — 单个勾选
- [Radio 单选框](/components/radio) — 单选组
- [Form 表单](/components/form) — 声明式校验
