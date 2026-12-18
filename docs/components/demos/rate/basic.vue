<script setup lang="ts">
import { ref } from 'vue';
import { Rate } from '@aura-vue/components';

const value = ref(3);
</script>

<template>
  <div class="demo">
    <Rate v-model:value="value" aria-label="商品评分" />
    <p class="tip">当前评分：{{ value }}</p>
  </div>
</template>

<style scoped>
.tip {
  margin-top: 8px;
  font-size: 13px;
  color: var(--vp-c-text-2, #666);
}
</style>
