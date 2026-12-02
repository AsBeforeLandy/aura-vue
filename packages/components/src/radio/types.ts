import type { ExtractPropTypes, PropType } from 'vue';

export const radioProps = {
  /** 该项的取值 */
  value: {
    type: [String, Number] as PropType<string | number>,
    required: true,
  },
  /** 独立使用时的受控值（传入即视为受控模式；组内由 RadioGroup 管理） */
  modelValue: {
    type: [String, Number] as PropType<string | number | undefined>,
    default: undefined,
  },
  /** 独立使用时的非受控初值 */
  defaultValue: {
    type: [String, Number] as PropType<string | number | undefined>,
    default: undefined,
  },
  /** 禁用该项（组级禁用由 RadioGroup 级联） */
  disabled: {
    type: Boolean,
    default: false,
  },
  /** 原生 name（组内默认由 RadioGroup 注入，用于原生互斥兜底） */
  name: {
    type: String as PropType<string | undefined>,
    default: undefined,
  },
  /** 标签文本（默认插槽优先于该值） */
  label: {
    type: String,
    default: '',
  },
} as const;

export type RadioProps = ExtractPropTypes<typeof radioProps>;

export const radioGroupProps = {
  /** 受控选中值（传入即视为受控模式） */
  modelValue: {
    type: [String, Number] as PropType<string | number | undefined>,
    default: undefined,
  },
  /** 非受控模式初始值 */
  defaultValue: {
    type: [String, Number] as PropType<string | number | undefined>,
    default: undefined,
  },
  /** 组级禁用（级联到全部子项） */
  disabled: {
    type: Boolean,
    default: false,
  },
  /** 原生 name（未传时生成内部递增 name，避免多组意外互斥） */
  name: {
    type: String as PropType<string | undefined>,
    default: undefined,
  },
  /** 组标签文本：渲染为 visually-hidden 节点并经 aria-labelledby 关联容器 */
  label: {
    type: String as PropType<string | undefined>,
    default: undefined,
  },
  /** 竖排布局 */
  vertical: {
    type: Boolean,
    default: false,
  },
} as const;

export type RadioGroupProps = ExtractPropTypes<typeof radioGroupProps>;

export type RadioEmits = {
  (e: 'update:modelValue', value: string | number): void;
  (e: 'change', value: string | number): void;
};

export type RadioGroupEmits = {
  (e: 'update:modelValue', value: string | number): void;
  (e: 'change', value: string | number): void;
};
