<script setup lang="ts">
import { Rate } from '@aura-vue/components';
</script>

<template>
  <div class="demo rate-col">
    <Rate :value="4" disabled aria-label="禁用评分" />
    <Rate :value="4" readonly aria-label="只读评分" />
    <Rate :default-value="2" allow-half aria-label="半星展示" />
  </div>
</template>

<style scoped>
.rate-col {
  display: flex;
  flex-direction: column;
  gap: 12px;
}
</style>
