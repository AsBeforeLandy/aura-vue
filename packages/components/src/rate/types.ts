import type { ExtractPropTypes, PropType } from 'vue';

// ── step 对齐数学（纯函数，独立测试）──

export interface RateGeometry {
  step: number;
  min: number;
  max: number;
}

/** 值轴几何：allowHalf → step 0.5；allowClear → min 0（0 即未评分）；max = floor(count) */
export function rateGeometry(
  count: number,
  allowHalf: boolean,
  allowClear: boolean,
): RateGeometry {
  return {
    step: allowHalf ? 0.5 : 1,
    min: allowClear ? 0 : 1,
    max: Math.max(0, Math.floor(count)),
  };
}

/**
 * 对齐到 step 网格并 clamp（toFixed(1) 统一出口防 4.5000001 浮点尾数）。
 * NaN 按 0 处理后再对齐/夹逼；±Infinity 走正常 clamp（→ max / min）。
 */
export function snapRateValue(
  raw: number,
  count: number,
  allowHalf: boolean,
  allowClear: boolean,
): number {
  const { step, min, max } = rateGeometry(count, allowHalf, allowClear);
  const base = Number.isNaN(raw) ? 0 : raw;
  const clamped = Math.min(max, Math.max(min, base));
  const snapped = Math.round(clamped / step) * step;
  return Number(Math.min(max, Math.max(min, snapped)).toFixed(1));
}

// ── Props ──

export const rateProps = {
  /** 星数（总档数，默认 5） */
  count: {
    type: Number,
    default: 5,
  },
  /** 受控值（传入即受控；0 = 未评分） */
  value: {
    type: Number as PropType<number | undefined>,
    default: undefined,
  },
  /** 非受控初始值 */
  defaultValue: {
    type: Number as PropType<number | undefined>,
    default: undefined,
  },
  /** 允许半星（step 0.5） */
  allowHalf: {
    type: Boolean,
    default: false,
  },
  /** 点击已选值清空为 0（min = 0） */
  allowClear: {
    type: Boolean,
    default: true,
  },
  /** 禁用（不可聚焦、忽略一切交互、视觉灰化） */
  disabled: {
    type: Boolean,
    default: false,
  },
  /** 只读（可聚焦可读值，忽略键盘/点击） */
  readonly: {
    type: Boolean,
    default: false,
  },
  /** 尺寸档位：sm 16 / md 20 / lg 24（星尺寸，间距 4px） */
  size: {
    type: String as PropType<'sm' | 'md' | 'lg'>,
    default: 'md',
  },
  /** slider 可访问名称（未提供时 dev warn；也可用 aria-label 属性透传） */
  ariaLabel: {
    type: String as PropType<string | undefined>,
    default: undefined,
  },
  /** 表单字段名（API 预留，本批不渲染隐藏 input） */
  name: {
    type: String as PropType<string | undefined>,
    default: undefined,
  },
} as const;

export type RateProps = ExtractPropTypes<typeof rateProps>;

export type RateEmits = {
  (e: 'update:value', value: number): void;
  (e: 'change', value: number): void;
  (e: 'hover-change', value: number | null): void;
};
