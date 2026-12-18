<script setup lang="ts">
import { ref } from 'vue';
import { Rate } from '@aura-vue/components';

const value = ref(3.5);
</script>

<template>
  <div class="demo">
    <Rate v-model:value="value" allow-half aria-label="半星评分" />
    <p class="tip">allowHalf：键盘 ←→ 步进 0.5；点击星左半/右半选半星/整星</p>
  </div>
</template>

<style scoped>
.tip {
  margin-top: 8px;
  font-size: 13px;
  color: var(--vp-c-text-2, #666);
}
</style>
