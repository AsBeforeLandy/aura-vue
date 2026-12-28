<template>
  <div :class="wrapperCls" :style="wrapperStyle">
    <ul
      :id="rootId"
      role="menu"
      :aria-orientation="orientation"
      :aria-label="ariaLabel"
      :class="prefixCls('menu-list')"
      @keydown="onRootKeydown"
    >
      <MenuNode
        v-for="row in rootRows"
        :key="pathKey(row.keyPath)"
        :row="row"
      />
    </ul>
    <button
      v-if="props.collapsible"
      type="button"
      :class="prefixCls('menu-collapse-trigger')"
      :aria-expanded="effectiveCollapsed ? 'false' : 'true'"
      :aria-label="effectiveCollapsed ? '展开导航菜单' : '收起导航菜单'"
      :aria-controls="rootId"
      @click="toggleCollapsed"
    >
      <span :class="prefixCls('menu-collapse-icon')" aria-hidden="true">
        <svg
          viewBox="0 0 24 24"
          width="16"
          height="16"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
        >
          <path d="m15 6-6 6 6 6" />
        </svg>
      </span>
      <span
        v-if="!effectiveCollapsed"
        :class="prefixCls('menu-collapse-text')"
        >{{ '收起' }}</span
      >
    </button>
  </div>
</template>

<script setup lang="ts">
import {
  computed,
  nextTick,
  onBeforeUnmount,
  provide,
  ref,
  useId,
  watch,
} from 'vue';
import { classNames, prefixCls } from '@aura-vue/shared';
import { useControllable } from '../composables/use-controllable';
import {
  MENU_PATH_SEP,
  closeKeysUnder,
  findKeyPath,
  flattenRows,
  layerNavRows,
  menuContextKey,
  normalizePopupOpenKeys,
  pathKey,
  resolveMenuType,
  selectedPathKeys,
  type MenuContext,
  type MenuLayerAxis,
  type MenuLayerKind,
  type MenuRow,
} from './context';
import MenuNode from './MenuNode.vue';
import { menuProps, type MenuEmits, type MenuItemConfig } from './types';
import './style/index.less';

defineOptions({ name: 'AMenu' });

const props = defineProps(menuProps);
const emit = defineEmits<MenuEmits>();

function devWarn(message: string) {
  console.warn(`[AuraVue] Menu: ${message}`);
}

// ── 三路双轨（事件名不同构，用 getter 适配对象喂 useControllable） ──
const selectedModel = useControllable<string | null>(
  {
    get modelValue() {
      return props.selectedKey;
    },
    get defaultValue() {
      return props.defaultSelectedKey;
    },
  },
  (_evt, value) => emit('update:selectedKey', value),
);

const openKeysModel = useControllable<string[]>(
  {
    get modelValue() {
      return props.openKeys;
    },
    get defaultValue() {
      return props.defaultOpenKeys;
    },
  },
  (_evt, value) => {
    emit('update:openKeys', value);
    emit('openChange', value);
  },
);

const collapsedModel = useControllable<boolean>(
  {
    get modelValue() {
      return props.collapsed;
    },
    get defaultValue() {
      return props.defaultCollapsed;
    },
  },
  (_evt, value) => emit('update:collapsed', value),
);

const rootId = `aura-menu-${useId()}`;

const effectiveCollapsed = computed(
  () => props.mode !== 'horizontal' && Boolean(collapsedModel.value),
);
const selectedKey = computed(() => selectedModel.value ?? null);
const currentOpenKeys = computed(() => openKeysModel.value ?? []);

const orientation = computed(() =>
  props.mode === 'horizontal' ? 'horizontal' : 'vertical',
);

const wrapperCls = computed(() =>
  classNames(
    prefixCls('menu'),
    prefixCls(`menu--${props.mode}`),
    props.borderless && prefixCls('menu--borderless'),
    effectiveCollapsed.value && prefixCls('menu--collapsed'),
  ),
);

const wrapperStyle = computed((): Record<string, string> => {
  if (props.mode === 'horizontal') return {};
  if (effectiveCollapsed.value) return { width: '56px' };
  const width =
    typeof props.width === 'number' ? `${props.width}px` : props.width;
  return { width };
});

const rootRows = computed(() => flattenRows(props.items, []));

// ── 开发期告警（一次/值变化时，不在 render 里刷屏） ──
watch(
  () => props.items,
  (items) => {
    const missing: string[] = [];
    const seen = new Set<string>();
    const dup: string[] = [];
    const walk = (nodes: MenuItemConfig[]) => {
      for (const node of nodes) {
        if (seen.has(node.key)) dup.push(node.key);
        seen.add(node.key);
        const type = resolveMenuType(node);
        if ((type === 'item' || type === 'submenu') && !node.label) {
          missing.push(node.key);
        }
        if (node.children?.length) walk(node.children);
      }
    };
    walk(items);
    if (missing.length) {
      devWarn(
        `以下项缺少 label（折叠态/读屏将没有可访问名）：${missing.join(', ')}`,
      );
    }
    if (dup.length) devWarn(`items 存在重复 key：${dup.join(', ')}`);
  },
  { immediate: true },
);

watch(
  selectedKey,
  (key) => {
    if (key && !findKeyPath(props.items, key)) {
      devWarn(`selectedKey "${key}" 不在 items 中，按未选渲染`);
    }
  },
  { immediate: true },
);

watch(
  currentOpenKeys,
  (keys) => {
    const unknown = keys.filter((key) => !findKeyPath(props.items, key));
    if (unknown.length) {
      devWarn(`openKeys 含不存在的 key（已忽略）：${unknown.join(', ')}`);
    }
  },
  { immediate: true },
);

// ── 展开集合读写 ──
function sameStringArray(a: string[], b: string[]): boolean {
  return a.length === b.length && a.every((v, i) => v === b[i]);
}

function setOpenKeys(next: string[]) {
  if (sameStringArray(next, currentOpenKeys.value)) return;
  openKeysModel.value = next;
}

/**
 * 折叠切换时压制「折叠前已在 openKeys 里的开合状态」：
 * 折叠后这些键不再自动以弹层形式展开（视觉上关闭全部弹层），但 openKeys
 * 原值保留 —— 重新展开时 inline 展开态原样恢复。
 * 任何一次显式打开/关闭动作都会把对应键从压制集合里移除（恢复响应）。
 */
const suppressedKeys = ref<Set<string>>(new Set());

watch(
  effectiveCollapsed,
  (now) => {
    suppressedKeys.value = now
      ? new Set(currentOpenKeys.value)
      : new Set<string>();
  },
  { immediate: true },
);

function isOpen(key: string): boolean {
  return currentOpenKeys.value.includes(key) && !suppressedKeys.value.has(key);
}

function openSubmenuByKeyPath(keyPath: string[]) {
  const key = keyPath[keyPath.length - 1];
  suppressedKeys.value.delete(key);
  const cur = currentOpenKeys.value;
  if (props.mode === 'inline' && !effectiveCollapsed.value) {
    // inline：同级可多开、多级并存，不做互斥归一化
    if (cur.includes(key)) return;
    setOpenKeys([...cur, key]);
    return;
  }
  // 弹层模式：归一化为「祖先链 + 新键」（同级单实例、级联关兄弟）
  setOpenKeys(normalizePopupOpenKeys(props.items, keyPath));
}

function closeSubmenuByKeyPath(keyPath: string[]) {
  const key = keyPath[keyPath.length - 1];
  const cur = currentOpenKeys.value;
  if (props.mode === 'inline' && !effectiveCollapsed.value) {
    // inline 收起只移除自身 key，子孙键保留（重新展开时恢复）
    setOpenKeys(cur.filter((k) => k !== key));
    return;
  }
  setOpenKeys(closeKeysUnder(props.items, cur, keyPath));
}

function closeAllPopups() {
  clearHoverTimers();
  if (props.mode === 'inline' && !effectiveCollapsed.value) return;
  setOpenKeys([]);
}

// ── roving tabindex：每层独立锚点 ──
function anchorOfLayer(layerPath: string[]): string | null {
  const rows = layerNavRows(props.items, layerPath);
  const available = rows.filter((row) => !row.node.disabled);
  if (available.length === 0) return null;
  const sel = selectedKey.value;
  if (sel) {
    const full = findKeyPath(props.items, sel);
    if (full) {
      const fullKey = pathKey(full);
      const layerKey = pathKey(layerPath);
      const inLayer =
        layerKey === '' || fullKey.startsWith(layerKey + MENU_PATH_SEP);
      if (inLayer) {
        // 选中项在本层（或其子树）：取「是选中路径前缀」的最长可用行
        let best: MenuRow | null = null;
        for (const row of available) {
          const rowKey = pathKey(row.keyPath);
          if (
            fullKey === rowKey ||
            fullKey.startsWith(rowKey + MENU_PATH_SEP)
          ) {
            if (!best || rowKey.length > pathKey(best.keyPath).length) {
              best = row;
            }
          }
        }
        if (best) return pathKey(best.keyPath);
      }
    }
  }
  return pathKey(available[0].keyPath);
}

function tabIndexOf(layerPath: string[], row: MenuRow): number {
  if (row.node.disabled) return -1;
  const anchor = anchorOfLayer(layerPath);
  return anchor !== null && pathKey(row.keyPath) === anchor ? 0 : -1;
}

const selectedPathSet = computed(
  () => new Set(selectedPathKeys(props.items, selectedKey.value)),
);

function isSelectedPath(key: string): boolean {
  return selectedPathSet.value.has(key);
}

// ── 元素注册 ──
const itemEls = new Map<string, HTMLElement>();

const context: MenuContext = {
  mode: computed(() => props.mode),
  collapsed: effectiveCollapsed,
  borderless: computed(() => props.borderless),
  selectedKey,
  openKeys: currentOpenKeys,
  rootId,
  isOpen,
  rootTriggerPathOf,
  isSelectedPath,
  tabIndexOf,
  registerItem,
  unregisterItem,
  registerPopup,
  unregisterPopup,
  activateLeaf,
  onSubmenuClick,
  hoverOpen,
  hoverClose,
  onPopupEnter,
  onPopupLeave,
  handleLayerKeydown,
  toggleCollapsed,
};

provide(menuContextKey, context);

function registerItem(pk: string, el: HTMLElement) {
  itemEls.set(pk, el);
}

function unregisterItem(pk: string) {
  itemEls.delete(pk);
}

function focusPath(keyPath: string[]) {
  const el = itemEls.get(pathKey(keyPath));
  if (el && typeof el.focus === 'function') el.focus();
}

/** 根层里「是给定 keyPath 前缀」的最长导航行 = 该分支最顶层触发项 */
function rootTriggerPathOf(keyPath: string[]): string[] | null {
  const target = pathKey(keyPath);
  const rows = layerNavRows(props.items, []);
  let best: MenuRow | null = null;
  for (const row of rows) {
    const rowKey = pathKey(row.keyPath);
    if (target === rowKey || target.startsWith(rowKey + MENU_PATH_SEP)) {
      if (!best || rowKey.length > pathKey(best.keyPath).length) best = row;
    }
  }
  return best ? best.keyPath : null;
}

// ── 叶子激活 ──
function activateLeaf(row: MenuRow, domEvent: MouseEvent | KeyboardEvent) {
  if (row.node.disabled) return;
  emit('click', { key: row.node.key, keyPath: row.keyPath, domEvent });
  emit('select', row.node.key, row.keyPath);
  if (selectedKey.value !== row.node.key) {
    selectedModel.value = row.node.key;
  }
  const isKeyboard = domEvent.type === 'keydown';
  if (props.mode !== 'inline' || effectiveCollapsed.value) {
    if (currentOpenKeys.value.length > 0) {
      clearHoverTimers();
      setOpenKeys([]);
      if (isKeyboard) {
        // 键盘激活关掉弹层链后，焦点回到最顶层触发项（被移除的项不能再留焦）
        const trigger = rootTriggerPathOf(row.keyPath);
        if (trigger) void nextTick(() => focusPath(trigger));
      }
    }
  }
}

function onSubmenuClick(row: MenuRow) {
  if (row.node.disabled) return;
  if (isOpen(row.node.key)) closeSubmenuByKeyPath(row.keyPath);
  else openSubmenuByKeyPath(row.keyPath);
}

// ── hover 开关（延时 120 / 180ms，可覆盖；hover 打开不移焦） ──
const HOVER_OPEN_DELAY = 120;
const HOVER_CLOSE_DELAY = 180;
const hoverOpenTimers = new Map<string, ReturnType<typeof setTimeout>>();
const hoverCloseTimers = new Map<string, ReturnType<typeof setTimeout>>();

function clearTimer(
  map: Map<string, ReturnType<typeof setTimeout>>,
  key: string,
) {
  const timer = map.get(key);
  if (timer !== undefined) {
    clearTimeout(timer);
    map.delete(key);
  }
}

function clearHoverTimers() {
  for (const timer of hoverOpenTimers.values()) clearTimeout(timer);
  for (const timer of hoverCloseTimers.values()) clearTimeout(timer);
  hoverOpenTimers.clear();
  hoverCloseTimers.clear();
}

function hoverOpen(row: MenuRow) {
  if (row.node.disabled) return;
  // inline 非折叠：展开由点击/键盘控制，hover 不展开
  if (props.mode === 'inline' && !effectiveCollapsed.value) return;
  clearTimer(hoverOpenTimers, row.node.key);
  clearTimer(hoverCloseTimers, row.node.key);
  if (isOpen(row.node.key)) return;
  hoverOpenTimers.set(
    row.node.key,
    setTimeout(() => {
      hoverOpenTimers.delete(row.node.key);
      openSubmenuByKeyPath(row.keyPath);
    }, HOVER_OPEN_DELAY),
  );
}

function hoverClose(row: MenuRow) {
  clearTimer(hoverOpenTimers, row.node.key);
  clearTimer(hoverCloseTimers, row.node.key);
  hoverCloseTimers.set(
    row.node.key,
    setTimeout(() => {
      hoverCloseTimers.delete(row.node.key);
      if (isOpen(row.node.key)) closeSubmenuByKeyPath(row.keyPath);
    }, HOVER_CLOSE_DELAY),
  );
}

function onPopupEnter(key: string) {
  clearTimer(hoverCloseTimers, key);
}

function onPopupLeave(row: MenuRow) {
  hoverClose(row);
}

// ── 弹层计数：决定何时挂 document 级 pointerdown（关闭态不常驻监听） ──
const popupCount = ref(0);

function registerPopup() {
  popupCount.value += 1;
}

function unregisterPopup() {
  popupCount.value = Math.max(0, popupCount.value - 1);
}

function onDocPointerDown(evt: Event) {
  const target = evt.target as HTMLElement | null;
  if (
    target &&
    typeof target.closest === 'function' &&
    (target.closest(`.${prefixCls('menu')}`) ||
      target.closest(`.${prefixCls('menu-popup')}`))
  ) {
    return;
  }
  // 外部点击：关闭全部弹层，不强制移焦
  closeAllPopups();
}

watch(
  () => popupCount.value > 0,
  (hasPopup) => {
    if (hasPopup)
      document.addEventListener('pointerdown', onDocPointerDown, true);
    else document.removeEventListener('pointerdown', onDocPointerDown, true);
  },
);

onBeforeUnmount(() => {
  document.removeEventListener('pointerdown', onDocPointerDown, true);
  clearHoverTimers();
});

// ── 折叠 ──
function toggleCollapsed() {
  clearHoverTimers();
  collapsedModel.value = !collapsedModel.value;
}

// ── 键盘 ──
function axisOf(kind: MenuLayerKind): MenuLayerAxis {
  if (kind === 'popup') return 'popup';
  if (kind === 'inline') return 'inline';
  if (props.mode === 'horizontal') return 'horizontal-root';
  if (props.mode === 'inline') return 'inline';
  return 'vertical-root';
}

function moveFocus(rows: MenuRow[], idx: number, dir: 1 | -1) {
  const n = rows.length;
  if (n === 0) return;
  for (let step = 1; step <= n; step++) {
    const cand = rows[(((idx + dir * step) % n) + n) % n];
    if (cand && !cand.node.disabled) {
      // 环绕一圈回到自身（只剩一个可用项）：不动作
      if (step === n) return;
      focusPath(cand.keyPath);
      return;
    }
  }
}

function focusEdge(rows: MenuRow[], toLast: boolean) {
  const available = rows.filter((row) => !row.node.disabled);
  if (available.length === 0) return;
  const target = toLast ? available[available.length - 1] : available[0];
  if (target) focusPath(target.keyPath);
}

/**
 * 弹出/展开后焦点进子层首可用项。
 * Teleport 面板是异步 patch：首次没找到元素时 nextTick 再试一次兜底。
 */
function focusFirstChildOf(keyPath: string[]) {
  const tryFocus = (): boolean => {
    const rows = layerNavRows(props.items, keyPath);
    const first = rows.find((row) => !row.node.disabled);
    if (!first) return true;
    focusPath(first.keyPath);
    return itemEls.has(pathKey(first.keyPath));
  };
  if (tryFocus()) return;
  void nextTick(() => {
    tryFocus();
  });
}

function openWithFocus(row: MenuRow) {
  openSubmenuByKeyPath(row.keyPath);
  void nextTick(() => focusFirstChildOf(row.keyPath));
}

function handleLeafKey(row: MenuRow, evt: KeyboardEvent) {
  if (row.node.disabled) {
    evt.preventDefault();
    return;
  }
  // 原生 <a> 的 Enter 会自行触发 click，由 click 路径统一 emit，避免双发
  if (row.node.href && evt.key === 'Enter') return;
  evt.preventDefault();
  activateLeaf(row, evt);
}

function onRootKeydown(evt: KeyboardEvent) {
  handleLayerKeydown([], 'root', evt);
}

function handleLayerKeydown(
  layerPath: string[],
  kind: MenuLayerKind,
  evt: KeyboardEvent,
) {
  const target = evt.target as HTMLElement | null;
  const itemEl =
    target && typeof target.closest === 'function'
      ? (target.closest('[role="menuitem"]') as HTMLElement | null)
      : null;
  if (!itemEl) return;
  const curKey = itemEl.dataset.keyPath ?? '';
  const rows = layerNavRows(props.items, layerPath);
  const idx = rows.findIndex((row) => pathKey(row.keyPath) === curKey);
  if (idx < 0) return;
  const row = rows[idx];
  if (!row) return;
  const axis = axisOf(kind);

  if (evt.key === 'Tab') {
    if (kind === 'popup') {
      // 弹层内 Tab：不放行默认跳转（Teleport 面板在 body 末尾，默认 Tab 会错位），
      // 关全部弹层并把焦点送回最顶层触发项停留
      evt.preventDefault();
      clearHoverTimers();
      const trigger = rootTriggerPathOf(layerPath);
      setOpenKeys([]);
      if (trigger) void nextTick(() => focusPath(trigger));
    }
    return;
  }

  if (evt.key === 'Escape') {
    if (kind === 'root') return;
    evt.preventDefault();
    clearHoverTimers();
    closeSubmenuByKeyPath(layerPath);
    void nextTick(() => focusPath(layerPath));
    return;
  }

  if (evt.key === 'Home' || evt.key === 'End') {
    evt.preventDefault();
    focusEdge(rows, evt.key === 'End');
    return;
  }

  if (axis === 'horizontal-root') {
    // 横向轴只管根层移动；↑ 在首层 no-op
    if (evt.key === 'ArrowLeft') {
      evt.preventDefault();
      moveFocus(rows, idx, -1);
      return;
    }
    if (evt.key === 'ArrowRight') {
      evt.preventDefault();
      moveFocus(rows, idx, 1);
      return;
    }
    if (evt.key === 'ArrowDown' || evt.key === 'Enter' || evt.key === ' ') {
      if (row.kind === 'submenu') {
        evt.preventDefault();
        openWithFocus(row);
        return;
      }
      if (evt.key !== 'ArrowDown') handleLeafKey(row, evt);
    }
    return;
  }

  if (evt.key === 'ArrowDown') {
    evt.preventDefault();
    moveFocus(rows, idx, 1);
    return;
  }
  if (evt.key === 'ArrowUp') {
    evt.preventDefault();
    moveFocus(rows, idx, -1);
    return;
  }

  if (axis === 'inline') {
    if (evt.key === 'ArrowRight') {
      if (row.kind === 'submenu' && !isOpen(row.node.key)) {
        evt.preventDefault();
        openWithFocus(row);
      }
      return;
    }
    if (evt.key === 'ArrowLeft') {
      if (kind === 'inline') {
        // 已展开子层内任意项按 ←：收起本层并回焦触发项
        evt.preventDefault();
        closeSubmenuByKeyPath(layerPath);
        focusPath(layerPath);
        return;
      }
      if (row.kind === 'submenu' && isOpen(row.node.key)) {
        evt.preventDefault();
        closeSubmenuByKeyPath(row.keyPath);
        focusPath(row.keyPath);
      }
      return;
    }
    if (evt.key === 'Enter' || evt.key === ' ') {
      if (row.kind === 'submenu') {
        evt.preventDefault();
        // inline：Enter/Space 只切换展开，焦点留在触发项
        if (isOpen(row.node.key)) closeSubmenuByKeyPath(row.keyPath);
        else openSubmenuByKeyPath(row.keyPath);
        focusPath(row.keyPath);
      } else {
        handleLeafKey(row, evt);
      }
    }
    return;
  }

  // vertical-root / popup 轴
  if (evt.key === 'ArrowRight') {
    if (row.kind === 'submenu') {
      evt.preventDefault();
      openWithFocus(row);
    }
    return;
  }
  if (evt.key === 'ArrowLeft') {
    if (axis === 'popup') {
      evt.preventDefault();
      clearHoverTimers();
      closeSubmenuByKeyPath(layerPath);
      void nextTick(() => focusPath(layerPath));
    }
    return;
  }
  if (evt.key === 'Enter' || evt.key === ' ') {
    if (row.kind === 'submenu') {
      evt.preventDefault();
      openWithFocus(row);
    } else {
      handleLeafKey(row, evt);
    }
    return;
  }
}
</script>
