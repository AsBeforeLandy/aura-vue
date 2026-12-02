<script setup lang="ts">
import { ref } from 'vue';
import { Radio, RadioGroup } from '@aura-vue/components';

const value = ref('b');
</script>

<template>
  <div class="aura-radio-demo">
    <RadioGroup v-model="value" label="库存状态">
      <Radio value="a" disabled label="缺货（该项禁用）" />
      <Radio value="b" label="现货" />
      <Radio value="c" label="预售" />
    </RadioGroup>
    <p class="aura-tip">组内单项禁用：方向键导航会跳过它</p>
  </div>
</template>

<style scoped>
.aura-tip {
  margin-top: 8px;
  font-size: 13px;
  color: var(--vp-c-text-2, #666);
}
</style>
