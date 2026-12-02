<script setup lang="ts">
import { computed, ref } from 'vue';
import { Checkbox } from '@aura-vue/components';

const options = ['苹果', '香蕉', '橘子'];
const checkedList = ref<string[]>(['苹果']);

const allChecked = computed(() => checkedList.value.length === options.length);
const isIndeterminate = computed(
  () =>
    checkedList.value.length > 0 && checkedList.value.length < options.length,
);

function onCheckAll(val: boolean) {
  checkedList.value = val ? [...options] : [];
}
</script>

<template>
  <div class="aura-checkbox-demo">
    <Checkbox
      :model-value="allChecked"
      :indeterminate="isIndeterminate"
      label="全选"
      @update:model-value="onCheckAll"
    />
    <div class="aura-checkbox-demo-group">
      <Checkbox
        v-for="opt in options"
        :key="opt"
        :model-value="checkedList.includes(opt)"
        :label="opt"
        @update:model-value="
          (v) =>
            (checkedList = v
              ? [...checkedList, opt]
              : checkedList.filter((i) => i !== opt))
        "
      />
    </div>
    <p class="aura-tip">已选：{{ checkedList.join('、') || '（无）' }}</p>
  </div>
</template>

<style scoped>
.aura-checkbox-demo-group {
  margin-top: 8px;
  display: flex;
  gap: 16px;
}

.aura-tip {
  margin-top: 8px;
  font-size: 13px;
  color: var(--vp-c-text-2, #666);
}
</style>
