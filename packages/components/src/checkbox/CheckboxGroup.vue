<template>
  <div
    :class="cls"
    role="group"
    :aria-labelledby="label ? groupId : undefined"
    :aria-invalid="formItemHook?.hasError || undefined"
    :aria-describedby="
      formItemHook?.hasError ? formItemHook.errorId : undefined
    "
  >
    <span v-if="label" :id="groupId" class="aura-visually-hidden">{{
      label
    }}</span>
    <!-- check-all：组首成员；不带 value → Checkbox 按独立模式运行，
         由组以受控 props 驱动（选中/半选/禁用均为派生值） -->
    <Checkbox
      v-if="hasCheckAll"
      :model-value="checkAllChecked"
      :indeterminate="checkAllIndeterminate"
      :disabled="checkAllDisabled"
      :label="checkAllLabel"
      @change="onCheckAllChange"
    />
    <Checkbox
      v-for="opt in options"
      :key="opt.value"
      :value="opt.value"
      :label="opt.label"
      :disabled="opt.disabled"
    />
    <slot />
  </div>
</template>

<script setup lang="ts">
import { computed, inject, provide, useId, useSlots, type VNode } from 'vue';
import { Comment, Fragment } from 'vue';
import { classNames, prefixCls } from '@aura-vue/shared';
import { useControllable } from '../composables/use-controllable';
import { formItemHookKey } from '../form/context';
import Checkbox from './Checkbox.vue';
import { checkboxGroupKey } from './context';
import { checkboxGroupProps, type CheckboxGroupEmits } from './types';
import './style/index.less';

defineOptions({ name: 'ACheckboxGroup' });

const props = defineProps(checkboxGroupProps);
const emit = defineEmits<CheckboxGroupEmits>();

const model = useControllable<Array<string | number>>(props, emit);
/** 处于 FormItem 内时自动接入表单校验（change 型，组 emit 点统一触发） */
const formItemHook = inject(formItemHookKey, null);

const cls = computed(() =>
  classNames(
    prefixCls('checkbox-group'),
    props.vertical && prefixCls('checkbox-group--vertical'),
    props.disabled && prefixCls('checkbox-group--disabled'),
  ),
);

const groupId = `aura-checkbox-group-label-${useId()}`;

// ── 组值操作（组 emit 点）──

function isIncluded(value: string | number): boolean {
  return (model.value ?? []).includes(value);
}

function onToggle(value: string | number, checked: boolean) {
  const current = model.value ?? [];
  const next = checked
    ? [...current, value]
    : current.filter((v) => v !== value);
  model.value = next;
  formItemHook?.onControlChange();
  emit('change', next);
}

// ── slot 模式子项提取 ──
// 从默认插槽 vnode 直接提取子项（组 render 期间调用 slot 合法、首帧即正确）。
// 曾用过「子组件 setup 注册表」方案：注册晚于组首次渲染，check-all
// 派生首帧必空、滞后一帧才修正——已废弃。availableValues 在组渲染中
// 被读取，此时调用 slots.default() 收集的父作用域依赖会进入响应式追踪，
// slot 数据变化仍能正常驱动派生更新。

const slots = useSlots();

function collectSlotItems(
  nodes: (VNode | null | undefined)[],
  acc: Array<{ value: string | number; disabled: boolean }>,
): void {
  for (const vn of nodes) {
    if (!vn || vn.type === Comment) continue;
    if (vn.type === Fragment) {
      collectSlotItems((vn.children as VNode[]) ?? [], acc);
      continue;
    }
    const p = vn.props as {
      value?: string | number;
      disabled?: boolean;
    } | null;
    if (p && p.value !== undefined) {
      acc.push({ value: p.value, disabled: !!p.disabled });
    }
  }
}

// ── check-all 派生 ──
// 可用项集合：options 优先；options 为空（纯 slot 模式）时从插槽 vnode 提取。

const availableValues = computed<Array<string | number>>(() => {
  if (props.options.length) {
    return props.options.filter((o) => !o.disabled).map((o) => o.value);
  }
  const acc: Array<{ value: string | number; disabled: boolean }> = [];
  collectSlotItems(slots.default?.() ?? [], acc);
  return acc.filter((i) => !i.disabled).map((i) => i.value);
});

const checkAllState = computed<'all' | 'partial' | 'none'>(() => {
  const avail = availableValues.value;
  if (avail.length === 0) return 'none';
  const selectedCount = avail.filter((v) =>
    (model.value ?? []).includes(v),
  ).length;
  if (selectedCount === avail.length) return 'all';
  return selectedCount > 0 ? 'partial' : 'none';
});

const hasCheckAll = computed(
  () => props.checkAll !== undefined && props.checkAll !== false,
);
const checkAllLabel = computed(() =>
  typeof props.checkAll === 'object'
    ? (props.checkAll.label ?? '全选')
    : '全选',
);
const checkAllChecked = computed(() => checkAllState.value === 'all');
const checkAllIndeterminate = computed(() => checkAllState.value === 'partial');
// 可用项为空 → 自动禁用（ux 规范）；组级禁用 → 级联
const checkAllDisabled = computed(
  () => props.disabled || availableValues.value.length === 0,
);

/**
 * 点击 check-all：只增删**可用项**，disabled 项的选中状态不受影响
 * （组值中已含的 disabled 项值保留——ux 规范，避免静默篡改受控数据）。
 */
function onCheckAllChange(checked: boolean) {
  const avail = availableValues.value;
  const disabledValues = (model.value ?? []).filter((v) => !avail.includes(v));
  const next = checked
    ? [...new Set([...disabledValues, ...avail])]
    : disabledValues;
  model.value = next;
  formItemHook?.onControlChange();
  emit('change', next);
}

provide(checkboxGroupKey, {
  disabled: computed(() => props.disabled),
  isIncluded,
  onToggle,
});
</script>
