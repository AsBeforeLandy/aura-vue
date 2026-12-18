<script setup lang="ts">
import { Button, Result } from '@aura-vue/components';
</script>

<template>
  <div class="demo">
    <Result status="warning" title="存在待确认项" subtitle="请检查后继续提交">
      <template #extra>
        <Button variant="primary">返回修改</Button>
        <Button>再次提交</Button>
      </template>
      <div class="content">children 内容区默认左对齐，适合放明细清单。</div>
    </Result>
  </div>
</template>

<style scoped>
.content {
  font-size: 13px;
  color: var(--vp-c-text-2, #666);
}
</style>
