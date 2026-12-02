import Radio from './Radio.vue';
import RadioGroup from './RadioGroup.vue';
import { GROUP_CONTROL_FLAG } from '../form/context';

export { Radio, RadioGroup };
export type {
  RadioProps,
  RadioGroupProps,
  RadioEmits,
  RadioGroupEmits,
} from './types';
export { radioProps, radioGroupProps } from './types';

// 组型控件标志：FormItem 扫描默认插槽命中时把 label 降级为 span
// （避免单个 <label> 包裹多个 radio 的无效 HTML）
(RadioGroup as unknown as Record<string, unknown>)[GROUP_CONTROL_FLAG] = true;
