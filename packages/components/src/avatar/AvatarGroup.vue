<template>
  <div
    v-if="items.length"
    :class="cls"
    :style="groupStyle"
    role="group"
    :aria-label="groupLabel"
  >
    <component :is="VNodeList" :nodes="visibleVnodes" />
    <!-- 溢出尾项：aria 文案「另有 N 位」，文本「+N」仅视觉 -->
    <span
      v-if="hiddenCount > 0"
      :class="prefixCls('avatar-group-rest')"
      :aria-label="`另有 ${hiddenCount} 位`"
      >+{{ hiddenCount }}</span
    >
  </div>
</template>

<script setup lang="ts">
import { computed, useSlots, type VNode } from 'vue';
import { Comment, Fragment, cloneVNode } from 'vue';
import { classNames, prefixCls } from '@aura-vue/shared';
import Avatar from './Avatar.vue';
import { avatarGroupProps } from './types';
import './style/index.less';

defineOptions({ name: 'AAvatarGroup' });

const props = defineProps(avatarGroupProps);

const slots = useSlots();

/**
 * 子项从默认插槽 vnode 直接提取（沿 CheckboxGroup 已验证手法：
 * 组 render 期调用 slots.default() 合法且首帧正确——无需子组件注册表）。
 * 过滤 Avatar 组件引用 + name 双兜底（跨编译实例时引用可能不等）。
 */
function collectAvatarVnodes(nodes: VNode[], acc: VNode[]): void {
  for (const vn of nodes) {
    if (!vn || vn.type === Comment) continue;
    if (vn.type === Fragment) {
      collectAvatarVnodes((vn.children as VNode[]) ?? [], acc);
      continue;
    }
    const isAvatar =
      vn.type === Avatar ||
      (vn.type as { name?: string } | null)?.name === 'AAvatar';
    if (isAvatar) acc.push(vn);
  }
}

const items = computed<VNode[]>(() => {
  const acc: VNode[] = [];
  collectAvatarVnodes(slots.default?.() ?? [], acc);
  return acc;
});

/** maxCount 非法（<=0）→ dev warn 并忽略限制（按不限处理） */
let warnedMaxCount = false;
const effectiveMax = computed(() => {
  if (props.maxCount === undefined) return Infinity;
  if (props.maxCount <= 0) {
    if (!warnedMaxCount) {
      warnedMaxCount = true;
      console.warn('[AuraVue] AvatarGroup: maxCount 应大于 0，已忽略该限制');
    }
    return Infinity;
  }
  return props.maxCount;
});

/** 前 maxCount 个子项：透传组级 size/shape（未传时不覆盖子项自身设置） */
const visibleVnodes = computed<VNode[]>(() => {
  const visible = items.value.slice(0, effectiveMax.value);
  return visible.map((vn, i) => {
    const extra: Record<string, unknown> = {};
    if (props.size !== undefined) extra.size = props.size;
    else if (vn.props?.size !== undefined) extra.size = vn.props.size;
    if (props.shape !== undefined) extra.shape = props.shape;
    else if (vn.props?.shape !== undefined) extra.shape = vn.props.shape;
    // 叠放顺序：前面的在上（首项 z-index 最高，逐项递减）
    extra.style = { zIndex: String(visible.length - i) };
    return cloneVNode(vn, extra);
  });
});

const hiddenCount = computed(() =>
  Math.max(0, items.value.length - visibleVnodes.value.length),
);

const cls = computed(() =>
  classNames(
    prefixCls('avatar-group'),
    props.shape === 'square' && prefixCls('avatar-group--square'),
  ),
);

/** 组尺寸注入 --avatar-size（供「+N」尾项跟随组尺寸） */
const groupStyle = computed(() => {
  const size = props.size;
  if (size === undefined) return undefined;
  const px =
    typeof size === 'number'
      ? size
      : size === 'sm'
        ? 24
        : size === 'lg'
          ? 40
          : 32;
  return { '--avatar-size': `${px}px` } as Record<string, string>;
});

const groupLabel = computed(
  () => props.ariaLabel ?? `共 ${items.value.length} 位`,
);

/** 局部函数组件：把已算好的 vnode 数组作为 fragment 渲染（模板不便直接渲染 vnode 数组） */
const VNodeList = (p: { nodes: VNode[] }) => p.nodes;
VNodeList.props = { nodes: { type: Array as () => VNode[], required: true } };
</script>
