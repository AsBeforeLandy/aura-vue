<script setup lang="ts">
import { ref } from 'vue';
import { Checkbox } from '@aura-vue/components';

const checked = ref(true);
</script>

<template>
  <div class="aura-checkbox-demo">
    <Checkbox :model-value="checked" disabled label="已选禁用（状态保留）" />
    <Checkbox disabled label="未选禁用" />
  </div>
</template>
