<template>
  <div :class="cls">
    <textarea
      ref="textareaRef"
      v-memo="[isComposing, model, formItemHook?.hasError]"
      :class="prefixCls('textarea-inner')"
      :value="model ?? ''"
      :maxlength="maxlength"
      :rows="rows"
      :disabled="disabled"
      :placeholder="placeholder"
      :aria-invalid="formItemHook?.hasError || undefined"
      :aria-describedby="
        formItemHook?.hasError ? formItemHook.errorId : undefined
      "
      :style="autoSize ? { resize: 'none' } : undefined"
      @input="onInput"
      @compositionstart="onCompositionStart"
      @compositionend="onCompositionEnd"
      @blur="onBlur"
    />
    <div v-if="showCount" :class="countCls" aria-hidden="true">
      {{ countDisplay }}
    </div>
    <span class="aura-visually-hidden" aria-live="polite">{{
      liveMessage
    }}</span>
  </div>
</template>

<script setup lang="ts">
import { computed, inject, nextTick, onMounted, ref, watch } from 'vue';
import { classNames, prefixCls } from '@aura-vue/shared';
import { useControllable } from '../composables/use-controllable';
import { formItemHookKey } from '../form/context';
import { textareaProps, type TextareaEmits } from './types';
import './style/index.less';

defineOptions({ name: 'ATextarea' });

const props = defineProps(textareaProps);
const emit = defineEmits<TextareaEmits>();

const model = useControllable<string>(props, emit);
/** 处于 FormItem 内时自动接入表单校验（change + blur 双触发） */
const formItemHook = inject(formItemHookKey, null);

const textareaRef = ref<HTMLTextAreaElement>();

const cls = computed(() =>
  classNames(
    prefixCls('textarea'),
    props.disabled && prefixCls('textarea--disabled'),
  ),
);

/**
 * IME 组合输入守卫：与 Input 同规则。
 * 组词期间不 emit、不复位 DOM（否则中文输入被打断），
 * compositionend 后再取最终文本；但计数始终实时（读 DOM 真实值），
 * 用户能看到正在输入的拼音字数。
 *
 * ⚠️ 计数实时更新会触发重渲染，而 Vue 对动态 `:value` 有
 * 「重渲染时无条件写 DOM」的豁免（patchElement 对 key === 'value'
 * 跳过值比较）——会把组词中的 DOM 复位为 model，中文输入直接被打断。
 * 因此 textarea 用 v-memo="[isComposing, model, formItemHook?.hasError]"
 * 跳过组词期间的 diff：
 * - 组词期间依赖都不变 → 不 patch value → DOM 安全；
 * - 组词结束（isComposing/model 同帧变化）→ 正常 diff；
 * - 受控回写（model 变化）与 Form 错误态变化（hasError 变化，
 *   驱动 aria-invalid/aria-describedby）→ 正常 diff，不受 memo 影响。
 * 仅剩组词期间的 maxlength/disabled 等罕见变更被延迟到组词结束。
 */
const isComposing = ref(false);

function onCompositionStart() {
  isComposing.value = true;
}

function onCompositionEnd(evt: Event) {
  isComposing.value = false;
  onInput(evt);
}

/** 受控模式下 DOM 值必须立即复位为外部值，保证"外部不更新则显示不变" */
function syncDomValue() {
  if (props.modelValue !== undefined && textareaRef.value) {
    textareaRef.value.value = props.modelValue ?? '';
  }
}

function onInput(evt: Event) {
  const value = (evt.target as HTMLTextAreaElement).value;
  updateCount(value);
  if (isComposing.value) return;
  model.value = value;
  syncDomValue();
  formItemHook?.onControlChange();
}

function onBlur(evt: FocusEvent) {
  formItemHook?.onControlBlur();
  emit('blur', evt);
}

// ── 字数统计 ──
// 码点计数（[...str].length）：emoji 等增补平面字符按 1 计。

const count = ref([...(props.modelValue ?? props.defaultValue ?? '')].length);

function updateCount(value: string) {
  count.value = [...value].length;
}

// 外部回写受控值时同步计数（不走 emit 路径的变更）
watch(model, () => {
  if (textareaRef.value && !isComposing.value) {
    updateCount(textareaRef.value.value);
  }
});

const countDisplay = computed(() =>
  props.maxlength !== undefined
    ? `${count.value} / ${props.maxlength}`
    : `${count.value}`,
);

/** 达到上限即 danger（原生截断下「超出」不可达，上限即临界态） */
const isOverLimit = computed(
  () => props.maxlength !== undefined && count.value >= props.maxlength,
);

const countCls = computed(() =>
  classNames(
    prefixCls('textarea-count'),
    isOverLimit.value && prefixCls('textarea-count--danger'),
  ),
);

/**
 * 达上限播报（aria-live="polite"）：只在跨越阈值时更新文本，
 * 不逐键播报——「状态变化告知」与「逐键噪音」的折中。
 */
const atLimit = ref(false);
const liveMessage = ref('');

watch(count, (n) => {
  if (props.maxlength === undefined) return;
  const max = props.maxlength;
  if (n >= max && !atLimit.value) {
    atLimit.value = true;
    liveMessage.value = `已达最大字数 ${max} 字`;
  } else if (n < max && atLimit.value) {
    atLimit.value = false;
    liveMessage.value = '';
  }
});

// ── autoSize ──
// 高度 = 内容 scrollHeight；先重置为 auto 再读，避免上次高度干扰测量。
// 高度变化明确不过渡（textarea 高度动画会导致光标跳动与滚动抖动）。

function resize() {
  if (!props.autoSize || !textareaRef.value) return;
  textareaRef.value.style.height = 'auto';
  textareaRef.value.style.height = `${textareaRef.value.scrollHeight}px`;
}

watch(
  () => model.value,
  () => {
    void nextTick(resize);
  },
);

onMounted(resize);
</script>
