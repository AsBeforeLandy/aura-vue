<script setup lang="ts">
import { ref } from 'vue';
import { Textarea } from '@aura-vue/components';

const value = ref('');
</script>

<template>
  <div class="aura-textarea-demo">
    <Textarea
      v-model="value"
      :maxlength="100"
      show-count
      placeholder="请输入反馈（最多 100 字）"
    />
    <p class="aura-tip">达到上限时计数变红，读屏用户会收到一次播报</p>
  </div>
</template>

<style scoped>
.aura-tip {
  margin-top: 8px;
  font-size: 13px;
  color: var(--vp-c-text-2, #666);
}
</style>
