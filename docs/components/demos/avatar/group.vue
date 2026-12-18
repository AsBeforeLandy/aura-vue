<script setup lang="ts">
import { Avatar, AvatarGroup } from '@aura-vue/components';
</script>

<template>
  <div class="demo">
    <AvatarGroup :max-count="4" aria-label="项目成员">
      <Avatar alt="用户 1" src="https://i.pravatar.cc/64?img=1" />
      <Avatar alt="用户 2" src="https://i.pravatar.cc/64?img=2" />
      <Avatar alt="用户 3" src="https://i.pravatar.cc/64?img=3" />
      <Avatar>李</Avatar>
      <Avatar>王</Avatar>
      <Avatar>赵</Avatar>
    </AvatarGroup>
    <p class="tip">maxCount=4：前 4 个头像 + 「+2」尾项（aria「另有 2 位」）</p>
  </div>
</template>

<style scoped>
.tip {
  margin-top: 8px;
  font-size: 13px;
  color: var(--vp-c-text-2, #666);
}
</style>
