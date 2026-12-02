<script setup lang="ts">
import { ref } from 'vue';
import { Radio, RadioGroup } from '@aura-vue/components';

const value = ref('a');
</script>

<template>
  <div class="aura-radio-demo">
    <RadioGroup v-model="value" label="配送时间" vertical>
      <Radio value="a" label="不限" />
      <Radio value="b" label="工作日" />
      <Radio value="c" label="周末" />
    </RadioGroup>
  </div>
</template>
