<script setup lang="ts">
import { ref } from 'vue';
import { Pagination } from '@aura-vue/components';

const current = ref(1);
</script>

<template>
  <div class="demo">
    <Pagination
      v-model:current="current"
      :total="120"
      size="sm"
      show-size-changer
    />
    <p class="tip">sm：28px 高 / 12px 字号，服务紧凑表格场景</p>
  </div>
</template>

<style scoped>
.tip {
  margin-top: 8px;
  font-size: 13px;
  color: var(--vp-c-text-2, #666);
}
</style>
