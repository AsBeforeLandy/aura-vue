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
