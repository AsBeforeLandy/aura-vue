import type { ExtractPropTypes, PropType } from 'vue';

// ── 页码窗口数学（纯函数，独立测试）──

export type PagerSegment =
  { type: 'page'; value: number } | { type: 'ellipsis' };

/**
 * 折叠规则（视觉定稿）：首页与末页常驻 + 当前页 ±2 可见 + 省略号占位
 * （两侧省略号独立出现）。≤7 页时窗口覆盖全部页码，无省略号。
 */
export function buildPagerSegments(
  current: number,
  totalPages: number,
): PagerSegment[] {
  const visible = new Set<number>([1, totalPages]);
  const from = Math.max(1, current - 2);
  const to = Math.min(totalPages, current + 2);
  for (let p = from; p <= to; p++) visible.add(p);

  const sorted = [...visible].sort((a, b) => a - b);
  const segments: PagerSegment[] = [];
  let prev = 0;
  for (const p of sorted) {
    if (prev && p - prev > 1) segments.push({ type: 'ellipsis' });
    segments.push({ type: 'page', value: p });
    prev = p;
  }
  return segments;
}

export function clampPage(page: number, totalPages: number): number {
  return Math.min(Math.max(1, page), totalPages);
}

export function totalPagesOf(total: number, pageSize: number): number {
  return Math.max(1, Math.ceil(total / Math.max(1, pageSize)));
}

// ── Props ──

export const paginationProps = {
  /** 受控当前页（传入即视为受控模式；配合 v-model:current） */
  current: {
    type: Number,
    default: undefined,
  },
  /** 非受控模式初始页码 */
  defaultCurrent: {
    type: Number,
    default: 1,
  },
  /** 受控每页条数（配合 v-model:page-size） */
  pageSize: {
    type: Number,
    default: undefined,
  },
  /** 非受控模式初始每页条数 */
  defaultPageSize: {
    type: Number,
    default: 10,
  },
  /** 数据总条数；total=0 按 1 页渲染（current=1、prev/next 禁用） */
  total: {
    type: Number,
    default: 0,
  },
  /** 每页条数可选项（sizeChanger 开启时生效） */
  pageSizes: {
    type: Array as PropType<number[]>,
    default: () => [10, 20, 50, 100],
  },
  /** 是否显示每页条数选择器（复用 Select，sm 档） */
  showSizeChanger: {
    type: Boolean,
    default: false,
  },
  /** 是否显示快速跳转输入框（Enter / blur 提交，超范围自动 clamp） */
  showQuickJumper: {
    type: Boolean,
    default: false,
  },
  /** 简洁模式：prev ｜ 输入框 / N 页 ｜ next */
  simple: {
    type: Boolean,
    default: false,
  },
  /** 只有一页时隐藏整个分页器（含 total / sizeChanger / jumper） */
  hideOnSinglePage: {
    type: Boolean,
    default: false,
  },
  /** 禁用全部交互（所有 button / input / Select 均 disabled） */
  disabled: {
    type: Boolean,
    default: false,
  },
  /** 尺寸档位：md（默认，32px）与 sm（28px，服务紧凑表格场景） */
  size: {
    type: String as PropType<'md' | 'sm'>,
    default: 'md',
  },
} as const;

export type PaginationProps = ExtractPropTypes<typeof paginationProps>;

export type PaginationEmits = {
  (e: 'update:current', value: number): void;
  (e: 'update:pageSize', value: number): void;
  (e: 'change', page: number, pageSize: number): void;
};
