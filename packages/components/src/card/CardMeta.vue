<template>
  <div :class="prefixCls('card-meta')">
    <div v-if="$slots.avatar" :class="prefixCls('card-meta-avatar')">
      <slot name="avatar" />
    </div>
    <div :class="prefixCls('card-meta-content')">
      <div v-if="title || $slots.title" :class="prefixCls('card-meta-title')">
        <slot name="title">{{ title }}</slot>
      </div>
      <div
        v-if="description || $slots.description"
        :class="prefixCls('card-meta-description')"
      >
        <slot name="description">{{ description }}</slot>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { prefixCls } from '@aura-vue/shared';
import { cardMetaProps } from './types';
import './style/index.less';

defineOptions({ name: 'ACardMeta' });

defineProps(cardMetaProps);
</script>
