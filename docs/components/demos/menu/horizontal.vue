<script setup lang="ts">
import { ref } from 'vue';
import { Menu } from '@aura-vue/components';

const selected = ref('dashboard');

const items = [
  { key: 'dashboard', label: '仪表盘' },
  {
    key: 'users',
    label: '用户管理',
    children: [
      { key: 'users-list', label: '用户列表' },
      { key: 'users-roles', label: '角色权限' },
    ],
  },
  {
    key: 'reports',
    label: '报表',
    children: [{ key: 'reports-daily', label: '日报' }],
  },
];
</script>

<template>
  <div class="demo">
    <Menu
      v-model:selected-key="selected"
      :items="items"
      mode="horizontal"
      aria-label="顶部导航"
    />
  </div>
</template>
