<script setup lang="ts">
import { Result } from '@aura-vue/components';
</script>

<template>
  <div class="demo result-row">
    <Result
      status="404"
      title="页面不存在"
      subtitle="你访问的页面可能已被移动或删除"
    />
    <Result status="403" title="无访问权限" subtitle="请联系管理员开通权限" />
  </div>
</template>

<style scoped>
.result-row {
  display: flex;
  flex-wrap: wrap;
}
.result-row > * {
  flex: 1 1 240px;
}
</style>
