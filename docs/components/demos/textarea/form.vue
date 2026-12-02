<script setup lang="ts">
import { reactive, ref } from 'vue';
import { Form, FormItem, Textarea } from '@aura-vue/components';

const model = reactive({ bio: '' });
const formRef = ref();

async function onSubmit() {
  await formRef.value?.validate();
}
</script>

<template>
  <div class="aura-textarea-demo">
    <Form ref="formRef" :model="model">
      <FormItem
        label="个人简介"
        prop="bio"
        :rules="[
          { required: true, message: '请填写简介' },
          { max: 50, message: '不超过 50 字' },
        ]"
      >
        <Textarea
          v-model="model.bio"
          :maxlength="50"
          show-count
          placeholder="介绍一下自己（失焦触发校验）"
        />
      </FormItem>
    </Form>
    <button class="aura-textarea-demo-btn" @click="onSubmit">提交校验</button>
    <p class="aura-tip">校验失败时错误文案经 aria-describedby 与字段关联</p>
  </div>
</template>

<style scoped>
.aura-textarea-demo-btn {
  margin-top: 8px;
  padding: 4px 12px;
  border: 1px solid var(--vp-c-border, #d9d9d9);
  border-radius: 6px;
  background: transparent;
  cursor: pointer;
  font-size: 13px;
}

.aura-tip {
  margin-top: 8px;
  font-size: 13px;
  color: var(--vp-c-text-2, #666);
}
</style>
