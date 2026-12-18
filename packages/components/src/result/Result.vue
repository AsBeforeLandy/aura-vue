<template>
  <div :class="cls">
    <div :class="prefixCls('result-icon')" aria-hidden="true">
      <slot name="icon">
        <span v-if="isNumeric" :class="prefixCls('result-numeric')">{{
          status
        }}</span>
        <svg
          v-else
          :class="prefixCls('result-glyph')"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
        >
          <template v-if="status === 'success'">
            <path d="M5.5 12.5 L10 17 L18.5 8" />
          </template>
          <template v-else-if="status === 'error'">
            <path d="M7 7 L17 17 M17 7 L7 17" />
          </template>
          <template v-else-if="status === 'warning'">
            <path d="M12 6.5 V13" />
            <circle cx="12" cy="17" r="1.3" fill="currentColor" stroke="none" />
          </template>
          <template v-else>
            <circle cx="12" cy="7" r="1.3" fill="currentColor" stroke="none" />
            <path d="M12 10.5 V17" />
          </template>
        </svg>
      </slot>
    </div>
    <component :is="titleTag" v-if="title" :class="prefixCls('result-title')">{{
      title
    }}</component>
    <div v-if="subtitle" :class="prefixCls('result-subtitle')">
      {{ subtitle }}
    </div>
    <div v-if="$slots.extra" :class="prefixCls('result-extra')">
      <slot name="extra" />
    </div>
    <div v-if="$slots.default" :class="prefixCls('result-content')">
      <slot />
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { classNames, prefixCls } from '@aura-vue/shared';
import { resultProps } from './types';
import './style/index.less';

defineOptions({ name: 'AResult' });

const props = defineProps(resultProps);

/** 数字型：纯数字字形（无图标、无圆环底） */
const NUMERIC_STATUSES: string[] = ['404', '403', '500'];
const isNumeric = computed(() => NUMERIC_STATUSES.includes(props.status));

const cls = computed(() =>
  classNames(prefixCls('result'), prefixCls(`result--${props.status}`)),
);

/** 标题渲染真实 heading 标签（1-6），级别随 titleLevel 切换 */
const titleTag = computed(() => `h${props.titleLevel}`);
</script>
