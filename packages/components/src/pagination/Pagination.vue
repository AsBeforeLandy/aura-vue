<template>
  <nav v-if="!hidden" :class="cls" aria-label="分页">
    <span v-if="showTotal" :class="prefixCls('pagination-total')">
      <slot name="total" :total="total" :range="totalRange">
        共 {{ total }} 条
      </slot>
    </span>

    <Select
      v-if="showSizeChanger"
      :class="prefixCls('pagination-size-changer')"
      size="sm"
      aria-label="每页条数"
      :options="sizeOptions"
      :model-value="String(pageSizeResolved)"
      :disabled="disabled"
      @update:model-value="onSizeChange"
    />

    <button
      type="button"
      :class="prevCls"
      :disabled="disabled || currentResolved <= 1"
      aria-label="上一页"
      @click="go(currentResolved - 1)"
    >
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="2"
        stroke-linecap="round"
        stroke-linejoin="round"
        aria-hidden="true"
      >
        <path d="M14 6 L8 12 L14 18" />
      </svg>
    </button>

    <!-- simple 模式：输入框常显当前页，替代页码列表 -->
    <span v-if="simple" :class="prefixCls('pagination-simple-text')">
      <input
        v-model="jumperText"
        type="text"
        inputmode="numeric"
        :class="prefixCls('pagination-jumper-input')"
        :disabled="disabled"
        aria-label="跳至页码"
        @keydown.enter="submitJumper"
        @blur="submitJumper"
      />
      / {{ totalPagesResolved }} 页
    </span>
    <ul v-else :class="prefixCls('pagination-list')">
      <template v-for="(seg, i) in segments" :key="i">
        <li
          v-if="seg.type === 'ellipsis'"
          :class="prefixCls('pagination-ellipsis')"
          aria-hidden="true"
        >
          •••
        </li>
        <li v-else>
          <button
            type="button"
            :class="itemCls(seg.value)"
            :disabled="disabled"
            :aria-current="seg.value === currentResolved ? 'page' : undefined"
            :aria-label="`第 ${seg.value} 页`"
            @click="go(seg.value)"
          >
            {{ seg.value }}
          </button>
        </li>
      </template>
    </ul>

    <button
      type="button"
      :class="nextCls"
      :disabled="disabled || currentResolved >= totalPagesResolved"
      aria-label="下一页"
      @click="go(currentResolved + 1)"
    >
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="2"
        stroke-linecap="round"
        stroke-linejoin="round"
        aria-hidden="true"
      >
        <path d="M10 6 L16 12 L10 18" />
      </svg>
    </button>

    <div
      v-if="showQuickJumper && !simple"
      :class="prefixCls('pagination-jumper')"
    >
      跳至
      <input
        v-model="jumperText"
        type="text"
        inputmode="numeric"
        :class="prefixCls('pagination-jumper-input')"
        :disabled="disabled"
        aria-label="跳至页码"
        @keydown.enter="submitJumper"
        @blur="submitJumper"
      />
      页
    </div>

    <span class="aura-visually-hidden" aria-live="polite">{{
      liveMessage
    }}</span>
  </nav>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { classNames, prefixCls } from '@aura-vue/shared';
import { Select } from '../select';
import {
  buildPagerSegments,
  clampPage,
  paginationProps,
  totalPagesOf,
  type PaginationEmits,
} from './types';
import './style/index.less';

defineOptions({ name: 'APagination' });

const props = defineProps(paginationProps);
const emit = defineEmits<PaginationEmits>();

// ── 双轨 current / pageSize ──
// 事件名（update:current / update:pageSize）与 useControllable 的固定
// 签名不同构，采用 Checkbox 半选已验证的内联 computed 双轨写法。

const innerCurrent = ref(props.defaultCurrent ?? 1);
const currentResolved = computed({
  get: () => (props.current !== undefined ? props.current : innerCurrent.value),
  set: (val: number) => {
    innerCurrent.value = val;
    emit('update:current', val);
  },
});

const innerPageSize = ref(props.defaultPageSize ?? 10);
const pageSizeResolved = computed({
  get: () =>
    props.pageSize !== undefined ? props.pageSize : innerPageSize.value,
  set: (val: number) => {
    innerPageSize.value = val;
    emit('update:pageSize', val);
  },
});

const totalPagesResolved = computed(() =>
  totalPagesOf(props.total, pageSizeResolved.value),
);

// ── 页码变更（统一出口：clamp 到 [1, totalPages] → emit current + change）──

function go(page: number) {
  if (props.disabled) return;
  const target = clampPage(page, totalPagesResolved.value);
  if (target === currentResolved.value) return;
  currentResolved.value = target;
  emit('change', target, pageSizeResolved.value);
}

// ── pageSize 变化的页码修正（自动 clamp）──
// sizeChanger 路径：onSizeChange 内同步 clamp（见下），不走本 watcher；
// 外部直接改 pageSize prop 的路径：超界时自动 clamp 并 emit 修正值
// （超界 current 是无效状态，组件在必经自身路径上做语义修正）。
watch(
  () => props.pageSize,
  (size) => {
    if (size === undefined) return;
    const newTotalPages = totalPagesOf(props.total, size);
    if (currentResolved.value > newTotalPages) {
      currentResolved.value = newTotalPages;
      emit('change', newTotalPages, size);
    }
  },
);

// ── sizeChanger（Select 复用；SelectOption.value 是 string，转换集中此处）──

const sizeOptions = computed(() =>
  props.pageSizes.map((n) => ({ label: `${n} 条/页`, value: String(n) })),
);

function onSizeChange(value: string) {
  const size = Number(value);
  if (!Number.isFinite(size) || size <= 0 || size === pageSizeResolved.value) {
    return;
  }
  pageSizeResolved.value = size;
  // 同步 clamp：current 超界则修正并 emit 一次 change（修正值）
  const newTotalPages = totalPagesOf(props.total, size);
  if (currentResolved.value > newTotalPages) {
    const clamped = newTotalPages;
    currentResolved.value = clamped;
    emit('change', clamped, size);
    return;
  }
  emit('change', currentResolved.value, size);
}

// ── 页码窗口 ──

const segments = computed(() =>
  buildPagerSegments(currentResolved.value, totalPagesResolved.value),
);

function itemCls(page: number) {
  return classNames(
    prefixCls('pagination-item'),
    page === currentResolved.value && prefixCls('pagination-item--active'),
  );
}

const prevCls = computed(() => prefixCls('pagination-prev'));
const nextCls = computed(() => prefixCls('pagination-next'));

const cls = computed(() =>
  classNames(
    prefixCls('pagination'),
    props.simple && prefixCls('pagination--simple'),
    props.size === 'sm' && prefixCls('pagination--sm'),
    props.disabled && prefixCls('pagination--disabled'),
  ),
);

// ── total 展示 ──

const showTotal = computed(() => props.total !== undefined);
const totalRange = computed<[number, number]>(() => {
  if (props.total === 0) return [0, 0];
  const start = (currentResolved.value - 1) * pageSizeResolved.value + 1;
  return [
    start,
    Math.min(currentResolved.value * pageSizeResolved.value, props.total),
  ];
});

// ── jumper / simple 输入框（共用同一状态与提交规则）──
// 输入框常显当前页：提交后回显新页码；非法输入复位为当前页。

const jumperText = ref(String(currentResolved.value));

watch(currentResolved, (v) => {
  jumperText.value = String(v);
});

const liveMessage = ref('');

function submitJumper() {
  const raw = jumperText.value.trim();
  if (!raw || !/^\d+$/.test(raw)) {
    liveMessage.value = '请输入有效页码';
    jumperText.value = String(currentResolved.value);
    return;
  }
  const page = Number(raw);
  const target = clampPage(page, totalPagesResolved.value);
  if (page !== target) {
    liveMessage.value = `已跳至第 ${target} 页`;
  } else {
    liveMessage.value = '';
  }
  go(target);
}

// ── hideOnSinglePage ──

const hidden = computed(
  () => props.hideOnSinglePage && totalPagesResolved.value <= 1,
);
</script>
