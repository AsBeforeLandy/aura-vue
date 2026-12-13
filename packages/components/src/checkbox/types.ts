import type { ExtractPropTypes, PropType } from 'vue';

export const checkboxProps = {
  /** 受控选中值（传入即视为受控模式） */
  modelValue: {
    type: Boolean as PropType<boolean | undefined>,
    default: undefined,
  },
  /** 非受控模式初始值 */
  defaultValue: {
    type: Boolean as PropType<boolean | undefined>,
    default: undefined,
  },
  /**
   * 该项取值（CheckboxGroup 内使用；组模式下必填——
   * 缺失 value 的 Checkbox 即使处于组树内也按独立模式运行，
   * 组内置 check-all 即利用此规则以受控 props 独立驱动）。
   * 独立使用忽略。
   */
  value: {
    type: [String, Number] as PropType<string | number | undefined>,
    default: undefined,
  },
  /** 受控半选态（传入即视为半选受控） */
  indeterminate: {
    type: Boolean as PropType<boolean | undefined>,
    default: undefined,
  },
  /** 非受控模式半选初始值 */
  defaultIndeterminate: {
    type: Boolean,
    default: false,
  },
  /** 禁用（未选禁用与已选禁用呈现不同视觉） */
  disabled: {
    type: Boolean,
    default: false,
  },
  /** 标签文本（默认插槽优先于该值） */
  label: {
    type: String,
    default: '',
  },
} as const;

export type CheckboxProps = ExtractPropTypes<typeof checkboxProps>;

export type CheckboxEmits = {
  (e: 'update:modelValue', value: boolean): void;
  (e: 'update:indeterminate', value: boolean): void;
  (e: 'change', checked: boolean): void;
};

// ── CheckboxGroup ──

/** options 模式的选项（与默认插槽双模式并存，混用时 options 优先） */
export interface CheckboxGroupOption {
  label: string;
  value: string | number;
  disabled?: boolean;
}

export const checkboxGroupProps = {
  /** 受控组值（选中项 value 集合，传入即视为受控模式） */
  modelValue: {
    type: Array as PropType<Array<string | number> | undefined>,
    default: undefined,
  },
  /** 非受控模式初始组值 */
  defaultValue: {
    type: Array as PropType<Array<string | number>>,
    default: () => [],
  },
  /** 数据驱动的选项集合（与默认插槽双模式并存，混用时 options 优先渲染） */
  options: {
    type: Array as PropType<CheckboxGroupOption[]>,
    default: () => [],
  },
  /**
   * 内置 check-all（组首成员）：
   * - `true` 用默认文案「全选」，`{ label }` 自定义文案；
   * - 派生只按**可用项**计算：全部可用项选中 → checked、部分 → indeterminate、全不选 → false；
   * - 点击只增删可用项，disabled 项的选中状态不受影响；
   * - 可用项为空时自动禁用。
   */
  checkAll: {
    type: [Boolean, Object] as PropType<
      boolean | { label?: string } | undefined
    >,
    default: undefined,
  },
  /** 竖排布局（行距 8px，多选清单密度优先，与 RadioGroup 的 32px 行高有意分歧） */
  vertical: {
    type: Boolean,
    default: false,
  },
  /** 组级禁用（级联到全部子项：逐项加 --disabled，保证与单项禁用像素一致） */
  disabled: {
    type: Boolean,
    default: false,
  },
  /** 组标签文本：渲染为 visually-hidden 节点并经 aria-labelledby 关联容器 */
  label: {
    type: String as PropType<string | undefined>,
    default: undefined,
  },
} as const;

export type CheckboxGroupProps = ExtractPropTypes<typeof checkboxGroupProps>;

export type CheckboxGroupEmits = {
  (e: 'update:modelValue', value: Array<string | number>): void;
  (e: 'change', value: Array<string | number>): void;
};
