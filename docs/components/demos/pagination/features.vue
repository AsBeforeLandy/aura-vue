<script setup lang="ts">
import { ref } from 'vue';
import { Pagination } from '@aura-vue/components';

const current = ref(1);
const pageSize = ref(10);
</script>

<template>
  <div class="demo">
    <Pagination
      v-model:current="current"
      v-model:page-size="pageSize"
      :total="500"
      show-size-changer
      show-quick-jumper
    />
    <p class="tip">
      第 {{ current }} 页 · 每页 {{ pageSize }} 条（pageSize 变化时组件自动
      clamp 页码）
    </p>
  </div>
</template>

<style scoped>
.tip {
  margin-top: 8px;
  font-size: 13px;
  color: var(--vp-c-text-2, #666);
}
</style>
