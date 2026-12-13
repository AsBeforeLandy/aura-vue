<script setup lang="ts">
import { ref } from 'vue';
import { Pagination } from '@aura-vue/components';

const current = ref(1);
</script>

<template>
  <div class="demo">
    <Pagination v-model:current="current" :total="120" />
    <p class="tip">当前页：{{ current }}（7 页以上出现省略号折叠）</p>
  </div>
</template>

<style scoped>
.tip {
  margin-top: 8px;
  font-size: 13px;
  color: var(--vp-c-text-2, #666);
}
</style>
