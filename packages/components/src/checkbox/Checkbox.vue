<template>
  <label :class="cls">
    <input
      ref="inputRef"
      type="checkbox"
      :class="[prefixCls('checkbox-input'), 'aura-visually-hidden']"
      :data-value="value !== undefined ? String(value) : undefined"
      :checked="!!isChecked"
      :disabled="isDisabled"
      :aria-invalid="group ? undefined : formItemHook?.hasError || undefined"
      :aria-describedby="
        group
          ? undefined
          : formItemHook?.hasError
            ? formItemHook.errorId
            : undefined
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
import { checkboxGroupKey } from './context';
import { checkboxProps, type CheckboxEmits } from './types';
import './style/index.less';

defineOptions({ name: 'ACheckbox' });

const props = defineProps(checkboxProps);
const emit = defineEmits<CheckboxEmits>();

const model = useControllable<boolean>(props, emit);
/** 处于 FormItem 内时自动接入表单校验（change 型） */
const formItemHook = inject(formItemHookKey, null);

const group = inject(checkboxGroupKey, null);

/**
 * 组员身份：组树内**且带 value**。value 缺失的 Checkbox（组内置
 * check-all 即此形态）按独立模式运行——组用受控 props 驱动它，
 * 不进组值集合；组树内的 aria-invalid/aria-describedby 一律不输出
 * （组容器统一接线），避免读屏重复宣告。
 */
const isGroupMember = computed(() => !!group && props.value !== undefined);

const isChecked = computed(() =>
  isGroupMember.value
    ? group!.isIncluded(props.value as string | number)
    : !!model.value,
);

const isDisabled = computed(
  () => props.disabled || (isGroupMember.value && group!.disabled.value),
);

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
      : isChecked.value && prefixCls('checkbox--checked'),
    isDisabled.value && prefixCls('checkbox--disabled'),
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
    inputRef.value.checked = isChecked.value;
  }
}

/**
 * 半选态点击语义（HTML 规范）：indeterminate 纯视觉、不影响 checked 位，
 * 点击后进入选中——同时清除半选并 emit 双事件，
 * 避免父层不更新 indeterminate 时视觉卡在半选。
 */
function onChange(evt: Event) {
  if (isDisabled.value) return;
  const checked = (evt.target as HTMLInputElement).checked;
  if (isGroupMember.value) {
    // 组员：切换走组 emit 点（组统一触发 FormItem 校验，子项不重复触发）
    group!.onToggle(props.value as string | number, checked);
  } else {
    model.value = checked;
    if (isIndeterminate.value) {
      isIndeterminate.value = false;
    }
    formItemHook?.onControlChange();
  }
  syncChecked();
  emit('change', checked);
}
</script>
