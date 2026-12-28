<script setup lang="ts">
import { ref } from 'vue';
import { Menu } from '@aura-vue/components';

const selected = ref('about');

const items = [
  { key: 'about', label: '关于', icon: 'ℹ', href: 'javascript:;' },
  { key: 'docs', label: '文档', icon: '▤', href: 'javascript:;' },
  { key: 'sep', type: 'divider' },
  {
    key: 'grp',
    type: 'group',
    label: '危险操作',
    children: [{ key: 'remove', label: '删除账户', danger: true }],
  },
];
</script>

<template>
  <div class="demo">
    <Menu
      v-model:selected-key="selected"
      :items="items"
      width="200"
      aria-label="账户菜单"
    />
  </div>
</template>
