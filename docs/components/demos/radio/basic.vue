<script setup lang="ts">
import { ref } from 'vue';
import { Radio, RadioGroup } from '@aura-vue/components';

const value = ref('wx');
</script>

<template>
  <div class="aura-radio-demo">
    <RadioGroup v-model="value" label="支付方式">
      <Radio value="wx" label="微信支付" />
      <Radio value="ali" label="支付宝" />
      <Radio value="bank" label="银行卡" />
    </RadioGroup>
    <p class="aura-tip">当前值：{{ value }}</p>
  </div>
</template>

<style scoped>
.aura-tip {
  margin-top: 8px;
  font-size: 13px;
  color: var(--vp-c-text-2, #666);
}
</style>
