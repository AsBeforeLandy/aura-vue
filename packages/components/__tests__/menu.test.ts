import { afterEach, describe, expect, it, vi } from 'vitest';
import { mount } from '@vue/test-utils';
import type { VueWrapper } from '@vue/test-utils';
import { nextTick } from 'vue';
import { Menu } from '../src/menu';
import type { MenuItemConfig } from '../src/menu';

const ITEMS: MenuItemConfig[] = [
  { key: 'dashboard', label: '仪表盘', icon: '▦' },
  {
    key: 'users',
    label: '用户管理',
    icon: '⚇',
    children: [
      { key: 'users-list', label: '用户列表' },
      { key: 'users-roles', label: '角色权限' },
      { key: 'users-ban', label: '封禁用户', disabled: true },
    ],
  },
  { key: 'settings', label: '系统设置', disabled: true },
  {
    key: 'reports',
    label: '报表',
    children: [{ key: 'reports-daily', label: '日报' }],
  },
  { key: 'sep', type: 'divider' },
  {
    key: 'grp',
    type: 'group',
    label: '更多',
    children: [
      { key: 'about', label: '关于' },
      { key: 'remove', label: '删除', danger: true },
      { key: 'docs', label: '文档', href: '/docs' },
    ],
  },
];

/** Teleport 面板挂在 body 下，跨用例会残留，统一收集并在 afterEach 卸载 */
const wrappers: VueWrapper<any>[] = [];

function mountMenu(props: Record<string, unknown> = {}) {
  const wrapper = mount(Menu, {
    props: { items: ITEMS, ...props },
    attachTo: document.body,
  });
  wrappers.push(wrapper);
  return wrapper;
}

afterEach(() => {
  wrappers.forEach((w) => w.unmount());
  wrappers.length = 0;
  document.body.innerHTML = '';
  vi.useRealTimers();
});

function findItem(key: string, root: ParentNode = document.body) {
  return root.querySelector<HTMLElement>(
    `[role="menuitem"][data-key="${key}"]`,
  );
}

function getPopups() {
  return Array.from(
    document.body.querySelectorAll<HTMLElement>('.aura-menu-popup'),
  );
}

function getPopup() {
  return document.body.querySelector<HTMLElement>('.aura-menu-popup');
}

/** 模拟键盘：聚焦 + 派发 keydown，并等待（可能的）异步 focus/渲染 */
async function press(el: HTMLElement | null, key: string) {
  if (!el) throw new Error('press: 目标元素不存在');
  el.focus();
  const evt = new KeyboardEvent('keydown', {
    key,
    bubbles: true,
    cancelable: true,
  });
  el.dispatchEvent(evt);
  await nextTick();
  await nextTick();
  return evt;
}

async function click(el: HTMLElement | null) {
  if (!el) throw new Error('click: 目标元素不存在');
  el.click();
  await nextTick();
  await nextTick();
}

function pointer(
  el: HTMLElement | null,
  type: 'pointerenter' | 'pointerleave',
) {
  if (!el) throw new Error('pointer: 目标元素不存在');
  el.dispatchEvent(new Event(type));
}

describe('Menu 结构 / ARIA 基础', () => {
  it('正常：根 ul role=menu，默认 vertical 方向', () => {
    const wrapper = mountMenu();
    const ul = wrapper.find('ul[role="menu"]');
    expect(ul.exists()).toBe(true);
    expect(ul.attributes('aria-orientation')).toBe('vertical');
  });

  it('正常：horizontal 模式输出 aria-orientation=horizontal', () => {
    const wrapper = mountMenu({ mode: 'horizontal' });
    expect(wrapper.find('ul[role="menu"]').attributes('aria-orientation')).toBe(
      'horizontal',
    );
  });

  it('正常：inline 模式 aria-orientation 仍为 vertical', () => {
    const wrapper = mountMenu({ mode: 'inline' });
    expect(wrapper.find('ul[role="menu"]').attributes('aria-orientation')).toBe(
      'vertical',
    );
  });

  it('正常：叶子项是 li role=none > button role=menuitem', () => {
    mountMenu();
    const item = findItem('dashboard');
    expect(item?.tagName).toBe('BUTTON');
    expect(item?.getAttribute('type')).toBe('button');
    expect(item?.closest('li')?.getAttribute('role')).toBe('none');
  });

  it('正常：href 项渲染为 <a role=menuitem href>', () => {
    mountMenu();
    const link = findItem('docs');
    expect(link?.tagName).toBe('A');
    expect(link?.getAttribute('href')).toBe('/docs');
    expect(link?.getAttribute('role')).toBe('menuitem');
  });

  it('正常：divider 为 li role=separator，group 标题为 li role=presentation', () => {
    const wrapper = mountMenu();
    expect(wrapper.find('li[role="separator"]').exists()).toBe(true);
    const title = wrapper.find('li[role="presentation"]');
    expect(title.exists()).toBe(true);
    expect(title.text()).toBe('更多');
  });

  it('正常：图标与箭头 aria-hidden', () => {
    const wrapper = mountMenu();
    const icon = wrapper.find('.aura-menu-item-icon');
    expect(icon.attributes('aria-hidden')).toBe('true');
    const arrow = wrapper.find('.aura-menu-item-arrow');
    expect(arrow.attributes('aria-hidden')).toBe('true');
  });

  it('正常：aria-current=page 只出现在选中叶子', () => {
    mountMenu({ defaultSelectedKey: 'dashboard' });
    expect(findItem('dashboard')?.getAttribute('aria-current')).toBe('page');
    expect(findItem('users')?.getAttribute('aria-current')).toBeNull();
    expect(findItem('reports')?.getAttribute('aria-current')).toBeNull();
  });

  it('边界：缺 label 的项在开发环境告警', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    mountMenu({ items: [{ key: 'x' }] });
    expect(warn).toHaveBeenCalledWith(expect.stringContaining('缺少 label'));
    expect(warn).toHaveBeenCalledWith(expect.stringContaining('x'));
    warn.mockRestore();
  });

  it('边界：重复 key 告警但不崩', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const wrapper = mountMenu({
      items: [
        { key: 'a', label: 'A' },
        { key: 'a', label: 'A2' },
      ],
    });
    expect(warn).toHaveBeenCalledWith(expect.stringContaining('重复 key'));
    expect(wrapper.findAll('[role="menuitem"]').length).toBe(2);
    warn.mockRestore();
  });

  it('异常：items 为空渲染空容器不崩', () => {
    const wrapper = mountMenu({ items: [] });
    expect(wrapper.find('ul[role="menu"]').exists()).toBe(true);
    expect(wrapper.findAll('[role="menuitem"]').length).toBe(0);
  });

  it('正常：ariaLabel 透传到根 ul', () => {
    const wrapper = mountMenu({ ariaLabel: '主导航' });
    expect(wrapper.find('ul[role="menu"]').attributes('aria-label')).toBe(
      '主导航',
    );
  });
});

describe('Menu 选择与事件', () => {
  it('正常：点击叶子 emit click（含 keyPath）与 select，并更新选中值', async () => {
    const wrapper = mountMenu();
    await click(findItem('about'));
    const clickPayload = wrapper.emitted('click')?.[0]?.[0] as {
      key: string;
      keyPath: string[];
    };
    expect(clickPayload.key).toBe('about');
    expect(clickPayload.keyPath).toEqual(['grp', 'about']);
    expect(wrapper.emitted('select')?.[0]).toEqual(['about', ['grp', 'about']]);
    expect(wrapper.emitted('update:selectedKey')?.[0]).toEqual(['about']);
    expect(findItem('about')?.getAttribute('aria-current')).toBe('page');
  });

  it('正常：defaultSelectedKey 非受控初始选中', () => {
    mountMenu({ defaultSelectedKey: 'about' });
    expect(
      findItem('about')?.classList.contains('aura-menu-item--selected'),
    ).toBe(true);
  });

  it('边界：受控 selectedKey 不回填时视觉不变', async () => {
    const wrapper = mountMenu({ selectedKey: 'dashboard' });
    await click(findItem('about'));
    expect(wrapper.emitted('update:selectedKey')?.[0]).toEqual(['about']);
    expect(findItem('dashboard')?.getAttribute('aria-current')).toBe('page');
    expect(findItem('about')?.getAttribute('aria-current')).toBeNull();
  });

  it('边界：同一项重复点击不重复 emit update:selectedKey', async () => {
    const wrapper = mountMenu({ defaultSelectedKey: 'dashboard' });
    await click(findItem('dashboard'));
    expect(wrapper.emitted('update:selectedKey')).toBeUndefined();
    expect(wrapper.emitted('select')?.length).toBe(1);
  });

  it('正常：disabled 项点击不触发任何回调', async () => {
    const wrapper = mountMenu();
    await click(findItem('settings'));
    expect(wrapper.emitted('click')).toBeUndefined();
    expect(wrapper.emitted('select')).toBeUndefined();
    expect(findItem('settings')?.getAttribute('aria-disabled')).toBe('true');
  });

  it('正常：点击 submenu 触发项只展开不选中', async () => {
    const wrapper = mountMenu();
    await click(findItem('users'));
    expect(wrapper.emitted('select')).toBeUndefined();
    expect(wrapper.emitted('update:selectedKey')).toBeUndefined();
    expect(wrapper.emitted('update:openKeys')?.[0]).toEqual([['users']]);
    expect(getPopup()).not.toBeNull();
    expect(findItem('users')?.getAttribute('aria-expanded')).toBe('true');
  });

  it('正常：danger 项带 --danger 类', () => {
    mountMenu();
    expect(
      findItem('remove')?.classList.contains('aura-menu-item--danger'),
    ).toBe(true);
  });

  it('正常：选中项在子菜单内时祖先触发项带 --selected-path', () => {
    mountMenu({ defaultSelectedKey: 'users-list' });
    expect(
      findItem('users')?.classList.contains('aura-menu-item--selected-path'),
    ).toBe(true);
    expect(
      findItem('dashboard')?.classList.contains(
        'aura-menu-item--selected-path',
      ),
    ).toBe(false);
  });

  it('边界：点击叶子后弹层关闭且不发键盘回焦', async () => {
    mountMenu();
    await click(findItem('users'));
    expect(getPopup()).not.toBeNull();
    const child = findItem('users-list');
    await click(child);
    expect(getPopup()).toBeNull();
  });

  it('异常：href 叶子 click 也 emit select 与 click', async () => {
    const wrapper = mountMenu();
    await click(findItem('docs'));
    expect(wrapper.emitted('select')?.[0]).toEqual(['docs', ['grp', 'docs']]);
    expect(wrapper.emitted('click')?.length).toBe(1);
  });
});

describe('Menu roving tabindex 与键盘导航', () => {
  it('正常：有选中项时锚点落在选中叶子', () => {
    mountMenu({ defaultSelectedKey: 'dashboard' });
    expect(findItem('dashboard')?.getAttribute('tabindex')).toBe('0');
    expect(findItem('users')?.getAttribute('tabindex')).toBe('-1');
  });

  it('边界：无选中项时锚点落在第一个可用项（跳过 disabled）', () => {
    mountMenu({
      items: [
        { key: 'a', label: 'A', disabled: true },
        { key: 'b', label: 'B' },
        { key: 'c', label: 'C' },
      ],
    });
    expect(findItem('a')?.getAttribute('tabindex')).toBe('-1');
    expect(findItem('b')?.getAttribute('tabindex')).toBe('0');
  });

  it('边界：全 disabled 时本层没有 tabindex=0', () => {
    mountMenu({
      items: [
        { key: 'a', label: 'A', disabled: true },
        { key: 'b', label: 'B', disabled: true },
      ],
    });
    expect(findItem('a')?.getAttribute('tabindex')).toBe('-1');
    expect(findItem('b')?.getAttribute('tabindex')).toBe('-1');
  });

  it('边界：选中项在子菜单内时根层锚点在祖先触发项', () => {
    mountMenu({ defaultSelectedKey: 'users-roles' });
    expect(findItem('users')?.getAttribute('tabindex')).toBe('0');
    expect(findItem('dashboard')?.getAttribute('tabindex')).toBe('-1');
  });

  it('正常：ArrowDown 跳 disabled 并移动焦点', async () => {
    mountMenu({ defaultSelectedKey: 'dashboard' });
    await press(findItem('dashboard'), 'ArrowDown');
    // dashboard 之后是 users（可用）
    expect(document.activeElement).toBe(findItem('users'));
  });

  it('正常：ArrowUp 从首项环绕到末可用项', async () => {
    mountMenu({ defaultSelectedKey: 'dashboard' });
    await press(findItem('dashboard'), 'ArrowUp');
    expect(document.activeElement).toBe(findItem('docs'));
  });

  it('正常：ArrowUp 逐项上移（跳过分隔线与分组标题）', async () => {
    mountMenu({ defaultSelectedKey: 'docs' });
    await press(findItem('docs'), 'ArrowUp');
    expect(document.activeElement).toBe(findItem('remove'));
  });

  it('边界：唯一可用项时移动为 no-op', async () => {
    mountMenu({
      items: [
        { key: 'only', label: '唯一' },
        { key: 'off', label: '禁用', disabled: true },
      ],
    });
    await press(findItem('only'), 'ArrowDown');
    expect(document.activeElement).toBe(findItem('only'));
  });

  it('正常：End / Home 跳到末/首可用项', async () => {
    mountMenu({ defaultSelectedKey: 'dashboard' });
    await press(findItem('dashboard'), 'End');
    expect(document.activeElement).toBe(findItem('docs'));
    await press(findItem('docs'), 'Home');
    expect(document.activeElement).toBe(findItem('dashboard'));
  });

  it('正常：horizontal 根层 ←→ 只移动不展开', async () => {
    const wrapper = mountMenu({ mode: 'horizontal' });
    await press(findItem('dashboard'), 'ArrowRight');
    expect(document.activeElement).toBe(findItem('users'));
    expect(wrapper.emitted('update:openKeys')).toBeUndefined();
    expect(getPopup()).toBeNull();
  });

  it('边界：horizontal 根层 ↑ 为 no-op', async () => {
    mountMenu({ mode: 'horizontal', defaultSelectedKey: 'dashboard' });
    await press(findItem('dashboard'), 'ArrowUp');
    expect(document.activeElement).toBe(findItem('dashboard'));
  });

  it('正常：horizontal 根层 ↓ 打开弹层并聚焦首可用子项', async () => {
    mountMenu({ mode: 'horizontal' });
    await press(findItem('users'), 'ArrowDown');
    expect(getPopup()).not.toBeNull();
    expect(document.activeElement).toBe(findItem('users-list'));
  });

  it('正常：horizontal 弹层内按 vertical 弹层轴（↓ 移动仍在弹层内）', async () => {
    mountMenu({ mode: 'horizontal' });
    await press(findItem('users'), 'Enter');
    expect(document.activeElement).toBe(findItem('users-list'));
    await press(findItem('users-list'), 'ArrowDown');
    expect(document.activeElement).toBe(findItem('users-roles'));
    // users-ban 是 disabled，再按 ↓ 环绕回 users-list
    await press(findItem('users-roles'), 'ArrowDown');
    expect(document.activeElement).toBe(findItem('users-list'));
  });
});

describe('Menu 弹层（Teleport）', () => {
  it('正常：vertical 根层 → 打开弹层、焦点入首可用子项、aria-expanded 同步翻转', async () => {
    mountMenu();
    const evt = await press(findItem('users'), 'ArrowRight');
    expect(evt.defaultPrevented).toBe(true);
    expect(getPopup()).not.toBeNull();
    expect(document.activeElement).toBe(findItem('users-list'));
    expect(findItem('users')?.getAttribute('aria-expanded')).toBe('true');
  });

  it('正常：Enter 同样打开弹层并聚焦首可用子项', async () => {
    mountMenu();
    await press(findItem('users'), 'Enter');
    expect(document.activeElement).toBe(findItem('users-list'));
  });

  it('正常：弹层渲染在 body 下，aria-labelledby 指向触发项 id', async () => {
    mountMenu();
    await click(findItem('users'));
    const popup = getPopup();
    const triggerId = findItem('users')?.id;
    expect(triggerId).toBeTruthy();
    expect(popup?.getAttribute('aria-labelledby')).toBe(triggerId);
    expect(popup?.getAttribute('role')).toBe('menu');
    expect(popup?.getAttribute('aria-orientation')).toBe('vertical');
  });

  it('正常：vertical 弹层带 --right 方向类，horizontal 弹层带 --down', async () => {
    mountMenu();
    await click(findItem('users'));
    expect(getPopup()?.classList.contains('aura-menu-popup--right')).toBe(true);
    wrappers.forEach((w) => w.unmount());
    const w2 = mountMenu({ mode: 'horizontal' });
    await click(findItem('users'));
    expect(
      document.body.querySelector('.aura-menu-popup--down'),
    ).not.toBeNull();
    w2.unmount();
  });

  it('正常：Esc 关闭当前层并回焦触发项', async () => {
    mountMenu();
    await press(findItem('users'), 'Enter');
    expect(document.activeElement).toBe(findItem('users-list'));
    await press(findItem('users-list'), 'Escape');
    expect(getPopup()).toBeNull();
    expect(document.activeElement).toBe(findItem('users'));
    expect(findItem('users')?.getAttribute('aria-expanded')).toBe('false');
  });

  it('正常：弹层内 ← 关闭本层并回焦触发项', async () => {
    mountMenu();
    await press(findItem('users'), 'Enter');
    await press(findItem('users-list'), 'ArrowLeft');
    expect(getPopup()).toBeNull();
    expect(document.activeElement).toBe(findItem('users'));
  });

  it('正常：hover 120ms 后打开且不移动焦点', async () => {
    vi.useFakeTimers();
    mountMenu({ defaultSelectedKey: 'dashboard' });
    findItem('dashboard')?.focus();
    pointer(findItem('users'), 'pointerenter');
    expect(getPopup()).toBeNull();
    vi.advanceTimersByTime(120);
    await nextTick();
    expect(getPopup()).not.toBeNull();
    expect(document.activeElement).toBe(findItem('dashboard'));
  });

  it('正常：hover 离开 180ms 后关闭', async () => {
    vi.useFakeTimers();
    mountMenu();
    pointer(findItem('users'), 'pointerenter');
    vi.advanceTimersByTime(120);
    await nextTick();
    expect(getPopup()).not.toBeNull();
    pointer(findItem('users'), 'pointerleave');
    vi.advanceTimersByTime(180);
    await nextTick();
    expect(getPopup()).toBeNull();
  });

  it('正常：移入弹层内取消关闭计时（4px 间隙不误关）', async () => {
    vi.useFakeTimers();
    mountMenu();
    pointer(findItem('users'), 'pointerenter');
    vi.advanceTimersByTime(120);
    await nextTick();
    const popup = getPopup();
    pointer(findItem('users'), 'pointerleave');
    pointer(popup, 'pointerenter');
    vi.advanceTimersByTime(200);
    await nextTick();
    expect(getPopup()).not.toBeNull();
  });

  it('边界：同层单实例——开 B 自动关 A，openKeys 归一化为链', async () => {
    const wrapper = mountMenu();
    await click(findItem('users'));
    await click(findItem('reports'));
    expect(wrapper.emitted('update:openKeys')?.at(-1)).toEqual([['reports']]);
    expect(getPopups().length).toBe(1);
    expect(findItem('users')?.getAttribute('aria-expanded')).toBe('false');
  });

  it('正常：外部 pointerdown 关闭全部弹层且不抢焦点', async () => {
    mountMenu({ defaultSelectedKey: 'dashboard' });
    await click(findItem('users'));
    expect(getPopup()).not.toBeNull();
    findItem('dashboard')?.focus();
    document.body.dispatchEvent(new Event('pointerdown', { bubbles: true }));
    await nextTick();
    expect(getPopup()).toBeNull();
    expect(document.activeElement).toBe(findItem('dashboard'));
  });

  it('边界：pointerdown 在菜单内部不误关', async () => {
    mountMenu();
    await click(findItem('users'));
    findItem('users')?.dispatchEvent(
      new Event('pointerdown', { bubbles: true }),
    );
    await nextTick();
    expect(getPopup()).not.toBeNull();
  });

  it('正常：弹层内 Tab 阻止默认、关闭全部弹层并回焦最顶层触发项', async () => {
    mountMenu();
    await press(findItem('users'), 'Enter');
    const evt = await press(findItem('users-list'), 'Tab');
    expect(evt.defaultPrevented).toBe(true);
    expect(getPopup()).toBeNull();
    expect(document.activeElement).toBe(findItem('users'));
  });

  it('边界：根层 Tab 不拦截（放行默认）', async () => {
    mountMenu();
    const evt = await press(findItem('dashboard'), 'Tab');
    expect(evt.defaultPrevented).toBe(false);
  });

  it('边界：键盘激活叶子后关闭弹层链并把焦点交回顶层触发项', async () => {
    mountMenu();
    await press(findItem('users'), 'Enter');
    await press(findItem('users-list'), 'Enter');
    expect(getPopup()).toBeNull();
    expect(document.activeElement).toBe(findItem('users'));
  });

  it('异常：受控 openKeys 父层不回填，弹层不打开', async () => {
    const wrapper = mountMenu({ openKeys: [] });
    await click(findItem('users'));
    expect(wrapper.emitted('update:openKeys')?.[0]).toEqual([['users']]);
    expect(getPopup()).toBeNull();
  });

  it('异常：受控 openKeys 传入兄弟键时两个弹层都渲染且不崩', async () => {
    const wrapper = mountMenu({ openKeys: ['users', 'reports'] });
    expect(getPopups().length).toBe(2);
    // 内部动作（关闭 users）后按 closeKeysUnder 计算新值并 emit；
    // 受控父层不回填则渲染原样保持，不崩。
    await click(findItem('users'));
    expect(wrapper.emitted('update:openKeys')?.at(-1)).toEqual([['reports']]);
    expect(getPopups().length).toBe(2);
  });
});

describe('Menu inline 展开', () => {
  function mountInline(props: Record<string, unknown> = {}) {
    return mountMenu({ mode: 'inline', ...props });
  }

  it('正常：→ 展开并聚焦首可用子项，子层为 role=group 且 aria-labelledby 指向触发项', async () => {
    mountInline();
    await press(findItem('users'), 'ArrowRight');
    const group = document.body.querySelector('ul[role="group"]');
    expect(group).not.toBeNull();
    expect(group?.getAttribute('aria-labelledby')).toBe(findItem('users')?.id);
    expect(document.activeElement).toBe(findItem('users-list'));
    expect(findItem('users')?.getAttribute('aria-expanded')).toBe('true');
  });

  it('正常：Enter 只切换展开，焦点留在触发项', async () => {
    mountInline();
    await press(findItem('users'), 'Enter');
    expect(findItem('users')?.getAttribute('aria-expanded')).toBe('true');
    expect(document.activeElement).toBe(findItem('users'));
    await press(findItem('users'), 'Enter');
    expect(findItem('users')?.getAttribute('aria-expanded')).toBe('false');
    expect(document.activeElement).toBe(findItem('users'));
  });

  it('正常：← 收起并回焦触发项', async () => {
    mountInline();
    await press(findItem('users'), 'ArrowRight');
    await press(findItem('users-list'), 'ArrowLeft');
    expect(findItem('users')?.getAttribute('aria-expanded')).toBe('false');
    expect(document.activeElement).toBe(findItem('users'));
  });

  it('边界：inline 同级可多开且 openKeys 不归一化', async () => {
    const wrapper = mountInline();
    await click(findItem('users'));
    await click(findItem('reports'));
    expect(wrapper.emitted('update:openKeys')?.at(-1)).toEqual([
      ['users', 'reports'],
    ]);
  });

  it('边界：inline 收起父项保留子孙 key，重开时恢复展开', async () => {
    const wrapper = mountInline({ defaultOpenKeys: ['users'] });
    await click(findItem('users-list')); // 展开态子项点击会选中并保持 inline 展开
    await click(findItem('users')); // 收起 users
    expect(wrapper.emitted('update:openKeys')?.at(-1)).toEqual([[]]);
    await click(findItem('users')); // 重新展开
    expect(wrapper.emitted('update:openKeys')?.at(-1)).toEqual([['users']]);
  });

  it('正常：inline 非折叠时 hover 不展开（由点击/键盘控制）', async () => {
    vi.useFakeTimers();
    mountInline();
    pointer(findItem('users'), 'pointerenter');
    vi.advanceTimersByTime(300);
    await nextTick();
    expect(findItem('users')?.getAttribute('aria-expanded')).toBe('false');
  });

  it('正常：aria-expanded 随状态同步翻转（不依赖过渡结束）', async () => {
    mountInline();
    const trigger = findItem('users');
    expect(trigger?.getAttribute('aria-expanded')).toBe('false');
    await click(trigger);
    expect(findItem('users')?.getAttribute('aria-expanded')).toBe('true');
  });
});

describe('Menu 折叠态', () => {
  it('正常：collapsible 渲染开关：aria-expanded=!collapsed、动态 label、aria-controls 指向根', () => {
    const wrapper = mountMenu({ mode: 'inline', collapsible: true });
    const trigger = wrapper.find('.aura-menu-collapse-trigger');
    expect(trigger.exists()).toBe(true);
    expect(trigger.attributes('aria-expanded')).toBe('true');
    expect(trigger.attributes('aria-label')).toBe('收起导航菜单');
    const rootUl = wrapper.find('ul[role="menu"]');
    expect(trigger.attributes('aria-controls')).toBe(rootUl.attributes('id'));
  });

  it('边界：未传 collapsible 不渲染开关', () => {
    const wrapper = mountMenu({ mode: 'inline' });
    expect(wrapper.find('.aura-menu-collapse-trigger').exists()).toBe(false);
  });

  it('正常：点击开关 emit update:collapsed，类名与 aria 同步切换', async () => {
    const wrapper = mountMenu({ mode: 'inline', collapsible: true });
    await wrapper.find('.aura-menu-collapse-trigger').trigger('click');
    expect(wrapper.emitted('update:collapsed')?.[0]).toEqual([true]);
    expect(wrapper.classes()).toContain('aura-menu--collapsed');
    const trigger = wrapper.find('.aura-menu-collapse-trigger');
    expect(trigger.attributes('aria-expanded')).toBe('false');
    expect(trigger.attributes('aria-label')).toBe('展开导航菜单');
  });

  it('正常：折叠态项为 icon-only，文案 visually-hidden', () => {
    mountMenu({
      mode: 'inline',
      collapsible: true,
      defaultCollapsed: true,
    });
    expect(
      findItem('dashboard')?.classList.contains('aura-menu-item--icon-only'),
    ).toBe(true);
    const text = findItem('dashboard')?.querySelector('.aura-menu-item-text');
    expect(text?.classList.contains('aura-visually-hidden')).toBe(true);
    expect(
      findItem('users')?.querySelector('.aura-menu-item-arrow'),
    ).not.toBeNull();
  });

  it('正常：折叠态宽度 56px 且开关 icon 镜像（根 inline style）', () => {
    const wrapper = mountMenu({
      mode: 'inline',
      collapsible: true,
      defaultCollapsed: true,
    });
    expect((wrapper.element as HTMLElement).style.width).toBe('56px');
  });

  it('正常：折叠态子菜单仍走弹层', async () => {
    mountMenu({ mode: 'inline', collapsible: true, defaultCollapsed: true });
    await click(findItem('users'));
    expect(getPopup()).not.toBeNull();
    expect(document.body.querySelector('ul[role="group"]')).toBeNull();
  });

  it('边界：折叠切换关闭全部弹层但保留 openKeys（只 emit update:collapsed）', async () => {
    const wrapper = mountMenu({
      mode: 'inline',
      collapsible: true,
      defaultOpenKeys: ['users'],
    });
    await nextTick();
    expect(findItem('users')?.getAttribute('aria-expanded')).toBe('true');
    await wrapper.find('.aura-menu-collapse-trigger').trigger('click');
    expect(wrapper.emitted('update:collapsed')?.[0]).toEqual([true]);
    expect(wrapper.emitted('update:openKeys')).toBeUndefined();
    expect(findItem('users')?.getAttribute('aria-expanded')).toBe('false');
  });

  it('正常：折叠态工具提示 aria-hidden 且不挂 aria-describedby', () => {
    mountMenu({ mode: 'inline', collapsible: true, defaultCollapsed: true });
    const tip = document.body.querySelector('.aura-menu-tooltip');
    expect(tip?.getAttribute('aria-hidden')).toBe('true');
    expect(findItem('dashboard')?.getAttribute('aria-describedby')).toBeNull();
  });

  it('边界：horizontal 模式折叠不生效（collapsed 被忽略）', () => {
    const wrapper = mountMenu({ mode: 'horizontal', defaultCollapsed: true });
    expect(wrapper.classes()).not.toContain('aura-menu--collapsed');
  });
});

describe('Menu 异常 / 边界', () => {
  it('异常：openKeys 含未知 key 告警且不崩', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    mountMenu({ defaultOpenKeys: ['ghost'] });
    expect(warn).toHaveBeenCalledWith(expect.stringContaining('openKeys'));
    warn.mockRestore();
  });

  it('异常：selectedKey 未知告警并按未选渲染', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    mountMenu({ defaultSelectedKey: 'ghost' });
    expect(warn).toHaveBeenCalledWith(expect.stringContaining('selectedKey'));
    expect(document.querySelector('[aria-current="page"]')).toBeNull();
    warn.mockRestore();
  });

  it('边界：选中项被禁用时聚焦锚点回落到首个可用项', () => {
    mountMenu({ defaultSelectedKey: 'settings' });
    expect(
      findItem('settings')?.classList.contains('aura-menu-item--selected'),
    ).toBe(true);
    expect(findItem('settings')?.getAttribute('tabindex')).toBe('-1');
    expect(findItem('dashboard')?.getAttribute('tabindex')).toBe('0');
  });

  it('边界：disabled 的 submenu 触发项不打开弹层', async () => {
    const wrapper = mountMenu({
      items: [
        {
          key: 'off',
          label: '禁用子菜单',
          disabled: true,
          children: [{ key: 'off-1', label: '子项' }],
        },
      ],
    });
    await click(findItem('off'));
    expect(getPopup()).toBeNull();
    expect(wrapper.emitted('update:openKeys')).toBeUndefined();
  });

  it('边界：unmount 清理定时器与 document 监听（不抛错）', async () => {
    vi.useFakeTimers();
    const wrapper = mountMenu();
    pointer(findItem('users'), 'pointerenter');
    wrapper.unmount();
    wrappers.pop();
    vi.advanceTimersByTime(500);
    await nextTick();
    // 卸载后再派发 pointerdown 不应报错
    document.body.dispatchEvent(new Event('pointerdown', { bubbles: true }));
    expect(getPopup()).toBeNull();
  });

  it('异常：Teleport 卸载后 body 无残留弹层', async () => {
    const wrapper = mountMenu();
    await click(findItem('users'));
    expect(getPopup()).not.toBeNull();
    wrapper.unmount();
    wrappers.pop();
    expect(getPopup()).toBeNull();
  });

  it('边界：宽度 prop 支持 number 与 string', () => {
    const wrapper = mountMenu({ width: 240 });
    expect((wrapper.element as HTMLElement).style.width).toBe('240px');
    const w2 = mountMenu({ width: '18rem' });
    expect((w2.element as HTMLElement).style.width).toBe('18rem');
  });

  it('正常：borderless 类可输出', () => {
    const wrapper = mountMenu({ borderless: true });
    expect(wrapper.classes()).toContain('aura-menu--borderless');
  });

  it('边界：openChange 与 update:openKeys 同点发出且值一致', async () => {
    const wrapper = mountMenu();
    await click(findItem('users'));
    expect(wrapper.emitted('openChange')?.[0]).toEqual([['users']]);
    expect(wrapper.emitted('update:openKeys')?.[0]).toEqual([['users']]);
  });
});
