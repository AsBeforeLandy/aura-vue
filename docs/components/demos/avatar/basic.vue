<script setup lang="ts">
import { Avatar } from '@aura-vue/components';
</script>

<template>
  <div class="demo avatar-row">
    <Avatar alt="张三" src="https://i.pravatar.cc/64?img=12" />
    <Avatar>李</Avatar>
    <Avatar variant="primary">王</Avatar>
    <Avatar>
      <template #icon>
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
        >
          <circle cx="12" cy="8" r="4" />
          <path d="M4 20c1.5-3.5 4.5-5 8-5s6.5 1.5 8 5" />
        </svg>
      </template>
    </Avatar>
  </div>
</template>

<style scoped>
.avatar-row {
  display: flex;
  gap: 12px;
  align-items: center;
}
</style>
