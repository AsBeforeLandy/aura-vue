import type { ExtractPropTypes, PropType } from 'vue';

export interface SelectOption {
  label: string;
  value: string;
  disabled?: boolean;
}

export const selectProps = {
  /** 受控值（传入即视为受控模式） */
  modelValue: {
    type: String as PropType<string>,
    default: undefined,
  },
  /** 非受控模式初始值 */
  defaultValue: {
    type: String as PropType<string>,
    default: undefined,
  },
  /** 选项，支持 { label, value } 对象或字符串 */
  options: {
    type: Array as PropType<Array<SelectOption | string>>,
    default: () => [],
  },
  placeholder: {
    type: String,
    default: '',
  },
  disabled: {
    type: Boolean,
    default: false,
  },
  /**
   * 触发框尺寸档位。
   * - `middle`（默认）：32px 高、14px 字号，与 Input / Button middle 对齐；
   * - `sm`：28px 高、12px 字号，用于表格工具栏、分页 sizeChanger 等紧凑场景。
   */
  size: {
    type: String as PropType<'sm' | 'middle'>,
    default: 'middle',
  },
  /**
   * 触发按钮的可访问名称。
   * 组件根节点是 wrapper div、触发器是内层 button，透传 attributes
   * 会落在 div 上，读屏读不到——需要精确指向触发器时用该 prop。
   */
  ariaLabel: {
    type: String,
    default: undefined,
  },
} as const;

export type SelectProps = ExtractPropTypes<typeof selectProps>;

export type SelectEmits = {
  (e: 'update:modelValue', value: string): void;
  (e: 'change', value: string): void;
};
