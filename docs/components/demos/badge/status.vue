<script setup lang="ts">
import { Badge } from '@aura-vue/components';
</script>

<template>
  <div class="demo">
    <div class="status-grid">
      <Badge status="success" text="成功" />
      <Badge status="processing" text="处理中" />
      <Badge status="error" text="失败" />
      <Badge status="warning" text="警告" />
      <Badge status="default" text="默认" />
    </div>
    <p class="tip">processing 带脉冲动画；prefers-reduced-motion 下动画关闭</p>
  </div>
</template>

<style scoped>
.status-grid {
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.tip {
  margin-top: 8px;
  font-size: 13px;
  color: var(--vp-c-text-2, #666);
}
</style>
