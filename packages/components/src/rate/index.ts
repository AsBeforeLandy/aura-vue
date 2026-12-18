import Rate from './Rate.vue';
import { GROUP_CONTROL_FLAG } from '../form/context';

export { Rate };
export type { RateProps, RateEmits } from './types';
export { rateProps, rateGeometry, snapRateValue } from './types';

// 组型/复合控件标志：Rate 根是 div[role=slider]（非 labelable），
// FormItem 的 <label> 无法关联它 → 命中扫描时 label 降级为 span
(Rate as unknown as Record<string, unknown>)[GROUP_CONTROL_FLAG] = true;
