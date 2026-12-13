<script setup lang="ts">
import { ref } from 'vue';
import { CheckboxGroup } from '@aura-vue/components';

const checked = ref(['admin']);
const options = [
  { label: '管理员', value: 'admin' },
  { label: '编辑', value: 'editor' },
  { label: '访客（禁用）', value: 'guest', disabled: true },
];
</script>

<template>
  <div class="demo">
    <CheckboxGroup v-model="checked" :options="options" label="角色" />
    <p class="tip">当前值：{{ checked.join('、') || '（空）' }}</p>
  </div>
</template>

<style scoped>
.tip {
  margin-top: 8px;
  font-size: 13px;
  color: var(--vp-c-text-2, #666);
}
</style>
