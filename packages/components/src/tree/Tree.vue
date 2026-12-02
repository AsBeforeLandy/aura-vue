<template>
  <ul :class="cls" role="tree">
    <TreeItem v-for="node in data" :key="node.value" :node="node" :level="1" />
  </ul>
</template>

<script setup lang="ts">
// 树的语义容器：ul role=tree；节点由内部 TreeItem 递归渲染。
// 键盘导航按 WAI-ARIA treeview 模式：↓/↑ 在可见节点间移动焦点
// （跳过禁用、不环绕、末尾 clamp）、→ 展开/进入子级、← 折叠/回父级、
// Enter/Space 选中（与点击走同一条 select 路径）。
import { computed, provide, ref } from 'vue';
import { prefixCls } from '@aura-vue/shared';
import { useControllable } from '../composables/use-controllable';
import TreeItem from './TreeItem.vue';
import {
  treeProps,
  type TreeContext,
  type TreeEmits,
  type TreeNode,
} from './types';
import './style/index.less';

defineOptions({ name: 'ATree' });

const props = defineProps(treeProps);
const emit = defineEmits<TreeEmits>();

const selected = useControllable<string>(props, emit);

/** 展开集合：expandAll 优先，其次 defaultExpandedKeys */
const expanded = ref<Set<string>>(
  new Set(
    props.expandAll ? collectParentKeys(props.data) : props.defaultExpandedKeys,
  ),
);

/** 只收集有子节点的 value（叶子没有展开态） */
function collectParentKeys(nodes: TreeNode[], acc: string[] = []): string[] {
  for (const node of nodes) {
    if (node.children?.length) {
      acc.push(node.value);
      collectParentKeys(node.children, acc);
    }
  }
  return acc;
}

function toggle(value: string) {
  const next = new Set(expanded.value);
  if (next.has(value)) {
    next.delete(value);
  } else {
    next.add(value);
  }
  expanded.value = next;
}

function select(value: string) {
  const node = findNode(props.data, value);
  if (!node || node.disabled) return;
  if (selected.value !== value) {
    selected.value = value;
    emit('change', value);
  }
}

function findNode(nodes: TreeNode[], value: string): TreeNode | undefined {
  for (const node of nodes) {
    if (node.value === value) return node;
    const hit = node.children ? findNode(node.children, value) : undefined;
    if (hit) return hit;
  }
  return undefined;
}

// ── 键盘导航 ──

/** 拍平的可见节点行：按渲染顺序，跳过折叠子树，携带导航所需信息 */
interface VisibleNode {
  value: string;
  disabled: boolean;
  hasChildren: boolean;
  /** 当前是否处于展开状态（仅父节点可能为 true） */
  expanded: boolean;
  /** 父节点 value（顶层为 null，← 回退目标） */
  parent: string | null;
}

const visibleKeys = computed<VisibleNode[]>(() => {
  const rows: VisibleNode[] = [];
  const walk = (nodes: TreeNode[], parent: string | null) => {
    for (const node of nodes) {
      const hasChildren = Boolean(node.children?.length);
      const isExpanded = hasChildren && expanded.value.has(node.value);
      rows.push({
        value: node.value,
        disabled: Boolean(node.disabled),
        hasChildren,
        expanded: isExpanded,
        parent,
      });
      if (isExpanded) walk(node.children!, node.value);
    }
  };
  walk(props.data, null);
  return rows;
});

/** roving tabindex 锚点（focus 转移不经此处，直接调 element.focus()） */
const activeValue = computed<string | null>(() => {
  if (selected.value !== undefined) return selected.value;
  return visibleKeys.value.find((v) => !v.disabled)?.value ?? null;
});

const nodeRefs = new Map<string, HTMLElement>();

function registerNode(value: string, el: HTMLElement) {
  nodeRefs.set(value, el);
}

function unregisterNode(value: string) {
  nodeRefs.delete(value);
}

const NAV_KEYS = [
  'ArrowDown',
  'ArrowUp',
  'ArrowRight',
  'ArrowLeft',
  'Enter',
  ' ',
];

function handleKeydown(value: string, evt: KeyboardEvent) {
  if (!NAV_KEYS.includes(evt.key)) return;
  const idx = visibleKeys.value.findIndex((v) => v.value === value);
  if (idx === -1) return;
  const current = visibleKeys.value[idx];

  const focusRow = (row: VisibleNode | undefined) => {
    if (row) nodeRefs.get(row.value)?.focus();
  };

  switch (evt.key) {
    case 'ArrowDown': {
      // 向后找第一个可用项（不环绕，末尾 clamp）
      focusRow(visibleKeys.value.slice(idx + 1).find((v) => !v.disabled));
      break;
    }
    case 'ArrowUp': {
      const prev = [...visibleKeys.value.slice(0, idx)]
        .reverse()
        .find((v) => !v.disabled);
      focusRow(prev);
      break;
    }
    case 'ArrowRight': {
      // 无子忽略；有子未展开则展开；已展开则进入第一个子节点（拍平后紧邻）
      if (current.hasChildren && !current.expanded) {
        toggle(value);
      } else if (current.expanded) {
        focusRow(visibleKeys.value[idx + 1]);
      }
      break;
    }
    case 'ArrowLeft': {
      // 已展开则折叠；否则回到父节点（顶层无父不动）
      if (current.expanded) {
        toggle(value);
      } else if (current.parent) {
        focusRow(visibleKeys.value.find((v) => v.value === current.parent));
      }
      break;
    }
    case 'Enter':
    case ' ': {
      // 与点击走同一条 select()（含 disabled 拦截）；
      // preventDefault 阻止 button 的原生 Space/Enter click 触发，避免双发
      select(value);
      break;
    }
  }
  evt.preventDefault();
}

provide<TreeContext>('aura-tree', {
  isSelected: (value) => selected.value === value,
  isExpanded: (value) => expanded.value.has(value),
  toggle,
  select,
  handleKeydown,
  activeValue,
  registerNode,
  unregisterNode,
});

const cls = computed(() => prefixCls('tree'));
</script>
