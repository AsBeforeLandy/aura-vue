<script setup lang="ts">
import { Card } from '@aura-vue/components';
</script>

<template>
  <div class="demo card-row">
    <Card title="default" variant="default" class="c">边框 + 白底</Card>
    <Card title="outlined" variant="outlined" class="c">边框 + 透明底</Card>
    <Card title="elevated" variant="elevated" class="c">无边框 + 阴影</Card>
    <Card title="hoverable" hoverable class="c">悬浮阴影</Card>
  </div>
</template>

<style scoped>
.card-row {
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
}
.c {
  width: 180px;
}
</style>
