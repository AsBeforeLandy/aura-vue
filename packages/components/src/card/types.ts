import type { ExtractPropTypes, PropType } from 'vue';

export interface CardTab {
  key: string;
  label: string;
  disabled?: boolean;
}

export const cardProps = {
  /**
   * 卡片外观：default（边框 + 底）/ outlined（边框 + 透明底）/
   * elevated（无边框 + 阴影）。
   * glass 不在支持范围——传入时按 default 渲染并 dev warn（毛玻璃属业务皮肤层）。
   */
  variant: {
    type: String as PropType<'default' | 'outlined' | 'elevated' | 'glass'>,
    default: 'default',
  },
  /** 尺寸档位：sm 12 / md 16 / lg 24 内边距 */
  size: {
    type: String as PropType<'sm' | 'md' | 'lg'>,
    default: 'md',
  },
  /** 加载中：骨架条（aria-busy + 骨架 aria-hidden） */
  loading: {
    type: Boolean,
    default: false,
  },
  /** 悬浮效果：仅阴影淡入（cursor pointer；纯视觉 affordance，不赋予 role/tabindex） */
  hoverable: {
    type: Boolean,
    default: false,
  },
  /** 卡片标题（title 插槽优先） */
  title: {
    type: String,
    default: '',
  },
  /** tab 模式：tab 列表（非空即渲染 tablist + 激活 tabpanel） */
  tabList: {
    type: Array as PropType<CardTab[]>,
    default: () => [],
  },
  /** 受控激活 tab key（传入即受控） */
  activeTabKey: {
    type: String as PropType<string | undefined>,
    default: undefined,
  },
  /** 非受控激活 tab 初始 key（缺省取第一个可用 tab） */
  defaultActiveTabKey: {
    type: String as PropType<string | undefined>,
    default: undefined,
  },
  /** tablist 的可访问名称覆盖（缺省用 title） */
  ariaLabel: {
    type: String as PropType<string | undefined>,
    default: undefined,
  },
} as const;

export type CardProps = ExtractPropTypes<typeof cardProps>;

export type CardEmits = {
  (e: 'update:activeTabKey', key: string): void;
};

// ── CardMeta ──

export const cardMetaProps = {
  /** 标题 */
  title: {
    type: String,
    default: '',
  },
  /** 描述 */
  description: {
    type: String,
    default: '',
  },
} as const;

export type CardMetaProps = ExtractPropTypes<typeof cardMetaProps>;

// ── CardGrid ──

export const cardGridProps = {
  /** 每行列数（网格项 flex-basis = 100% / columns） */
  columns: {
    type: Number,
    default: 3,
  },
} as const;

export type CardGridProps = ExtractPropTypes<typeof cardGridProps>;
