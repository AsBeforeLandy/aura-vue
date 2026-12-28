<script setup lang="ts">
import { ref } from 'vue';
import { Menu } from '@aura-vue/components';

const selected = ref('dashboard');
const collapsed = ref(false);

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
  {
    key: 'reports',
    label: '报表',
    icon: '◫',
    children: [{ key: 'reports-daily', label: '日报' }],
  },
];
</script>

<template>
  <div class="demo">
    <Menu
      v-model:selected-key="selected"
      v-model:collapsed="collapsed"
      :items="items"
      mode="inline"
      collapsible
      aria-label="侧边导航"
    />
  </div>
</template>
