<script setup lang="ts">
import { Card } from '@aura-vue/components';
</script>

<template>
  <div class="demo">
    <Card title="卡片标题">
      <template #extra>
        <a href="javascript:;" class="more">更多</a>
      </template>
      <p>卡片内容区域，承载说明文字。</p>
    </Card>
  </div>
</template>

<style scoped>
.more {
  color: inherit;
  text-decoration: none;
}
</style>
