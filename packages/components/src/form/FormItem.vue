<template>
  <div :class="cls">
    <component
      :is="isGroup ? 'span' : 'label'"
      v-if="label || required"
      :class="prefixCls('form-item-label')"
    >
      <span
        v-if="required"
        :class="prefixCls('form-item-required')"
        aria-hidden="true"
        >*</span
      >
      {{ label }}
    </component>
    <div :class="prefixCls('form-item-control')">
      <slot />
      <div
        v-if="error"
        :id="errorId"
        :class="prefixCls('form-item-error')"
        role="alert"
      >
        {{ error }}
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import {
  computed,
  inject,
  onBeforeUnmount,
  onMounted,
  provide,
  ref,
  useId,
  useSlots,
} from 'vue';
import { classNames, prefixCls } from '@aura-vue/shared';
import {
  formContextKey,
  formItemHookKey,
  GROUP_CONTROL_FLAG,
  type FormItemContext,
} from './context';
import { validateValue } from './validator';
import { formItemProps } from './types';
import './style/index.less';

defineOptions({ name: 'AFormItem' });

const props = defineProps(formItemProps);

const form = inject(formContextKey, null);
const error = ref('');

/**
 * 错误提示节点的稳定 id，供控件 aria-describedby 关联：
 * - 有 prop 时用确定值（测试可直接断言指向）；
 * - 无 prop 时回退 useId（SSR hydration 安全）。
 * useId 必须在 setup 顶层同步求值（三元右侧会执行，不能放进 computed/懒调用）。
 */
const errorId = props.prop
  ? `aura-form-item-error-${props.prop}`
  : `aura-form-item-error-${useId()}`;

/**
 * 组型控件检测：扫描默认插槽 vnode，命中带 GROUP_CONTROL_FLAG 的
 * 组件（RadioGroup 等）时 label 降级为 span。
 * 在渲染期（computed 内）调用 slots.default() 是安全的。
 */
const slots = useSlots();
const isGroup = computed(() => {
  const children = slots.default?.() ?? [];
  return children.some(
    (vn) =>
      (vn.type as Record<string, unknown> | null)?.[GROUP_CONTROL_FLAG] ===
      true,
  );
});

const cls = computed(() =>
  classNames(
    prefixCls('form-item'),
    error.value && prefixCls('form-item--error'),
  ),
);

/**
 * 按触发时机过滤规则后校验：
 * - submit 触发全部规则
 * - change / blur 只触发对应 trigger 或未声明 trigger 的规则
 */
async function validate(
  trigger: 'change' | 'blur' | 'submit',
): Promise<string | null> {
  if (!form || !props.prop) return null;

  const rules = props.rules.filter(
    (rule) => trigger === 'submit' || !rule.trigger || rule.trigger === trigger,
  );
  if (rules.length === 0) return null;

  const err = await validateValue(form.model[props.prop], rules);
  error.value = err ?? '';
  return err;
}

function resetValidation() {
  error.value = '';
}

provide(formItemHookKey, {
  onControlChange: () => {
    void validate('change');
  },
  onControlBlur: () => {
    void validate('blur');
  },
  // getter 保持响应式：error 变化时控件侧 aria-invalid 跟随
  get hasError() {
    return !!error.value;
  },
  get errorId() {
    return errorId;
  },
});

const context: FormItemContext = {
  prop: props.prop,
  validate,
  resetValidation,
};

onMounted(() => form?.addItem(context));
onBeforeUnmount(() => form?.removeItem(context));

defineExpose({ validate, resetValidation });
</script>
