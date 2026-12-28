<script setup lang="ts">
import { ref } from 'vue';
import { Menu } from '@aura-vue/components';

const selected = ref('dashboard');

const items = [
  { key: 'dashboard', label: '仪表盘', icon: '▦' },
  {
    key: 'users',
    label: '用户管理',
    icon: '⚇',
    children: [
      { key: 'users-list', label: '用户列表' },
      { key: 'users-roles', label: '角色权限' },
    ],
  },
  { key: 'settings', label: '系统设置', icon: '⚙', disabled: true },
];
</script>

<template>
  <div class="demo">
    <Menu
      v-model:selected-key="selected"
      :items="items"
      width="224"
      aria-label="主导航"
    />
    <p class="tip">当前选中：{{ selected }}</p>
  </div>
</template>

<style scoped>
.tip {
  margin-top: 8px;
  font-size: 13px;
  color: var(--vp-c-text-2, #666);
}
</style>
