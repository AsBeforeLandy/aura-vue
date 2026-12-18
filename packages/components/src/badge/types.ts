import type { ExtractPropTypes, PropType } from 'vue';

export type BadgeVariant = 'default' | 'success' | 'warning' | 'error' | 'info';

export type BadgeStatus =
  'success' | 'processing' | 'error' | 'warning' | 'default';

// ── 纯函数：count 归一化 ──

export interface NormalizedCount {
  /** 显示文本（数字溢出显示「99+」） */
  text: string;
  /** 可访问名称（用真实值：「120 条未读」；字符串无法知真实值 →「超过 N 条未读」） */
  aria: string;
}

/**
 * count 归一化：
 * - 数字：> overflowCount 显示「{overflowCount}+」，aria 用真实值；
 * - 字符串：显示原样，aria 用「超过 {overflowCount} 条未读」；
 * - 数字 0 且 showZero 关闭 → null（不渲染徽标节点）。
 */
export function normalizeCount(
  count: number | string | undefined,
  overflowCount: number,
  showZero: boolean,
): NormalizedCount | null {
  if (count === undefined || count === null) return null;

  if (typeof count === 'number') {
    if (count === 0 && !showZero) return null;
    const overflowed = count > overflowCount;
    return {
      text: overflowed ? `${overflowCount}+` : String(count),
      aria: `${count} 条未读`,
    };
  }

  // 字符串：无法知真实值
  return {
    text: count,
    aria: `超过 ${overflowCount} 条未读`,
  };
}

// ── Props ──

export const badgeProps = {
  /** 展示的计数（数字或字符串；传 status 时忽略） */
  count: {
    type: [Number, String] as PropType<number | string | undefined>,
    default: undefined,
  },
  /** 溢出阈值：超过后显示「{overflowCount}+」（aria 仍用真实值） */
  overflowCount: {
    type: Number,
    default: 99,
  },
  /** count 为 0 时是否显示徽标 */
  showZero: {
    type: Boolean,
    default: false,
  },
  /** 徽标形态：圆点（无文字） */
  dot: {
    type: Boolean,
    default: false,
  },
  /** 徽标颜色（不传默认 danger 红——未读计数惯性；default 为中性灰） */
  variant: {
    type: String as PropType<BadgeVariant | undefined>,
    default: undefined,
  },
  /** 徽标尺寸档位（small 14px/10px，仅建议 1-2 位数） */
  size: {
    type: String as PropType<'default' | 'small'>,
    default: 'default',
  },
  /** 状态点形态：传 status 即渲染「状态点 + text」（五色含 processing 脉冲） */
  status: {
    type: String as PropType<BadgeStatus | undefined>,
    default: undefined,
  },
  /** 状态点右侧文案（status 模式） */
  text: {
    type: String as PropType<string | undefined>,
    default: undefined,
  },
  /** 徽标偏移 [x, y] 像素（基于锚点向右下偏移） */
  offset: {
    type: Array as unknown as PropType<[number, number] | undefined>,
    default: undefined,
  },
  /** 徽标可访问名称覆盖（默认「N 条未读」/「有未读」） */
  ariaLabel: {
    type: String as PropType<string | undefined>,
    default: undefined,
  },
} as const;

export type BadgeProps = ExtractPropTypes<typeof badgeProps>;

// ── BadgeRibbon ──

export const badgeRibbonProps = {
  /** 飘带文案 */
  text: {
    type: String,
    default: '',
  },
  /** 位置：end 右上（默认）/ start 左上 */
  placement: {
    type: String as PropType<'start' | 'end'>,
    default: 'end',
  },
  /** 配色档位 */
  variant: {
    type: String as PropType<
      'primary' | 'success' | 'warning' | 'error' | 'info' | 'default'
    >,
    default: 'primary',
  },
  /** 自定义颜色（覆盖 variant；背景用该色） */
  color: {
    type: String as PropType<string | undefined>,
    default: undefined,
  },
} as const;

export type BadgeRibbonProps = ExtractPropTypes<typeof badgeRibbonProps>;
