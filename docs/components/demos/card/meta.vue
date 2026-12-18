<script setup lang="ts">
import { Avatar, Card, CardMeta, CardGrid } from '@aura-vue/components';
</script>

<template>
  <div class="demo">
    <Card>
      <CardMeta title="Aura Vue" description="Vue3 组件库">
        <template #avatar>
          <Avatar variant="primary">Au</Avatar>
        </template>
      </CardMeta>
    </Card>
    <Card>
      <CardGrid :columns="3">
        <div>网格一</div>
        <div>网格二</div>
        <div>网格三</div>
        <div>网格四</div>
        <div>网格五</div>
        <div>网格六</div>
      </CardGrid>
    </Card>
  </div>
</template>

<style scoped>
.demo {
  display: flex;
  flex-direction: column;
  gap: 12px;
  max-width: 480px;
}
</style>
