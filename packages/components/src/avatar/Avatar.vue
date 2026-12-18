<template>
  <span :class="cls" :style="style" :aria-label="rootAriaLabel">
    <img
      v-if="showImg"
      :class="prefixCls('avatar-img')"
      :src="src"
      :alt="resolvedAlt"
      decoding="async"
      @error="onError"
    />
    <template v-else>
      <slot />
      <span
        v-if="!$slots.default && $slots.icon"
        :class="prefixCls('avatar-icon')"
        aria-hidden="true"
      >
        <slot name="icon" />
      </span>
    </template>
  </span>
</template>

<script setup lang="ts">
import { computed, ref, useSlots, watch } from 'vue';
import { classNames, prefixCls } from '@aura-vue/shared';
import { avatarProps } from './types';
import './style/index.less';

defineOptions({ name: 'AAvatar' });

const props = defineProps(avatarProps);

const slots = useSlots();

/** 图片加载失败 → 移除 img 节点回退到内容（换 src 时重置重试） */
const imgFailed = ref(false);
watch(
  () => props.src,
  () => {
    imgFailed.value = false;
  },
);

/** 空 src 不渲染 img（避免 broken-image 闪断） */
const showImg = computed(() => Boolean(props.src) && !imgFailed.value);

function onError() {
  imgFailed.value = true;
}

/** 默认插槽的纯文本 initials（用于 alt 推断与「文本可读」判定） */
const slotText = computed(() => {
  const vn = slots.default?.()[0];
  if (vn && typeof vn.children === 'string') return vn.children.trim();
  return '';
});

/** alt 推断：显式 alt → 纯文本 children → 空串 */
const resolvedAlt = computed(() => {
  if (props.alt !== undefined) return props.alt;
  return slotText.value;
});

/**
 * 图片模式：img 的 alt 承担名称，根不再加 aria-label。
 * 回退模式：文本 initials 天然可读（不重复 aria-label）；icon/空回退
 * 无文本 → 根 aria-label = alt 兜底「头像」，保证读屏仍能获知身份。
 */
const rootAriaLabel = computed(() => {
  if (showImg.value) return undefined;
  if (slotText.value) return undefined;
  return resolvedAlt.value || '头像';
});

const isPresetSize = computed(
  () => props.size === 'sm' || props.size === 'md' || props.size === 'lg',
);

const cls = computed(() =>
  classNames(
    prefixCls('avatar'),
    prefixCls(`avatar--${props.shape}`),
    props.variant === 'primary' && prefixCls('avatar--primary'),
    isPresetSize.value && prefixCls(`avatar--${props.size}`),
  ),
);

/** 数字自定义尺寸：inline CSS 变量驱动尺寸与字号 clamp */
const style = computed(() =>
  isPresetSize.value
    ? undefined
    : ({ '--avatar-size': `${props.size}px` } as Record<string, string>),
);
</script>
