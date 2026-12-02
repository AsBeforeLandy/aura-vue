import type { InjectionKey, Ref } from 'vue';

/** 注册到 RadioGroup 的选项快照 */
export interface RadioItem {
  value: string | number;
  /** 选项自身禁用（组级禁用由 isDisabled 计算级联，不进注册表） */
  disabled: boolean;
}

/** RadioGroup 提供给内部 Radio 的组上下文 */
export interface RadioGroupContext {
  /** 当前选中值（只读） */
  value: Ref<string | number | undefined>;
  /** 组级禁用 */
  disabled: Ref<boolean>;
  /** 解析后的原生 name（透传给每个 radio，同 name 互斥为兜底） */
  name: Ref<string>;
  /** roving tabindex 锚点：有选中 → 选中项；无选中 → 第一个可用项；全禁用 → undefined */
  activeValue: Ref<string | number | undefined>;
  /** 选中某项（emit 同点触发 FormItem change 校验） */
  onSelect(value: string | number): void;
  /** 选项注册表（注册顺序 = 声明顺序，供键盘环绕导航取序） */
  registerItem(item: RadioItem): void;
  unregisterItem(item: RadioItem): void;
  /** input 元素注册（方向键导航时调用 focus） */
  registerInput(value: string | number, el: HTMLInputElement): void;
  unregisterInput(value: string | number): void;
}

export const radioGroupKey: InjectionKey<RadioGroupContext> =
  Symbol('aura-radio-group');
