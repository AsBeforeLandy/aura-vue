<template>
  <div
    :class="cls"
    role="radiogroup"
    :aria-labelledby="label ? groupId : undefined"
    @keydown="onKeydown"
  >
    <span v-if="label" :id="groupId" class="aura-visually-hidden">{{
      label
    }}</span>
    <slot />
  </div>
</template>

<script setup lang="ts">
import { computed, inject, onBeforeUnmount, provide, ref, useId } from 'vue';
import { classNames, prefixCls } from '@aura-vue/shared';
import { useControllable } from '../composables/use-controllable';
import { formItemHookKey } from '../form/context';
import { radioGroupKey, type RadioItem } from './context';
import { radioGroupProps, type RadioGroupEmits } from './types';
import './style/index.less';

defineOptions({ name: 'ARadioGroup' });

const props = defineProps(radioGroupProps);
const emit = defineEmits<RadioGroupEmits>();

const model = useControllable<string | number>(props, emit);
/** 处于 FormItem 内时自动接入表单校验（change 型） */
const formItemHook = inject(formItemHookKey, null);

const cls = computed(() =>
  classNames(
    prefixCls('radio-group'),
    props.vertical && prefixCls('radio-group--vertical'),
  ),
);

/** 未传 name 时生成内部递增 name（模块级计数器），避免多组原生互斥串扰 */
let nameSeq = 0;
const fallbackName = `aura-radio-group-${++nameSeq}`;
const resolvedName = computed(() => props.name ?? fallbackName);

const groupId = `aura-radio-group-label-${useId()}`;

// ── 选项注册表 ──
// Radio 在 setup 同步注册（先于其首次渲染），保证首帧 tabindex 计算正确。
const items = ref<RadioItem[]>([]);
const inputs = new Map<string | number, HTMLInputElement>();

function registerItem(item: RadioItem) {
  items.value.push(item);
}

function unregisterItem(item: RadioItem) {
  const idx = items.value.indexOf(item);
  if (idx !== -1) items.value.splice(idx, 1);
}

function registerInput(value: string | number, el: HTMLInputElement) {
  inputs.set(value, el);
}

function unregisterInput(value: string | number) {
  inputs.delete(value);
}

// ── roving tabindex ──
// 有选中 → 选中项锚定；无选中 → 第一个可用项（对齐库内
// 「默认取第一个可用项」惯例）；全禁用（组级或全部单项禁用）→
// undefined（整组键盘不可达）。
const availableItems = computed(() => items.value.filter((i) => !i.disabled));

const activeValue = computed(() => {
  if (props.disabled || availableItems.value.length === 0) return undefined;
  if (model.value !== undefined) return model.value;
  return availableItems.value[0]?.value;
});

// ── 选择 ──
function onSelect(value: string | number) {
  model.value = value;
  formItemHook?.onControlChange();
  emit('change', value);
}

// ── 键盘导航 ──
// 方向键显式实现（不依赖原生 radio 键盘行为）：受控模式下原生行为
// 先改 DOM 再等父层回填，时序不确定且不可测；显式 keydown +
// preventDefault 让「键盘 ≡ 点击」走同一条 emit 路径。

const ARROW_KEYS = ['ArrowUp', 'ArrowLeft', 'ArrowDown', 'ArrowRight'];

function onKeydown(evt: KeyboardEvent) {
  if (!ARROW_KEYS.includes(evt.key)) return;
  const target = evt.target as HTMLInputElement;
  const current = target.dataset.value;
  if (current === undefined) return;
  evt.preventDefault();

  const all = items.value;
  const idx = all.findIndex((i) => String(i.value) === current);
  if (idx === -1) return;

  const dir = evt.key === 'ArrowDown' || evt.key === 'ArrowRight' ? 1 : -1;
  const n = all.length;
  // 沿方向找下一个可用项（双向环绕、跳过禁用）
  let next: RadioItem | undefined;
  for (let step = 1; step <= n; step++) {
    const candidate = all[(idx + ((dir * step) % n) + n) % n];
    if (!candidate.disabled) {
      next = candidate;
      break;
    }
  }
  // 环绕一圈回到自己（唯一可用项）或全禁用：不动作
  if (!next || String(next.value) === current) return;

  onSelect(next.value);
  inputs.get(next.value)?.focus();
}

onBeforeUnmount(() => {
  inputs.clear();
});

provide(radioGroupKey, {
  value: computed(() => model.value),
  disabled: computed(() => props.disabled),
  name: resolvedName,
  activeValue,
  onSelect,
  registerItem,
  unregisterItem,
  registerInput,
  unregisterInput,
});
</script>
