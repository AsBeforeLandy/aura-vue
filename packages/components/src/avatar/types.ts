import type { ExtractPropTypes, PropType } from 'vue';

export const avatarProps = {
  /** 图片地址（空/未传时进入回退内容，不渲染 img） */
  src: {
    type: String as PropType<string | undefined>,
    default: undefined,
  },
  /**
   * 图片替代文本（图片模式的可访问名称来源）。
   * 缺省推断：默认插槽为纯文本时取该文本；仍无则空串。
   */
  alt: {
    type: String as PropType<string | undefined>,
    default: undefined,
  },
  /** 尺寸档位（sm 24 / md 32 / lg 40）或像素数字（字号 clamp 推导） */
  size: {
    type: [String, Number] as PropType<'sm' | 'md' | 'lg' | number>,
    default: 'md',
  },
  /** 形状：circle 50% / square 6px */
  shape: {
    type: String as PropType<'circle' | 'square'>,
    default: 'circle',
  },
  /** 配色：default（bg-soft 底）/ primary（主色底白字） */
  variant: {
    type: String as PropType<'default' | 'primary'>,
    default: 'default',
  },
} as const;

export type AvatarProps = ExtractPropTypes<typeof avatarProps>;

// ── AvatarGroup ──

export const avatarGroupProps = {
  /** 最多显示的头像数，超出折叠为「+N」尾项（<=0 视为非法，dev warn 并忽略） */
  maxCount: {
    type: Number as PropType<number | undefined>,
    default: undefined,
  },
  /** 透传给子 Avatar（未传则保持子项自身设置）——默认 undefined 以区分「未传」 */
  size: {
    type: [String, Number] as PropType<'sm' | 'md' | 'lg' | number | undefined>,
    default: undefined,
  },
  shape: {
    type: String as PropType<'circle' | 'square' | undefined>,
    default: undefined,
  },
  /** 组可访问名称（默认「共 N 位」，N 为实际子项总数） */
  ariaLabel: {
    type: String as PropType<string | undefined>,
    default: undefined,
  },
} as const;

export type AvatarGroupProps = ExtractPropTypes<typeof avatarGroupProps>;
