<script setup lang="ts">
import { ref } from 'vue';
import { Card } from '@aura-vue/components';

const active = ref('a');
const tabList = [
  { key: 'a', label: '详情' },
  { key: 'b', label: '规格' },
  { key: 'c', label: '禁用', disabled: true },
];
</script>

<template>
  <div class="demo">
    <Card v-model:active-tab-key="active" title="商品信息" :tab-list="tabList">
      <template #panel-a><p>详情内容（←→ 切换，跳过禁用项）</p></template>
      <template #panel-b><p>规格内容</p></template>
    </Card>
    <p class="tip">当前 tab：{{ active }}</p>
  </div>
</template>

<style scoped>
.tip {
  margin-top: 8px;
  font-size: 13px;
  color: var(--vp-c-text-2, #666);
}
</style>
