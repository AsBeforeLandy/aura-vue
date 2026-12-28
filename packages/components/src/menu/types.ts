import type { ExtractPropTypes, PropType } from 'vue';

/** 菜单布局：垂直（子菜单弹层）/ 水平（子菜单下弹）/ 内嵌展开 */
export type MenuMode = 'vertical' | 'horizontal' | 'inline';

/** 菜单节点类型；缺省时有 children 视为 submenu，否则为 item */
export type MenuItemType = 'item' | 'submenu' | 'group' | 'divider';

/** 菜单数据节点（Menu 唯一声明方式，不提供插槽项，保证 role 树可控） */
export interface MenuItemConfig {
  /** 唯一 key（整棵树内不重复；区分选中值、展开集合与键盘定位） */
  key: string;
  /** 节点类型；缺省时按有无 children 推断 */
  type?: MenuItemType;
  /** 文案（叶子 / 子菜单触发项 / 分组标题） */
  label?: string;
  /** 图标标识（文本型标识，渲染为 aria-hidden 的装饰块） */
  icon?: string;
  /** 禁用该项（aria-disabled="true"，键盘跳过、回调不触发） */
  disabled?: boolean;
  /** 危险操作（红字 + danger-soft 底） */
  danger?: boolean;
  /** 导航型叶子：渲染为 <a role="menuitem" href>，仍 emit select/click 并走原生导航 */
  href?: string;
  /** 子节点（submenu 的子项 / group 的成员） */
  children?: MenuItemConfig[];
}

/** click 事件负载：keyPath 自根至叶 */
export interface MenuClickPayload {
  key: string;
  keyPath: string[];
  domEvent: MouseEvent | KeyboardEvent;
}

export const menuProps = {
  /** 布局与键盘轴：vertical / horizontal / inline */
  mode: {
    type: String as PropType<MenuMode>,
    default: 'vertical',
  },
  /** 菜单数据（分组 group 会被展平为「标题 + 成员」，divider 渲染为分隔线） */
  items: {
    type: Array as PropType<MenuItemConfig[]>,
    default: () => [],
  },
  /** 受控单选值（null 表示未选）；配合 v-model:selectedKey */
  selectedKey: {
    type: String as PropType<string | null | undefined>,
    default: undefined,
  },
  /** 非受控模式初始选中值 */
  defaultSelectedKey: {
    type: String as PropType<string | null>,
    default: null,
  },
  /** 受控展开集合；配合 v-model:openKeys（弹层模式恒为一条链，inline 可多开） */
  openKeys: {
    type: Array as PropType<string[] | undefined>,
    default: undefined,
  },
  /** 非受控模式初始展开集合 */
  defaultOpenKeys: {
    type: Array as PropType<string[]>,
    default: () => [],
  },
  /** 受控折叠态；配合 v-model:collapsed（仅 vertical / inline 生效） */
  collapsed: {
    type: Boolean as PropType<boolean | undefined>,
    default: undefined,
  },
  /** 非受控模式初始折叠态 */
  defaultCollapsed: {
    type: Boolean,
    default: false,
  },
  /** 是否渲染底部折叠开关（只控制渲染，不控制折叠状态） */
  collapsible: {
    type: Boolean,
    default: false,
  },
  /** 展开宽度（数字按 px；折叠宽固定 56px） */
  width: {
    type: [Number, String] as PropType<number | string>,
    default: 224,
  },
  /** 去掉容器侧边分隔线 */
  borderless: {
    type: Boolean,
    default: false,
  },
  /** 根菜单的可访问名称（aria-label） */
  ariaLabel: {
    type: String as PropType<string | undefined>,
    default: undefined,
  },
} as const;

export type MenuProps = ExtractPropTypes<typeof menuProps>;

export type MenuEmits = {
  (e: 'update:selectedKey', value: string | null): void;
  (e: 'select', key: string, keyPath: string[]): void;
  (e: 'click', payload: MenuClickPayload): void;
  (e: 'update:openKeys', value: string[]): void;
  (e: 'openChange', openKeys: string[]): void;
  (e: 'update:collapsed', value: boolean): void;
};
