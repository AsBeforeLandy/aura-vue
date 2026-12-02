<template>
  <label :class="cls">
    <input
      ref="inputRef"
      type="radio"
      :class="[prefixCls('radio-input'), 'aura-visually-hidden']"
      :checked="isChecked"
      :disabled="isDisabled"
      :name="radioName"
      :tabindex="tabIndex"
      :data-value="String(value)"
      :aria-invalid="formItemHook?.hasError || undefined"
      :aria-describedby="
        formItemHook?.hasError ? formItemHook.errorId : undefined
      "
      @change="onChange"
    />
    <span :class="prefixCls('radio-inner')" aria-hidden="true">
      <span :class="prefixCls('radio-dot')" />
    </span>
    <span v-if="label || $slots.default" :class="prefixCls('radio-label')">
      <slot>{{ label }}</slot>
    </span>
  </label>
</template>

<script setup lang="ts">
import { computed, inject, onBeforeUnmount, onMounted, ref } from 'vue';
import { classNames, prefixCls } from '@aura-vue/shared';
import { useControllable } from '../composables/use-controllable';
import { formItemHookKey } from '../form/context';
import { radioGroupKey } from './context';
import { radioProps, type RadioEmits } from './types';
import './style/index.less';

defineOptions({ name: 'ARadio' });

const props = defineProps(radioProps);
const emit = defineEmits<RadioEmits>();

const group = inject(radioGroupKey, null);
/** 独立使用时接入 FormItem 校验；组内由 RadioGroup 统一触发 */
const formItemHook = inject(formItemHookKey, null);

/** 独立使用时的双轨状态（组内值由 group.value 驱动，此状态闲置） */
const ownModel = useControllable<string | number>(props, emit);

const isChecked = computed(() =>
  group ? group.value.value === props.value : ownModel.value === props.value,
);

const isDisabled = computed(() =>
  group ? group.disabled.value || props.disabled : props.disabled,
);

const radioName = computed(() =>
  group ? (props.name ?? group.name.value) : props.name,
);

/** roving tabindex：组内锚点项为 0，其余 -1；独立使用时原生可聚焦 */
const tabIndex = computed(() =>
  group ? (group.activeValue.value === props.value ? 0 : -1) : 0,
);

const cls = computed(() =>
  classNames(
    prefixCls('radio'),
    isChecked.value && prefixCls('radio--checked'),
    isDisabled.value && prefixCls('radio--disabled'),
  ),
);

const inputRef = ref<HTMLInputElement>();

/** 受控模式下 DOM 勾选态立即复位为受控值（与 Checkbox 同构） */
function syncChecked() {
  if (inputRef.value) {
    inputRef.value.checked = isChecked.value;
  }
}

function onChange() {
  if (isDisabled.value) return;
  if (group) {
    group.onSelect(props.value);
  } else {
    ownModel.value = props.value;
    formItemHook?.onControlChange();
  }
  syncChecked();
  emit('change', props.value);
}

// ── 组注册 ──
// item 在 setup 同步注册（先于本组件首次渲染），保证首帧
// roving tabindex 计算包含自身；input 元素挂载后注册。
const item = { value: props.value, disabled: props.disabled };
group?.registerItem(item);

onMounted(() => {
  if (inputRef.value && group) {
    group.registerInput(props.value, inputRef.value);
  }
});

onBeforeUnmount(() => {
  group?.unregisterItem(item);
  group?.unregisterInput(props.value);
});
</script>
