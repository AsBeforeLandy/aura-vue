<script setup lang="ts">
import { ref } from 'vue';
import { Textarea } from '@aura-vue/components';

const value = ref(
  '高度随内容增长（autoSize），超过可视范围后内部滚动，无动画抖动。',
);
</script>

<template>
  <div class="aura-textarea-demo">
    <Textarea v-model="value" auto-size placeholder="内容越多，框越高" />
  </div>
</template>
