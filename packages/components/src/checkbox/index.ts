import Checkbox from './Checkbox.vue';
import CheckboxGroup from './CheckboxGroup.vue';
import { GROUP_CONTROL_FLAG } from '../form/context';

export { Checkbox, CheckboxGroup };
export type { CheckboxProps, CheckboxEmits } from './types';
export type {
  CheckboxGroupProps,
  CheckboxGroupEmits,
  CheckboxGroupOption,
} from './types';
export { checkboxProps, checkboxGroupProps } from './types';

// 组型控件标志：FormItem 扫描默认插槽命中时把 label 降级为 span
// （避免单个 <label> 包裹多个 checkbox 的无效 HTML）
(CheckboxGroup as unknown as Record<string, unknown>)[GROUP_CONTROL_FLAG] =
  true;
