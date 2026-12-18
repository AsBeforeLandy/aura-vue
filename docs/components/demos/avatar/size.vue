<script setup lang="ts">
import { Avatar } from '@aura-vue/components';
</script>

<template>
  <div class="demo avatar-row">
    <Avatar size="sm" variant="primary">张</Avatar>
    <Avatar size="md" variant="primary">张</Avatar>
    <Avatar size="lg" variant="primary">张</Avatar>
    <Avatar :size="48" variant="primary">张</Avatar>
    <Avatar size="md" shape="square">方</Avatar>
  </div>
</template>

<style scoped>
.avatar-row {
  display: flex;
  gap: 12px;
  align-items: center;
}
</style>
