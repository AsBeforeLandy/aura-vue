<template>
  <div :class="prefixCls('badge-ribbon')">
    <slot />
    <!-- DOM order：children 在前、飘带在后（placement 只改视觉左右） -->
    <span :class="bandCls" :style="bandStyle">{{ text }}</span>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { classNames, prefixCls } from '@aura-vue/shared';
import { badgeRibbonProps } from './types';
import './style/index.less';

defineOptions({ name: 'ABadgeRibbon' });

const props = defineProps(badgeRibbonProps);

const bandCls = computed(() =>
  classNames(
    prefixCls('badge-ribbon-band'),
    props.placement === 'start' && prefixCls('badge-ribbon-band--start'),
    !props.color && prefixCls(`badge-ribbon-band--${props.variant}`),
  ),
);

const bandStyle = computed(() =>
  props.color ? { background: props.color } : undefined,
);
</script>
