<script setup lang="ts">
import { ref } from 'vue';
import { Pagination } from '@aura-vue/components';

const current = ref(3);
</script>

<template>
  <div class="demo">
    <Pagination v-model:current="current" :total="120" simple />
    <p class="tip">输入框常显当前页，回车 / 失焦提交；超范围自动 clamp</p>
  </div>
</template>

<style scoped>
.tip {
  margin-top: 8px;
  font-size: 13px;
  color: var(--vp-c-text-2, #666);
}
</style>
