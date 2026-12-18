<script setup lang="ts">
import { Badge } from '@aura-vue/components';
</script>

<template>
  <div class="demo badge-row">
    <Badge :count="5">
      <span class="box">消息</span>
    </Badge>
    <Badge dot>
      <span class="box">通知</span>
    </Badge>
    <Badge :count="3" variant="success">
      <span class="box">成功</span>
    </Badge>
    <Badge :count="12" :offset="[4, 4]">
      <span class="box">偏移</span>
    </Badge>
  </div>
</template>

<style scoped>
.badge-row {
  display: flex;
  gap: 28px;
}
.box {
  display: inline-flex;
  width: 48px;
  height: 32px;
  align-items: center;
  justify-content: center;
  background: var(--vp-c-bg-soft, #f5f5f5);
  border-radius: 6px;
  font-size: 13px;
}
</style>
