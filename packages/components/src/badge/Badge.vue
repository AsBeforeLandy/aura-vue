<template>
  <span v-if="isStatus" :class="statusCls">
    <span :class="statusDotCls" aria-hidden="true" />
    <span v-if="text" :class="prefixCls('badge-status-text')">{{ text }}</span>
  </span>
  <span v-else :class="rootCls">
    <slot />
    <sup
      v-if="showBadge"
      :class="badgeCls"
      :style="badgeStyle"
      :aria-label="badgeAriaLabel"
      @animationend="popActive = false"
    >
      <slot name="count">{{ badgeText }}</slot>
    </sup>
  </span>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, ref, useSlots, watch } from 'vue';
import { classNames, prefixCls } from '@aura-vue/shared';
import { badgeProps, normalizeCount } from './types';
import './style/index.less';

defineOptions({ name: 'ABadge' });

const props = defineProps(badgeProps);

const slots = useSlots();

/** 状态点形态（status 优先级最高） */
const isStatus = computed(() => props.status !== undefined);

const statusCls = computed(() => prefixCls('badge-status'));

const statusDotCls = computed(() =>
  classNames(
    prefixCls('badge-status-dot'),
    prefixCls(`badge-status-dot--${props.status}`),
  ),
);

// ── 徽标形态 ──

const normalized = computed(() =>
  normalizeCount(props.count, props.overflowCount, props.showZero),
);

/** 自定义 count 插槽存在时以插槽文本为准（不套默认 aria 文案） */
const hasCountSlot = computed(() => Boolean(slots.count));

const showBadge = computed(
  () => props.dot || hasCountSlot.value || normalized.value !== null,
);

const badgeText = computed(() =>
  props.dot ? '' : (normalized.value?.text ?? ''),
);

const badgeAriaLabel = computed(() => {
  if (props.dot) return props.ariaLabel ?? '有未读';
  if (hasCountSlot.value) return props.ariaLabel; // 插槽文本为准：无覆盖不套默认
  return props.ariaLabel ?? normalized.value?.aria;
});

const rootCls = computed(() =>
  classNames(
    prefixCls('badge'),
    !slots.default && prefixCls('badge--standalone'),
  ),
);

const badgeCls = computed(() =>
  classNames(
    prefixCls('badge-sup'),
    props.dot && prefixCls('badge-sup--dot'),
    props.size === 'small' && prefixCls('badge-sup--small'),
    props.variant && prefixCls(`badge-sup--${props.variant}`),
    popActive.value && prefixCls('badge-sup--pop'),
  ),
);

const badgeStyle = computed(() => {
  if (!props.offset) return undefined;
  const [x, y] = props.offset;
  return {
    transform: `translate(calc(50% + ${x}px), calc(-50% + ${y}px))`,
  };
});

// ── 数字变化 pop（150ms 后移除；reduced-motion 下动画关闭但仍定时清理）──

const popActive = ref(false);
let popTimer: ReturnType<typeof setTimeout> | undefined;

watch(
  () => props.count,
  (next, prev) => {
    if (prev === undefined || next === undefined || next === prev) return;
    popActive.value = true;
    if (popTimer) clearTimeout(popTimer);
    popTimer = setTimeout(() => {
      popActive.value = false;
    }, 150);
  },
);

onBeforeUnmount(() => {
  if (popTimer) clearTimeout(popTimer);
});
</script>
