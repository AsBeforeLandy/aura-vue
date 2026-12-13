<script setup lang="ts">
import { ref } from 'vue';
import { Pagination } from '@aura-vue/components';

const current = ref(2);
</script>

<template>
  <div class="demo">
    <Pagination v-model:current="current" :total="120" :page-size="10">
      <template #total="{ total, range }">
        第 {{ range[0] }}-{{ range[1] }} 条 / 共 {{ total }} 条
      </template>
    </Pagination>
  </div>
</template>
