<script setup lang="ts">
import { ref } from 'vue';
import { CheckboxGroup, Checkbox } from '@aura-vue/components';

const checked = ref(['apple']);
</script>

<template>
  <div class="demo">
    <CheckboxGroup v-model="checked" check-all>
      <Checkbox value="apple" label="苹果" />
      <Checkbox value="banana" label="香蕉" />
      <Checkbox value="orange" label="橘子" />
    </CheckboxGroup>
    <p class="tip">半选与全选自动派生；disabled 项的选中状态不受全选影响</p>
  </div>
</template>

<style scoped>
.tip {
  margin-top: 8px;
  font-size: 13px;
  color: var(--vp-c-text-2, #666);
}
</style>
