import type { ComputedRef, InjectionKey } from 'vue';
import type { MenuItemConfig, MenuMode } from './types';

/**
 * keyPath 序列化分隔符。
 *
 * 用 ASCII 控制字符而不是 `/` 或 `.`，避免业务 key 里出现同名符号后
 * 拼接串撞车（例如 `a/b` + `c` 与 `a` + `b/c`）。
 */
export const MENU_PATH_SEP = '\u0001';

/** 把 keyPath 拼成字符串键（层 id / 元素注册表键共用） */
export function pathKey(keyPath: string[]): string {
  return keyPath.join(MENU_PATH_SEP);
}

/** 节点解析后的类型 */
export type ResolvedMenuType = 'item' | 'submenu' | 'group' | 'divider';

/** 缺省类型：有 children 视为 submenu，否则为 item */
export function resolveMenuType(node: MenuItemConfig): ResolvedMenuType {
  if (node.type) return node.type;
  return node.children?.length ? 'submenu' : 'item';
}

/** 可渲染行的种类：group 会被拆成标题行 + 成员行，保证每行恰好一个 <li> */
export type MenuRowKind = 'divider' | 'group-title' | 'item' | 'submenu';

export interface MenuRow {
  kind: MenuRowKind;
  node: MenuItemConfig;
  /** 根 → 叶的完整路径（group 成员路径包含 group 的 key） */
  keyPath: string[];
}

/**
 * 把一层节点展平成可渲染行。
 *
 * group 是纯视觉分组（ux 定稿：标题行 li role="presentation"、成员与普通项
 * 同层平铺、无 role=group 容器），因此这里把 group 拆成「标题行 + 子项行」。
 * 这同时保证递归组件 MenuNode 每行只输出单个 <li>（单根组件约定）。
 */
export function flattenRows(
  nodes: MenuItemConfig[],
  basePath: string[],
): MenuRow[] {
  const rows: MenuRow[] = [];
  const walk = (list: MenuItemConfig[], prefix: string[]) => {
    for (const node of list) {
      const type = resolveMenuType(node);
      const keyPath = [...prefix, node.key];
      if (type === 'group') {
        rows.push({ kind: 'group-title', node, keyPath });
        walk(node.children ?? [], keyPath);
      } else if (type === 'divider') {
        rows.push({ kind: 'divider', node, keyPath });
      } else {
        rows.push({ kind: type, node, keyPath });
      }
    }
  };
  walk(nodes, basePath);
  return rows;
}

/** 导航行：只保留可聚焦项（item / submenu）；divider 与 group 标题不入 Tab 序 */
export function navRowsOf(rows: MenuRow[]): MenuRow[] {
  return rows.filter((r) => r.kind === 'item' || r.kind === 'submenu');
}

/** 按 key 在整棵树里先序 DFS 找完整 keyPath；找不到返回 null */
export function findKeyPath(
  items: MenuItemConfig[],
  key: string,
  base: string[] = [],
): string[] | null {
  for (const node of items) {
    const keyPath = [...base, node.key];
    if (node.key === key) return keyPath;
    if (node.children?.length) {
      const hit = findKeyPath(node.children, key, keyPath);
      if (hit) return hit;
    }
  }
  return null;
}

/** 沿 keyPath 逐段取节点（group 也算路径段）；任一段缺失返回 null */
export function nodeAtPath(
  items: MenuItemConfig[],
  keyPath: string[],
): MenuItemConfig | null {
  let list: MenuItemConfig[] | undefined = items;
  let node: MenuItemConfig | null = null;
  for (const key of keyPath) {
    const hit: MenuItemConfig | undefined = list?.find((n) => n.key === key);
    if (!hit) return null;
    node = hit;
    list = hit.children;
  }
  return node;
}

/** 某一层的原始节点（layerPath 为空即根层） */
export function layerChildren(
  items: MenuItemConfig[],
  layerPath: string[],
): MenuItemConfig[] {
  if (layerPath.length === 0) return items;
  return nodeAtPath(items, layerPath)?.children ?? [];
}

/** 某一层的导航行（group 已展平、divider 已滤除） */
export function layerNavRows(
  items: MenuItemConfig[],
  layerPath: string[],
): MenuRow[] {
  return navRowsOf(flattenRows(layerChildren(items, layerPath), layerPath));
}

/** keyPath 上出现过的 submenu key（group / 叶子被过滤），用于 openKeys */
export function submenuKeysOnPath(
  items: MenuItemConfig[],
  keyPath: string[],
): string[] {
  const keys: string[] = [];
  let list: MenuItemConfig[] | undefined = items;
  for (const key of keyPath) {
    const hit: MenuItemConfig | undefined = list?.find((n) => n.key === key);
    if (!hit) break;
    if (resolveMenuType(hit) === 'submenu') keys.push(key);
    list = hit.children;
  }
  return keys;
}

/**
 * 弹层模式的 openKeys 归一化：只保留新键的祖先链（submenu）+ 新键自身。
 * 同层兄弟与兄弟的子孙一并剔除 —— 弹层模式同级互斥（inline 不走这里，见 Menu.vue）。
 */
export function normalizePopupOpenKeys(
  items: MenuItemConfig[],
  newKeyPath: string[],
): string[] {
  return submenuKeysOnPath(items, newKeyPath);
}

/** 关闭某个子菜单及其全部后代（弹层关闭 / Esc / ← 共用） */
export function closeKeysUnder(
  items: MenuItemConfig[],
  openKeys: string[],
  keyPath: string[],
): string[] {
  const prefix = pathKey(keyPath);
  return openKeys.filter((key) => {
    const full = findKeyPath(items, key);
    // 树里已不存在的 key（告警过）直接丢弃，避免幽灵键留在 openKeys
    if (!full) return false;
    const fullKey = pathKey(full);
    return !(fullKey === prefix || fullKey.startsWith(prefix + MENU_PATH_SEP));
  });
}

/** 选中项的祖先 submenu key 集合（selected-path 视觉用，不输出 aria） */
export function selectedPathKeys(
  items: MenuItemConfig[],
  selectedKey: string | null,
): string[] {
  if (!selectedKey) return [];
  const full = findKeyPath(items, selectedKey);
  if (!full) return [];
  return submenuKeysOnPath(items, full.slice(0, -1));
}

/** 层类型：根层 / inline 展开组 / 弹层。键盘轴按「层」判定，不按 mode 全局判定 */
export type MenuLayerKind = 'root' | 'inline' | 'popup';

/** 键盘轴：horizontal 只作用于根层；进弹层后一律按普通 vertical 弹层处理 */
export type MenuLayerAxis =
  'horizontal-root' | 'vertical-root' | 'inline' | 'popup';

/** Menu 提供给递归节点 MenuNode 的上下文 */
export interface MenuContext {
  mode: ComputedRef<MenuMode>;
  /** 实际生效的折叠态（horizontal 不参与折叠） */
  collapsed: ComputedRef<boolean>;
  borderless: ComputedRef<boolean>;
  /** 当前选中值（null 表示未选） */
  selectedKey: ComputedRef<string | null>;
  /** 当前展开/开合集合的只读快照 */
  openKeys: ComputedRef<string[]>;
  /** 根 ul 的 id（aria-controls 目标） */
  rootId: string;
  /** 该 submenu 是否处于「可见的打开态」（openKeys 命中且未被折叠切换压制） */
  isOpen(key: string): boolean;
  /** 是否为根层导航中的最高层触发项路径（叶子激活后回焦用） */
  rootTriggerPathOf(keyPath: string[]): string[] | null;
  /** 选中项祖先 submenu（仅视觉 selected-path） */
  isSelectedPath(key: string): boolean;
  /** 该项在所属层中的 roving tabindex（0 / -1） */
  tabIndexOf(layerPath: string[], row: MenuRow): number;
  /** 每个 submenu 触发项 / 菜单项的可聚焦元素注册（focus 调用用） */
  registerItem(pathKeyStr: string, el: HTMLElement): void;
  unregisterItem(pathKeyStr: string): void;
  /** 弹层挂载计数：Menu 用它决定何时挂 document 级 pointerdown */
  registerPopup(): void;
  unregisterPopup(): void;
  /** 点击 / 键盘激活叶子 */
  activateLeaf(row: MenuRow, domEvent: MouseEvent | KeyboardEvent): void;
  /** 点击 submenu 触发项（展开 / 收起，不选中） */
  onSubmenuClick(row: MenuRow): void;
  /** hover 打开 / 关闭（延时由 Menu 实现） */
  hoverOpen(row: MenuRow): void;
  hoverClose(row: MenuRow): void;
  onPopupEnter(key: string): void;
  onPopupLeave(row: MenuRow): void;
  /** 层容器上的键盘委派（根 ul / inline group ul / 弹层 ul 各绑一份） */
  handleLayerKeydown(
    layerPath: string[],
    kind: MenuLayerKind,
    evt: KeyboardEvent,
  ): void;
  toggleCollapsed(): void;
}

export const menuContextKey: InjectionKey<MenuContext> =
  Symbol('aura-menu-context');
