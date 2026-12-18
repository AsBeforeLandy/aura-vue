<template>
  <div :class="prefixCls('card-grid')" :style="gridStyle">
    <component :is="VNodeList" :nodes="wrapped" />
  </div>
</template>

<script setup lang="ts">
import { computed, useSlots, type VNode } from 'vue';
import { Comment, Fragment, cloneVNode } from 'vue';
import { prefixCls } from '@aura-vue/shared';
import { cardGridProps } from './types';
import './style/index.less';

defineOptions({ name: 'ACardGrid' });

const props = defineProps(cardGridProps);
const slots = useSlots();

/** 默认插槽的子节点提取（扁化 Fragment）并为每项套上 grid-item 类（clip 分隔线需要） */
function collect(nodes: VNode[], acc: VNode[]): void {
  for (const vn of nodes) {
    if (!vn || vn.type === Comment) continue;
    if (vn.type === Fragment) {
      collect((vn.children as VNode[]) ?? [], acc);
      continue;
    }
    acc.push(vn);
  }
}

const wrapped = computed<VNode[]>(() => {
  const acc: VNode[] = [];
  collect(slots.default?.() ?? [], acc);
  return acc.map((vn) =>
    cloneVNode(vn, { class: prefixCls('card-grid-item') }),
  );
});

const gridStyle = computed(() => ({
  '--card-grid-columns': String(props.columns),
}));

/** 局部函数组件：把已算好的 vnode 数组作为 fragment 渲染 */
const VNodeList = (p: { nodes: VNode[] }) => p.nodes;
VNodeList.props = {
  nodes: { type: Array as () => VNode[], required: true },
};
</script>
