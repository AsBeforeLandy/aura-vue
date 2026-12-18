<template>
  <div
    :class="cls"
    role="slider"
    :tabindex="disabled ? undefined : 0"
    :aria-label="ariaLabel"
    :aria-valuenow="ariaState.valuenow"
    :aria-valuemin="ariaState.valuemin"
    :aria-valuemax="ariaState.valuemax"
    :aria-valuetext="ariaState.valuetext"
    aria-orientation="horizontal"
    :aria-disabled="ariaState.disabled"
    :aria-readonly="ariaState.readonly"
    :aria-invalid="ariaState.invalid"
    :aria-describedby="ariaState.describedby"
    @keydown="onKeydown"
    @mouseleave="onLeave"
  >
    <span
      v-for="i in starIndexes"
      :key="i"
      :class="starCls(i)"
      aria-hidden="true"
      @click="onStarClick(i, $event)"
      @mouseenter="onStarHover(i)"
    >
      <svg :class="prefixCls('rate-star-empty')" viewBox="0 0 24 24">
        <path :d="STAR_PATH" />
      </svg>
      <svg
        v-if="starState(i) !== 'empty'"
        :class="prefixCls('rate-star-fill')"
        viewBox="0 0 24 24"
      >
        <path :d="STAR_PATH" />
      </svg>
    </span>
  </div>
</template>

<script setup lang="ts">
import { computed, inject, ref } from 'vue';
import { classNames, prefixCls } from '@aura-vue/shared';
import { formItemHookKey } from '../form/context';
import {
  rateGeometry,
  rateProps,
  snapRateValue,
  type RateEmits,
} from './types';
import './style/index.less';

defineOptions({ name: 'ARate' });

const props = defineProps(rateProps);
const emit = defineEmits<RateEmits>();

/** 五角星路径（viewBox 24） */
const STAR_PATH =
  'M12 2.5 L14.9 8.6 L21.5 9.5 L16.7 14.1 L17.9 20.7 L12 17.5 L6.1 20.7 L7.3 14.1 L2.5 9.5 L9.1 8.6 Z';

/** 处于 FormItem 内时接入校验（aria-invalid / aria-describedby） */
const formItemHook = inject(formItemHookKey, null);

// ── 双轨 value / defaultValue（内联 computed——事件名 update:value 与
//   useControllable 固定签名不同构，写法对齐 Checkbox 半选）──

const innerValue = ref<number>(props.defaultValue ?? 0);
const model = computed<number>({
  get: () => (props.value !== undefined ? props.value : innerValue.value),
  set: (v) => {
    innerValue.value = v;
    emit('update:value', v);
  },
});

/** 展示的提交值：渲染前 clamp + step 对齐（非法入参修正后再输出 aria） */
const finalValue = computed(() =>
  snapRateValue(model.value, props.count, props.allowHalf, props.allowClear),
);

/** hover 预览（仅视觉，永不写 model、不改 aria 值） */
const hoverPreview = ref<number | null>(null);
const displayValue = computed(() => hoverPreview.value ?? finalValue.value);

const starIndexes = computed(() =>
  Array.from({ length: Math.max(0, Math.floor(props.count)) }, (_, i) => i + 1),
);

type StarState = 'full' | 'half' | 'empty';

function starState(index: number): StarState {
  const v = displayValue.value;
  if (v >= index) return 'full';
  if (props.allowHalf && v >= index - 0.5) return 'half';
  return 'empty';
}

function starCls(index: number) {
  return classNames(
    prefixCls('rate-star'),
    prefixCls(`rate-star--${starState(index)}`),
  );
}

const cls = computed(() =>
  classNames(
    prefixCls('rate'),
    props.size === 'sm' && prefixCls('rate--sm'),
    props.size === 'md' && prefixCls('rate--md'),
    props.size === 'lg' && prefixCls('rate--lg'),
    props.disabled && prefixCls('rate--disabled'),
    props.readonly && prefixCls('rate--readonly'),
  ),
);

// ── slider ARIA 全表 ──

// 未提供可访问名称 → dev warn（不出现无名 slider）
if (props.ariaLabel === undefined) {
  console.warn(
    '[AuraVue] Rate: 建议提供 aria-label（或 aria-labelledby）为滑块命名',
  );
}

const ariaState = computed(() => {
  const g = rateGeometry(props.count, props.allowHalf, props.allowClear);
  const f = finalValue.value;
  return {
    valuenow: String(f),
    valuemin: String(g.min),
    valuemax: String(g.max),
    valuetext: f === 0 ? '未评分' : `${f} 星`,
    disabled: props.disabled || undefined,
    readonly: props.readonly || undefined,
    invalid: formItemHook?.hasError || undefined,
    describedby: formItemHook?.hasError ? formItemHook.errorId : undefined,
  };
});

// ── 提交 ──

function commit(next: number) {
  if (next === finalValue.value) return;
  model.value = next;
  emit('change', next);
}

function onStarClick(index: number, evt?: MouseEvent) {
  if (props.disabled || props.readonly) return;
  let target = index;
  if (props.allowHalf && evt) {
    const el = evt.currentTarget as HTMLElement | null;
    const rect = el?.getBoundingClientRect();
    if (rect && rect.width > 0) {
      target = evt.clientX - rect.left < rect.width / 2 ? index - 0.5 : index;
    }
  }
  target = snapRateValue(
    target,
    props.count,
    props.allowHalf,
    props.allowClear,
  );
  // allowClear：点击当前已选值 → 清空 0
  if (props.allowClear && target === finalValue.value) {
    target = 0;
  }
  commit(target);
}

function onStarHover(index: number) {
  if (props.disabled || props.readonly) return;
  const v = snapRateValue(
    index,
    props.count,
    props.allowHalf,
    props.allowClear,
  );
  if (hoverPreview.value !== v) {
    hoverPreview.value = v;
    emit('hover-change', v);
  }
}

function onLeave() {
  if (hoverPreview.value !== null) {
    hoverPreview.value = null;
    emit('hover-change', null);
  }
}

// ── 键盘：←→↑↓ 步进（clamp + step 对齐）、Home→min、End→max ──

const NAV_KEYS = [
  'ArrowLeft',
  'ArrowRight',
  'ArrowUp',
  'ArrowDown',
  'Home',
  'End',
];

function onKeydown(evt: KeyboardEvent) {
  if (props.disabled) return;
  if (!NAV_KEYS.includes(evt.key)) return;
  evt.preventDefault();
  if (props.readonly) return;

  const { step, min, max } = rateGeometry(
    props.count,
    props.allowHalf,
    props.allowClear,
  );
  let next = finalValue.value;
  switch (evt.key) {
    case 'ArrowRight':
    case 'ArrowUp':
      next = finalValue.value + step;
      break;
    case 'ArrowLeft':
    case 'ArrowDown':
      next = finalValue.value - step;
      break;
    case 'Home':
      next = min;
      break;
    case 'End':
      next = max;
      break;
  }
  commit(snapRateValue(next, props.count, props.allowHalf, props.allowClear));
}
</script>
