<script setup lang="ts">
import { ref } from 'vue';
import { Checkbox } from '@aura-vue/components';

const checked = ref(false);
</script>

<template>
  <div class="aura-checkbox-demo">
    <Checkbox v-model="checked" label="我已阅读并同意服务协议" />
    <p class="aura-tip">当前值：{{ checked }}</p>
  </div>
</template>

<style scoped>
.aura-tip {
  margin-top: 8px;
  font-size: 13px;
  color: var(--vp-c-text-2, #666);
}
</style>
