<template>
  <li :role="liRole" :class="liCls">
    <template v-if="kind === 'group-title'">{{ row.node.label }}</template>
    <template v-else-if="isInteractive">
      <component
        :is="isLink ? 'a' : 'button'"
        :id="isSubmenu ? triggerId : undefined"
        ref="elRef"
        :type="isLink ? undefined : 'button'"
        :href="isLink ? row.node.href : undefined"
        role="menuitem"
        :class="itemCls"
        :tabindex="tabIndex"
        :aria-current="isSelected ? 'page' : undefined"
        :aria-disabled="isDisabled ? 'true' : undefined"
        :aria-haspopup="isSubmenu ? 'true' : undefined"
        :aria-expanded="isSubmenu ? (expanded ? 'true' : 'false') : undefined"
        :aria-controls="inlineOpen ? listId : undefined"
        :data-key-path="keyPathStr"
        :data-key="row.node.key"
        @click="onClick"
        @pointerenter="onPointerEnter"
        @pointerleave="onPointerLeave"
      >
        <span
          v-if="row.node.icon"
          :class="prefixCls('menu-item-icon')"
          aria-hidden="true"
          >{{ row.node.icon }}</span
        >
        <span :class="textCls">{{ row.node.label }}</span>
        <span
          v-if="isSubmenu"
          :class="prefixCls('menu-item-arrow')"
          aria-hidden="true"
        >
          <svg
            viewBox="0 0 24 24"
            width="12"
            height="12"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
          >
            <path d="m9 6 6 6-6 6" />
          </svg>
        </span>
      </component>
      <span
        v-if="showTooltip"
        :class="prefixCls('menu-tooltip')"
        aria-hidden="true"
        >{{ row.node.label }}</span
      >
      <ul
        v-if="inlineOpen"
        :id="listId"
        role="group"
        :aria-labelledby="triggerId"
        :class="prefixCls('menu-submenu-list')"
        @keydown="onInlineKeydown"
      >
        <MenuNode
          v-for="child in childRows"
          :key="pathKey(child.keyPath)"
          :row="child"
        />
      </ul>
      <Teleport to="body">
        <ul
          v-if="popupOpen"
          role="menu"
          aria-orientation="vertical"
          :aria-labelledby="triggerId"
          :class="popupCls"
          :style="popStyle"
          @keydown="onPopupKeydown"
          @pointerenter="onPopupEnter"
          @pointerleave="onPopupLeave"
        >
          <MenuNode
            v-for="child in childRows"
            :key="pathKey(child.keyPath)"
            :row="child"
          />
        </ul>
      </Teleport>
    </template>
  </li>
</template>

<script setup lang="ts">
import { computed, inject, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { classNames, prefixCls } from '@aura-vue/shared';
import { flattenRows, menuContextKey, pathKey, type MenuRow } from './context';

defineOptions({ name: 'AMenuNode' });

const props = defineProps<{
  /** 当前渲染行（kind 决定节点类型：divider / group-title / item / submenu） */
  row: MenuRow;
}>();

const injected = inject(menuContextKey, null);
if (!injected) {
  throw new Error('[AuraVue] MenuNode 只能在 Menu 内部使用');
}
const ctx = injected;

const kind = computed(() => props.row.kind);
const isSubmenu = computed(() => kind.value === 'submenu');
const isItem = computed(() => kind.value === 'item');
const isInteractive = computed(() => isSubmenu.value || isItem.value);
const isLink = computed(() => isItem.value && Boolean(props.row.node.href));
const isDisabled = computed(() => Boolean(props.row.node.disabled));

const keyPathStr = computed(() => pathKey(props.row.keyPath));
const layerPath = computed(() => props.row.keyPath.slice(0, -1));

/** popup 面板 aria-labelledby / inline 组 aria-labelledby 指向的触发项 id */
const idSuffix = computed(() =>
  keyPathStr.value.replace(/[^a-zA-Z0-9_-]/g, '_'),
);
const triggerId = computed(() => `${ctx.rootId}-t-${idSuffix.value}`);
const listId = computed(() => `${triggerId.value}-list`);

const isSelected = computed(
  () => isItem.value && ctx.selectedKey.value === props.row.node.key,
);
const isSelectedPath = computed(
  () => isSubmenu.value && ctx.isSelectedPath(props.row.node.key),
);
const expanded = computed(
  () => isSubmenu.value && ctx.isOpen(props.row.node.key),
);

/** inline 非折叠才在组内平铺；其余一律弹层（含折叠态） */
const inlineMode = computed(
  () => ctx.mode.value === 'inline' && !ctx.collapsed.value,
);
const inlineOpen = computed(
  () => isSubmenu.value && inlineMode.value && expanded.value,
);
const popupOpen = computed(
  () => isSubmenu.value && !inlineMode.value && expanded.value,
);

const tabIndex = computed(() =>
  isInteractive.value ? ctx.tabIndexOf(layerPath.value, props.row) : -1,
);

const childRows = computed(() =>
  props.row.node.children?.length
    ? flattenRows(props.row.node.children, props.row.keyPath)
    : [],
);

const liRole = computed(() => {
  if (kind.value === 'divider') return 'separator';
  if (kind.value === 'group-title') return 'presentation';
  return 'none';
});

const liCls = computed(() => {
  if (kind.value === 'divider') return prefixCls('menu-divider');
  if (kind.value === 'group-title') return prefixCls('menu-group-title');
  return prefixCls('menu-node');
});

const itemCls = computed(() =>
  classNames(
    prefixCls('menu-item'),
    isSelected.value && prefixCls('menu-item--selected'),
    isSelectedPath.value && prefixCls('menu-item--selected-path'),
    expanded.value && prefixCls('menu-item--open'),
    isDisabled.value && prefixCls('menu-item--disabled'),
    props.row.node.danger && prefixCls('menu-item--danger'),
    ctx.collapsed.value && prefixCls('menu-item--icon-only'),
  ),
);

/** 折叠态带图标时：文案转 visually-hidden 保留可访问名，视觉只留图标 */
const textHidden = computed(
  () =>
    ctx.collapsed.value && isInteractive.value && Boolean(props.row.node.icon),
);

const textCls = computed(() =>
  classNames(
    prefixCls('menu-item-text'),
    textHidden.value && 'aura-visually-hidden',
  ),
);

const showTooltip = computed(
  () =>
    ctx.collapsed.value && isInteractive.value && Boolean(props.row.node.label),
);

const popupCls = computed(() =>
  classNames(
    prefixCls('menu-popup'),
    ctx.mode.value === 'horizontal'
      ? prefixCls('menu-popup--down')
      : prefixCls('menu-popup--right'),
  ),
);

// ── 元素注册（focus 落点） ──
const elRef = ref<HTMLElement | null>(null);

onMounted(() => {
  if (elRef.value && isInteractive.value) {
    ctx.registerItem(keyPathStr.value, elRef.value);
  }
  if (popupOpen.value) updatePopupPosition();
});

onBeforeUnmount(() => {
  ctx.unregisterItem(keyPathStr.value);
  if (popupRegistered) ctx.unregisterPopup();
});

// ── 弹层定位：fixed + 触发项视口矩形（不测量浮层尺寸，happy-dom 下不炸） ──
const popStyle = ref<Record<string, string>>({});

function updatePopupPosition() {
  const el = elRef.value;
  const rect =
    el && typeof el.getBoundingClientRect === 'function'
      ? el.getBoundingClientRect()
      : null;
  const left = rect?.left ?? 0;
  const right = rect?.right ?? 0;
  const top = rect?.top ?? 0;
  const bottom = rect?.bottom ?? 0;
  if (ctx.mode.value === 'horizontal') {
    popStyle.value = {
      position: 'fixed',
      left: `${left}px`,
      top: `${bottom + 4}px`,
    };
  } else {
    popStyle.value = {
      position: 'fixed',
      left: `${right + 4}px`,
      top: `${top}px`,
    };
  }
}

let popupRegistered = false;

function syncPopupRegistration(open: boolean) {
  if (open && !popupRegistered) {
    ctx.registerPopup();
    popupRegistered = true;
  } else if (!open && popupRegistered) {
    ctx.unregisterPopup();
    popupRegistered = false;
  }
}

watch(
  popupOpen,
  (open) => {
    syncPopupRegistration(open);
    if (open) updatePopupPosition();
  },
  { immediate: true },
);

// ── 交互 ──
function onClick(evt: MouseEvent) {
  if (isSubmenu.value) {
    ctx.onSubmenuClick(props.row);
    return;
  }
  ctx.activateLeaf(props.row, evt);
}

function onPointerEnter() {
  if (isSubmenu.value) ctx.hoverOpen(props.row);
}

function onPointerLeave() {
  if (isSubmenu.value) ctx.hoverClose(props.row);
}

function onInlineKeydown(evt: KeyboardEvent) {
  ctx.handleLayerKeydown(props.row.keyPath, 'inline', evt);
}

function onPopupKeydown(evt: KeyboardEvent) {
  ctx.handleLayerKeydown(props.row.keyPath, 'popup', evt);
}

function onPopupEnter() {
  ctx.onPopupEnter(props.row.node.key);
}

function onPopupLeave() {
  ctx.onPopupLeave(props.row);
}
</script>
