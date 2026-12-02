import type { InjectionKey } from 'vue';

export type ValidateTrigger = 'change' | 'blur' | 'submit';

export interface FormItemContext {
  prop?: string;
  validate(trigger: ValidateTrigger): Promise<string | null>;
  resetValidation(): void;
}

export interface FormContext {
  model: Record<string, unknown>;
  addItem(item: FormItemContext): void;
  removeItem(item: FormItemContext): void;
}

/**
 * 表单项提供给内部控件（Input 等）的校验钩子。
 *
 * hasError / errorId 供控件侧落 aria-invalid 与 aria-describedby：
 * - hasError 为 true 时控件输出 aria-invalid="true"（无错误时不输出属性）；
 * - errorId 指向 FormItem 内错误提示节点，控件以 aria-describedby 关联，
 *   让读屏用户重读字段时能把「字段」与「错误文案」关联起来
 *   （role="alert" 只解决宣告，describedby 才解决关联）。
 */
export interface FormItemHook {
  onControlChange(): void;
  onControlBlur(): void;
  readonly hasError: boolean;
  readonly errorId: string;
}

/**
 * 组型控件（RadioGroup）在组件定义对象上挂载的静态标志。
 *
 * provide/inject 无法用于此场景：控件是 FormItem 的插槽后代，
 * 它 provide 的内容只能向更深的后代流动，FormItem 收不到。
 * 因此改用「插槽内容检测」：FormItem 扫描默认插槽的 vnode，
 * 命中带此标志的组件时把 label 从 <label> 降级为 <span>，
 * 避免单个 <label> 包裹多个 radio 的无效 HTML
 * （label 只关联第一个 labelable 后代）。
 */
export const GROUP_CONTROL_FLAG = '__auraGroupControl' as const;

export const formContextKey: InjectionKey<FormContext> =
  Symbol('aura-form-context');
export const formItemHookKey: InjectionKey<FormItemHook> = Symbol(
  'aura-form-item-hook',
);
