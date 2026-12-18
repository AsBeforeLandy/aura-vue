<script setup lang="ts">
import { BadgeRibbon } from '@aura-vue/components';
</script>

<template>
  <div class="demo ribbon-row">
    <BadgeRibbon text="NEW" class="ribbon-box">默认 end（右上）</BadgeRibbon>
    <BadgeRibbon
      text="推荐"
      placement="start"
      variant="success"
      class="ribbon-box"
      >start（左上）</BadgeRibbon
    >
    <BadgeRibbon text="限时" variant="warning" class="ribbon-box"
      >warning 深字</BadgeRibbon
    >
  </div>
</template>

<style scoped>
.ribbon-row {
  display: flex;
  gap: 16px;
}
.ribbon-box {
  width: 140px;
  height: 88px;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 1px solid #e5e5e5;
  border-radius: 6px;
  font-size: 13px;
}
</style>
