import type { InjectionKey, Ref } from 'vue';

/**
 * CheckboxGroup 提供给内部 Checkbox 的组上下文。
 *
 * 组员身份判定：组树内**且带 value** 的 Checkbox 才是组员
 * （value 缺失——如组内置 check-all——按独立模式运行，
 * 由组用受控 props 驱动，不进组值集合）。
 */
export interface CheckboxGroupContext {
  /** 组级禁用（级联到全部子项） */
  disabled: Ref<boolean>;
  /** 组值中是否包含该项 */
  isIncluded(value: string | number): boolean;
  /**
   * 切换某项选中状态（组 emit 点）：算新数组 → emit update:modelValue /
   * change → onControlChange 触发 FormItem change 校验（组级统一，子项不重复触发）。
   */
  onToggle(value: string | number, checked: boolean): void;
}

export const checkboxGroupKey: InjectionKey<CheckboxGroupContext> = Symbol(
  'aura-checkbox-group',
);
