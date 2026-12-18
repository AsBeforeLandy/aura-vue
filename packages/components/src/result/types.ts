import type { ExtractPropTypes, PropType } from 'vue';

export type ResultStatus =
  'success' | 'error' | 'warning' | 'info' | '404' | '403' | '500';

export const resultProps = {
  /** 结果类型：四型圆环图标（success/error/warning/info）或数字字形（404/403/500） */
  status: {
    type: String as PropType<ResultStatus>,
    default: 'info',
  },
  /** 主标题（真实 heading 标签，级别由 titleLevel 决定） */
  title: {
    type: String,
    default: '',
  },
  /** 副标题（说明文案） */
  subtitle: {
    type: String,
    default: '',
  },
  /** 标题层级 1-6（titleLevel=2 → h2） */
  titleLevel: {
    type: Number as PropType<1 | 2 | 3 | 4 | 5 | 6>,
    default: 2,
  },
} as const;

export type ResultProps = ExtractPropTypes<typeof resultProps>;
