<template>
  <div :class="cls" :aria-busy="loading ? 'true' : undefined">
    <slot name="cover" />
    <template v-if="loading">
      <div :class="prefixCls('card-skeleton')" aria-hidden="true">
        <div :class="prefixCls('card-skeleton-title')" />
        <div :class="prefixCls('card-skeleton-row')" />
        <div :class="prefixCls('card-skeleton-row')" />
        <div
          :class="[
            prefixCls('card-skeleton-row'),
            prefixCls('card-skeleton-row--short'),
          ]"
        />
      </div>
    </template>
    <template v-else>
      <div v-if="hasHeader" :class="prefixCls('card-head')">
        <div v-if="title || $slots.title" :class="prefixCls('card-title')">
          <slot name="title">{{ title }}</slot>
        </div>
        <div v-if="$slots.extra" :class="prefixCls('card-extra')">
          <slot name="extra" />
        </div>
      </div>
      <div
        v-if="hasTabs"
        :class="prefixCls('card-tabs')"
        role="tablist"
        :aria-label="tabsLabel"
      >
        <button
          v-for="tab in tabList"
          :id="tabId(tab.key)"
          :key="tab.key"
          type="button"
          :class="tabCls(tab.key)"
          role="tab"
          :disabled="tab.disabled"
          :aria-selected="tab.key === resolvedActiveKey"
          :aria-controls="panelId(tab.key)"
          :tabindex="tab.key === resolvedActiveKey ? 0 : -1"
          @click="selectTab(tab)"
          @keydown="onTabKeydown(tab, $event)"
        >
          {{ tab.label }}
        </button>
      </div>
      <div :class="prefixCls('card-body')">
        <div
          v-if="hasTabs && resolvedActiveKey"
          :id="panelId(resolvedActiveKey)"
          role="tabpanel"
          :aria-labelledby="tabId(resolvedActiveKey)"
          tabindex="0"
        >
          <slot :name="`panel-${resolvedActiveKey}`" />
        </div>
        <slot v-else-if="!hasTabs" />
      </div>
      <div v-if="$slots.actions" :class="prefixCls('card-actions')">
        <slot name="actions" />
      </div>
    </template>
  </div>
</template>

<script setup lang="ts">
import { computed, nextTick, ref, useId, useSlots } from 'vue';
import { classNames, prefixCls } from '@aura-vue/shared';
import { cardProps, type CardEmits, type CardTab } from './types';
import './style/index.less';

defineOptions({ name: 'ACard' });

const props = defineProps(cardProps);
const emit = defineEmits<CardEmits>();

const slots = useSlots();

// ── variant：glass 不支持 → 按 default 渲染 + dev warn ──

let warnedGlass = false;
const effectiveVariant = computed(() => {
  if (props.variant === 'glass') {
    if (!warnedGlass) {
      warnedGlass = true;
      console.warn(
        '[AuraVue] Card: variant="glass" 不支持（属业务皮肤层），已按 default 渲染',
      );
    }
    return 'default';
  }
  return props.variant;
});

const cls = computed(() =>
  classNames(
    prefixCls('card'),
    prefixCls(`card--${effectiveVariant.value}`),
    prefixCls(`card--${props.size}`),
    props.hoverable && prefixCls('card--hoverable'),
  ),
);

const hasHeader = computed(() =>
  Boolean(props.title || slots.title || slots.extra),
);

const hasTabs = computed(() => props.tabList.length > 0);

// ── tabs 模式（独立实现 roving tabindex + 方向键循环，行为规格对齐
//   已发布 Tabs 的 WAI-ARIA 模式；不抽共享 composable——避免动动已发布 Tabs）──

const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '-');
const tabId = (key: string) => `${uid}-tab-${key}`;
const panelId = (key: string) => `${uid}-panel-${key}`;

const firstAvailableKey = computed(
  () => props.tabList.find((t) => !t.disabled)?.key ?? '',
);

const innerActiveKey = ref<string>(
  props.defaultActiveTabKey ?? firstAvailableKey.value,
);

const resolvedActiveKey = computed({
  get: () =>
    props.activeTabKey !== undefined
      ? props.activeTabKey
      : innerActiveKey.value,
  set: (key: string) => {
    innerActiveKey.value = key;
    emit('update:activeTabKey', key);
  },
});

const tabsLabel = computed(() => props.ariaLabel ?? (props.title || undefined));

function tabCls(key: string) {
  return classNames(
    prefixCls('card-tab'),
    key === resolvedActiveKey.value && prefixCls('card-tab--active'),
  );
}

function selectTab(tab: CardTab) {
  if (tab.disabled) return;
  if (tab.key === resolvedActiveKey.value) return;
  resolvedActiveKey.value = tab.key;
}

const TAB_KEYS = ['ArrowLeft', 'ArrowRight', 'Home', 'End'];

function onTabKeydown(tab: CardTab, evt: KeyboardEvent) {
  if (!TAB_KEYS.includes(evt.key)) return;
  evt.preventDefault();
  const available = props.tabList.filter((t) => !t.disabled);
  if (!available.length) return;
  const idx = available.findIndex((t) => t.key === tab.key);

  let target: CardTab | undefined;
  if (evt.key === 'Home') {
    target = available[0];
  } else if (evt.key === 'End') {
    target = available[available.length - 1];
  } else {
    const dir = evt.key === 'ArrowRight' ? 1 : -1;
    target = available[(idx + dir + available.length) % available.length];
  }
  if (!target || target.key === resolvedActiveKey.value) return;

  resolvedActiveKey.value = target.key;
  const nextKey = target.key;
  void nextTick(() => {
    document.getElementById(tabId(nextKey))?.focus();
  });
}
</script>
