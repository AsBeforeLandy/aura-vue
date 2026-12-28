<script setup lang="ts">
import { ref } from 'vue';
import { Menu } from '@aura-vue/components';

const selected = ref('');
const openKeys = ref([]);

const items = [
  {
    key: 'content',
    label: '内容管理',
    icon: '▤',
    children: [
      { key: 'articles', label: '文章' },
      { key: 'comments', label: '评论' },
    ],
  },
  {
    key: 'system',
    label: '系统设置',
    icon: '⚙',
    children: [
      { key: 'logs', label: '日志' },
      { key: 'keys', label: '密钥' },
    ],
  },
];
</script>

<template>
  <div class="demo">
    <Menu
      v-model:selected-key="selected"
      v-model:open-keys="openKeys"
      :items="items"
      aria-label="管理菜单"
    />
    <p class="tip">openKeys：{{ openKeys.join(', ') || '（空）' }}</p>
  </div>
</template>

<style scoped>
.tip {
  margin-top: 8px;
  font-size: 13px;
  color: var(--vp-c-text-2, #666);
}
</style>
