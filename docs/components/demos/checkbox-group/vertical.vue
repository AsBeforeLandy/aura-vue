<script setup lang="ts">
import { ref } from 'vue';
import { CheckboxGroup } from '@aura-vue/components';

const checked = ref(['read']);
const options = [
  { label: '查看', value: 'read' },
  { label: '编辑', value: 'edit' },
  { label: '删除（组级禁用演示）', value: 'delete' },
];
</script>

<template>
  <div class="demo">
    <CheckboxGroup
      v-model="checked"
      :options="options"
      vertical
      label="权限"
      disabled
    />
    <p class="tip">竖排行距 8px（密度优先）；组级禁用逐项呈现禁用态</p>
  </div>
</template>

<style scoped>
.tip {
  margin-top: 8px;
  font-size: 13px;
  color: var(--vp-c-text-2, #666);
}
</style>
