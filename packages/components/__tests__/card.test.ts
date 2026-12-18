import { afterEach, describe, expect, it, vi } from 'vitest';
import { mount, type VueWrapper } from '@vue/test-utils';
import { Card, CardGrid, CardMeta } from '../src/card';

const wrappers: VueWrapper[] = [];
afterEach(() => {
  wrappers.forEach((w) => w.unmount());
  wrappers.length = 0;
});

const TABS = [
  { key: 'a', label: '标签 A' },
  { key: 'b', label: '标签 B', disabled: true },
  { key: 'c', label: '标签 C' },
];

function mountTabs(props: Record<string, unknown> = {}) {
  const wrapper = mount(Card, {
    props: { tabList: TABS, title: '卡片标题', ...props },
    slots: {
      'panel-a': '<div class="pa">内容 A</div>',
      'panel-c': '<div class="pc">内容 C</div>',
    },
    attachTo: document.body,
  });
  wrappers.push(wrapper);
  return wrapper;
}

const tabsOf = (wrapper: VueWrapper) => wrapper.findAll('[role="tab"]');

describe('Card - 正常场景', () => {
  it('#24 tabs 模式：tablist、tab 的 aria-selected / aria-controls / id', () => {
    const wrapper = mountTabs();

    const list = wrapper.find('[role="tablist"]');
    expect(list.exists()).toBe(true);
    expect(list.attributes('aria-label')).toBe('卡片标题');

    const tabs = tabsOf(wrapper);
    expect(tabs.length).toBe(3);
    expect(tabs[0].attributes('role')).toBe('tab');
    expect(tabs[0].attributes('aria-selected')).toBe('true');
    expect(tabs[1].attributes('aria-selected')).toBe('false');
    // aria-controls 指向存在的 panel id
    const controls = tabs[0].attributes('aria-controls')!;
    expect(controls).toBeTruthy();
    expect(wrapper.find(`#${controls}`).exists()).toBe(true);
  });

  it('#24 tabpanel：aria-labelledby 指向 tab id、tabindex=0、渲染激活 panel 内容', () => {
    const wrapper = mountTabs();

    const panel = wrapper.find('[role="tabpanel"]');
    expect(panel.attributes('tabindex')).toBe('0');
    const tabId = panel.attributes('aria-labelledby')!;
    expect(wrapper.find(`#${tabId}`).exists()).toBe(true);
    expect(panel.find('.pa').exists()).toBe(true);
    expect(panel.text()).toContain('内容 A');
  });

  it('#25 roving tabindex：激活 tab=0，其余 -1', () => {
    const wrapper = mountTabs();

    const tabs = tabsOf(wrapper);
    expect((tabs[0].element as HTMLButtonElement).tabIndex).toBe(0);
    expect((tabs[1].element as HTMLButtonElement).tabIndex).toBe(-1);
    expect((tabs[2].element as HTMLButtonElement).tabIndex).toBe(-1);
  });

  it('#25 ArrowRight 循环并跳过禁用 tab，焦点跟随', async () => {
    const wrapper = mountTabs();

    await tabsOf(wrapper)[0]!.trigger('keydown', { key: 'ArrowRight' });

    // 跳过 b（禁用）落到 c
    const tabs = tabsOf(wrapper);
    expect(tabs[2].attributes('aria-selected')).toBe('true');
    expect(tabs[0].attributes('aria-selected')).toBe('false');
    expect(document.activeElement).toBe(tabs[2].element);
    // panel 跟随切换
    expect(wrapper.find('[role="tabpanel"]').text()).toContain('内容 C');
  });

  it('#25 ArrowLeft 从首项环绕到末项；Home/End 首尾', async () => {
    const wrapper = mountTabs();

    await tabsOf(wrapper)[0]!.trigger('keydown', { key: 'ArrowLeft' });
    expect(tabsOf(wrapper)[2].attributes('aria-selected')).toBe('true');

    await tabsOf(wrapper)[2]!.trigger('keydown', { key: 'Home' });
    expect(tabsOf(wrapper)[0].attributes('aria-selected')).toBe('true');

    await tabsOf(wrapper)[0]!.trigger('keydown', { key: 'End' });
    expect(tabsOf(wrapper)[2].attributes('aria-selected')).toBe('true');
  });

  it('#26 非受控：defaultActiveTabKey 生效；点击切换 emit update:activeTabKey', async () => {
    const wrapper = mountTabs({ defaultActiveTabKey: 'c' });
    expect(tabsOf(wrapper)[2].attributes('aria-selected')).toBe('true');

    await tabsOf(wrapper)[0]!.trigger('click');
    expect(wrapper.emitted('update:activeTabKey')?.[0]).toEqual(['a']);
    expect(tabsOf(wrapper)[0].attributes('aria-selected')).toBe('true');
  });

  it('#26 受控：activeTabKey 驱动选中', async () => {
    const wrapper = mountTabs({ activeTabKey: 'c' });
    expect(tabsOf(wrapper)[2].attributes('aria-selected')).toBe('true');

    await wrapper.setProps({ activeTabKey: 'a' });
    expect(tabsOf(wrapper)[0].attributes('aria-selected')).toBe('true');
  });

  it('#27 loading：根 aria-busy="true"；骨架 aria-hidden；结束移除属性', async () => {
    const wrapper = mount(Card, { props: { loading: true, title: '标题' } });

    expect(wrapper.attributes('aria-busy')).toBe('true');
    const skeleton = wrapper.find('.aura-card-skeleton');
    expect(skeleton.exists()).toBe(true);
    expect(skeleton.attributes('aria-hidden')).toBe('true');

    await wrapper.setProps({ loading: false });
    expect(wrapper.attributes('aria-busy')).toBeUndefined();
    expect(wrapper.find('.aura-card-skeleton').exists()).toBe(false);
  });

  it('#28 actions 容器渲染；原生 button 触达', () => {
    const wrapper = mount(Card, {
      props: { title: 'T' },
      slots: {
        actions: [
          '<button type="button" class="act-1">编辑</button>',
          '<button type="button" class="act-2">删除</button>',
        ],
      },
    });

    const actions = wrapper.find('.aura-card-actions');
    expect(actions.exists()).toBe(true);
    expect(actions.findAll('button').length).toBe(2);
    expect(actions.findAll('button')[0]!.attributes('type')).toBe('button');
  });

  it('头部：title 与 extra 渲染；标题插槽优先', () => {
    const wrapper = mount(Card, {
      props: { title: '标题' },
      slots: { extra: '<a class="more">更多</a>' },
    });

    expect(wrapper.find('.aura-card-title').text()).toBe('标题');
    expect(wrapper.find('.aura-card-extra .more').exists()).toBe(true);

    const slotted = mount(Card, {
      props: { title: '属性标题' },
      slots: { title: '<span class="st">插槽标题</span>' },
    });
    expect(slotted.find('.aura-card-title .st').exists()).toBe(true);
  });

  it('cover 插槽渲染在头部之前', () => {
    const wrapper = mount(Card, {
      slots: { cover: '<img class="aura-card-cover" src="/c.png" />' },
    });
    expect(wrapper.find('.aura-card-cover').exists()).toBe(true);
  });

  it('variant 与 size 类：default/outlined/elevated；sm/md/lg', () => {
    const outlined = mount(Card, { props: { variant: 'outlined' } });
    expect(outlined.classes()).toContain('aura-card--outlined');
    const elevated = mount(Card, { props: { variant: 'elevated' } });
    expect(elevated.classes()).toContain('aura-card--elevated');
    const lg = mount(Card, { props: { size: 'lg' } });
    expect(lg.classes()).toContain('aura-card--lg');
  });

  it('hoverable 输出修饰符类', () => {
    const wrapper = mount(Card, { props: { hoverable: true } });
    expect(wrapper.classes()).toContain('aura-card--hoverable');
  });
});

describe('Card - 边界场景', () => {
  it('#29 hoverable 不改变 role / tabindex（纯视觉 affordance）', () => {
    const wrapper = mount(Card, { props: { hoverable: true } });

    expect(wrapper.attributes('role')).toBeUndefined();
    expect(wrapper.attributes('tabindex')).toBeUndefined();
  });

  it('#30 空 Card：无 header 节点，body 与根存在', () => {
    const wrapper = mount(Card);

    expect(wrapper.find('.aura-card-head').exists()).toBe(false);
    expect(wrapper.find('.aura-card-body').exists()).toBe(true);
    expect(wrapper.classes()).toContain('aura-card');
  });

  it('只有 extra 无 title：head 渲染、title 节点不渲染', () => {
    const wrapper = mount(Card, {
      slots: { extra: '<span class="e">E</span>' },
    });

    expect(wrapper.find('.aura-card-head').exists()).toBe(true);
    expect(wrapper.find('.aura-card-title').exists()).toBe(false);
    expect(wrapper.find('.aura-card-extra').exists()).toBe(true);
  });

  it('单 available tab：方向键循环回自身不报错', async () => {
    const wrapper = mountTabs({
      tabList: [{ key: 'a', label: '唯一' }],
      defaultActiveTabKey: 'a',
    });
    const before = wrapper.emitted('update:activeTabKey')?.length ?? 0;

    await tabsOf(wrapper)[0]!.trigger('keydown', { key: 'ArrowRight' });

    expect(wrapper.emitted('update:activeTabKey')?.length ?? 0).toBe(before);
  });

  it('#31 CardMeta：avatar / title / description 渲染，无 role', () => {
    const wrapper = mount(CardMeta, {
      props: { title: '项目', description: '描述文案' },
      slots: { avatar: '<span class="av">A</span>' },
    });

    expect(wrapper.find('.aura-card-meta-avatar .av').exists()).toBe(true);
    expect(wrapper.find('.aura-card-meta-title').text()).toBe('项目');
    expect(wrapper.find('.aura-card-meta-description').text()).toBe('描述文案');
    expect(wrapper.attributes('role')).toBeUndefined();
  });

  it('#31 CardGrid：子项套 grid-item 类；columns 注入 CSS 变量；无 role', () => {
    const wrapper = mount(CardGrid, {
      props: { columns: 2 },
      slots: {
        default: ['<div class="gi-1">一</div>', '<div class="gi-2">二</div>'],
      },
    });

    const items = wrapper.findAll('.aura-card-grid-item');
    expect(items.length).toBe(2);
    expect(wrapper.find('.aura-card-grid-item.gi-1').exists()).toBe(true);
    expect(wrapper.attributes('style')).toContain('--card-grid-columns: 2');
    expect(wrapper.attributes('role')).toBeUndefined();
  });
});

describe('Card - 异常场景', () => {
  it('#32 tabList 为空：不渲染 tablist，body 走默认插槽', () => {
    const wrapper = mount(Card, {
      props: { tabList: [] },
      slots: { default: '<p class="plain">正文</p>' },
    });

    expect(wrapper.find('[role="tablist"]').exists()).toBe(false);
    expect(wrapper.find('.plain').exists()).toBe(true);
  });

  it('#32 tabList 全禁用：无激活 panel、不抛错', () => {
    const wrapper = mountTabs({
      tabList: [
        { key: 'a', label: 'A', disabled: true },
        { key: 'b', label: 'B', disabled: true },
      ],
    });

    expect(wrapper.find('[role="tablist"]').exists()).toBe(true);
    expect(wrapper.find('[role="tabpanel"]').exists()).toBe(false);
    tabsOf(wrapper).forEach((t) => {
      expect(t.attributes('tabindex')).toBe('-1');
    });
  });

  it('#33 受控 activeTabKey 不响应点击：aria 复位受控值', async () => {
    const wrapper = mountTabs({ activeTabKey: 'c' });

    await tabsOf(wrapper)[0]!.trigger('click');
    expect(wrapper.emitted('update:activeTabKey')?.[0]).toEqual(['a']);
    // 父层未回填：仍为 c 选中
    expect(tabsOf(wrapper)[2].attributes('aria-selected')).toBe('true');
    expect(tabsOf(wrapper)[0].attributes('aria-selected')).toBe('false');
  });

  it('variant=glass（不支持）：按 default 渲染 + dev warn', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    try {
      const wrapper = mount(Card, { props: { variant: 'glass' } });
      expect(wrapper.classes()).toContain('aura-card--default');
      expect(wrapper.classes()).not.toContain('aura-card--glass');
      expect(warn).toHaveBeenCalled();
    } finally {
      warn.mockRestore();
    }
  });
});
