<template>
  <label :class="cls">
    <input
      ref="inputRef"
      type="checkbox"
      :class="[prefixCls('checkbox-input'), 'aura-visually-hidden']"
      :checked="!!model"
      :disabled="disabled"
      :aria-invalid="formItemHook?.hasError || undefined"
      :aria-describedby="
        formItemHook?.hasError ? formItemHook.errorId : undefined
      "
      @change="onChange"
    />
    <span :class="prefixCls('checkbox-inner')" aria-hidden="true">
      <svg :class="prefixCls('checkbox-check')" viewBox="0 0 12 12">
        <path
          d="M2.5 6.5 L5 9 L9.5 3.5"
          fill="none"
          stroke-width="1.8"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
      </svg>
      <span :class="prefixCls('checkbox-line')" />
    </span>
    <span v-if="label || $slots.default" :class="prefixCls('checkbox-label')">
      <slot>{{ label }}</slot>
    </span>
  </label>
</template>

<script setup lang="ts">
import { computed, inject, onMounted, ref, watchEffect } from 'vue';
import { classNames, prefixCls } from '@aura-vue/shared';
import { useControllable } from '../composables/use-controllable';
import { formItemHookKey } from '../form/context';
import { checkboxProps, type CheckboxEmits } from './types';
import './style/index.less';

defineOptions({ name: 'ACheckbox' });

const props = defineProps(checkboxProps);
const emit = defineEmits<CheckboxEmits>();

const model = useControllable<boolean>(props, emit);
/** 处于 FormItem 内时自动接入表单校验（change 型） */
const formItemHook = inject(formItemHookKey, null);

/**
 * 半选双轨（事件名 update:indeterminate 与 useControllable 的固定签名
 * 不同构，参照 Upload 的 file-list 内联实现）：
 * 传 indeterminate 即受控；未传时内部自持（以 defaultIndeterminate 初始化）。
 */
const innerIndeterminate = ref(props.defaultIndeterminate ?? false);
const isIndeterminate = computed({
  get: () =>
    props.indeterminate !== undefined
      ? props.indeterminate
      : innerIndeterminate.value,
  set: (val) => {
    innerIndeterminate.value = val;
    emit('update:indeterminate', val);
  },
});

const cls = computed(() =>
  classNames(
    prefixCls('checkbox'),
    // --indeterminate 优先于 --checked：两者互斥输出（验收断言依据）
    isIndeterminate.value
      ? prefixCls('checkbox--indeterminate')
      : !!model.value && prefixCls('checkbox--checked'),
    props.disabled && prefixCls('checkbox--disabled'),
  ),
);

const inputRef = ref<HTMLInputElement>();

/**
 * indeterminate 是 JS property（非 HTML attribute），必须经元素引用设置：
 * - watchEffect 跟随 isIndeterminate 与元素挂载变化；
 * - onMounted 补设一次，覆盖 SSR hydration / 父层重渲染后 property
 *   被 patch 冲掉的路径。
 */
watchEffect(() => {
  if (inputRef.value) {
    inputRef.value.indeterminate = isIndeterminate.value;
  }
});

onMounted(() => {
  if (inputRef.value) {
    inputRef.value.indeterminate = isIndeterminate.value;
  }
});

/** 受控模式下 DOM 勾选态必须立即复位为受控值（外部不更新则显示不变） */
function syncChecked() {
  if (inputRef.value) {
    inputRef.value.checked = !!model.value;
  }
}

/**
 * 半选态点击语义（HTML 规范）：indeterminate 纯视觉、不影响 checked 位，
 * 点击后进入选中——同时清除半选并 emit 双事件，
 * 避免父层不更新 indeterminate 时视觉卡在半选。
 */
function onChange(evt: Event) {
  if (props.disabled) return;
  const checked = (evt.target as HTMLInputElement).checked;
  model.value = checked;
  if (isIndeterminate.value) {
    isIndeterminate.value = false;
  }
  syncChecked();
  formItemHook?.onControlChange();
  emit('change', checked);
}
</script>
