<script setup lang="ts">
import { Badge } from '@aura-vue/components';
</script>

<template>
  <div class="demo badge-row">
    <Badge :count="120">
      <span class="box">99+</span>
    </Badge>
    <Badge :count="0" show-zero>
      <span class="box">显示 0</span>
    </Badge>
    <Badge :count="0">
      <span class="box">隐藏 0</span>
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
  width: 64px;
  height: 32px;
  align-items: center;
  justify-content: center;
  background: var(--vp-c-bg-soft, #f5f5f5);
  border-radius: 6px;
  font-size: 13px;
}
</style>
