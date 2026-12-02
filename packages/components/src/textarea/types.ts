import type { ExtractPropTypes, PropType } from 'vue';

export const textareaProps = {
  /** 受控值（传入即视为受控模式） */
  modelValue: {
    type: String as PropType<string | undefined>,
    default: undefined,
  },
  /** 非受控模式初始值 */
  defaultValue: {
    type: String as PropType<string | undefined>,
    default: undefined,
  },
  /** 占位文案 */
  placeholder: {
    type: String,
    default: '',
  },
  /** 禁用 */
  disabled: {
    type: Boolean,
    default: false,
  },
  /** 最大字数（用原生 maxlength 截断，不做手动截断——两套截断规则会打架） */
  maxlength: {
    type: Number as PropType<number | undefined>,
    default: undefined,
  },
  /** 是否显示字数统计（框外右下角；达上限变 danger 色） */
  showCount: {
    type: Boolean,
    default: false,
  },
  /** 默认行数 */
  rows: {
    type: Number,
    default: 3,
  },
  /** 高度自适应内容（高度变化无过渡——高度动画会导致光标跳动） */
  autoSize: {
    type: Boolean,
    default: false,
  },
} as const;

export type TextareaProps = ExtractPropTypes<typeof textareaProps>;

export type TextareaEmits = {
  (e: 'update:modelValue', value: string): void;
  (e: 'change', value: string): void;
  (e: 'blur', evt: FocusEvent): void;
};
