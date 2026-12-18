<script setup lang="ts">
import { ref } from 'vue';
import { Card } from '@aura-vue/components';

const loading = ref(true);
</script>

<template>
  <div class="demo">
    <Card title="加载中" :loading="loading">
      <p>加载完成后展示的内容。</p>
      <template #actions>
        <button type="button" @click="loading = false">结束加载</button>
        <button type="button">操作二</button>
      </template>
    </Card>
  </div>
</template>
