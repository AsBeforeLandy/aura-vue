import { describe, expect, it, vi } from 'vitest';
import { mount } from '@vue/test-utils';
import { h } from 'vue';
import { Avatar, AvatarGroup } from '../src/avatar';

describe('Avatar - 正常场景', () => {
  it('#1 图片模式：alt 透传到 img', () => {
    const wrapper = mount(Avatar, { props: { src: '/a.png', alt: '张三' } });

    const img = wrapper.find('img');
    expect(img.exists()).toBe(true);
    expect(img.attributes('alt')).toBe('张三');
    expect(img.attributes('src')).toBe('/a.png');
  });

  it('#1 未传 alt 且 children 为纯文本 → alt 取该文本', () => {
    const wrapper = mount(Avatar, {
      props: { src: '/a.png' },
      slots: { default: '张三' },
    });

    expect(wrapper.find('img').attributes('alt')).toBe('张三');
  });

  it('#2 文字模式：无 img、initials 文本可读、根无 aria-label', () => {
    const wrapper = mount(Avatar, { slots: { default: '张' } });

    expect(wrapper.find('img').exists()).toBe(false);
    expect(wrapper.text()).toContain('张');
    expect(wrapper.attributes('aria-label')).toBeUndefined();
  });

  it('#2 icon 插槽节点 aria-hidden', () => {
    const wrapper = mount(Avatar, {
      slots: {
        icon: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="6" /></svg>',
      },
    });

    const iconWrap = wrapper.find('.aura-avatar-icon');
    expect(iconWrap.exists()).toBe(true);
    expect(iconWrap.attributes('aria-hidden')).toBe('true');
  });

  it('#3 onError 回退：img 节点消失、回退内容渲染', async () => {
    const wrapper = mount(Avatar, {
      props: { src: '/broken.png', alt: '李四' },
      slots: { default: '李' },
    });

    await wrapper.find('img').trigger('error');

    expect(wrapper.find('img').exists()).toBe(false);
    expect(wrapper.text()).toContain('李');
  });

  it('#3 换 src 后重试：img 重新渲染', async () => {
    const wrapper = mount(Avatar, {
      props: { src: '/broken.png', alt: '李四' },
    });

    await wrapper.find('img').trigger('error');
    expect(wrapper.find('img').exists()).toBe(false);

    await wrapper.setProps({ src: '/ok.png' });
    expect(wrapper.find('img').exists()).toBe(true);
  });

  it('#4 空 src 不渲染 img，直接回退', () => {
    const wrapper = mount(Avatar, {
      props: { src: '', alt: '王五' },
      slots: { default: '王' },
    });

    expect(wrapper.find('img').exists()).toBe(false);
    expect(wrapper.text()).toContain('王');
  });

  it('size 档位类：sm / md / lg', () => {
    const sm = mount(Avatar, { props: { size: 'sm' } });
    expect(sm.classes()).toContain('aura-avatar--sm');
    const md = mount(Avatar);
    expect(md.classes()).toContain('aura-avatar--md');
    const lg = mount(Avatar, { props: { size: 'lg' } });
    expect(lg.classes()).toContain('aura-avatar--lg');
  });

  it('数字 size：inline CSS 变量 --avatar-size，无档位类', () => {
    const wrapper = mount(Avatar, { props: { size: 48 } });

    expect(wrapper.classes()).not.toContain('aura-avatar--md');
    expect(wrapper.attributes('style')).toContain('--avatar-size: 48px');
  });

  it('shape：circle 默认 / square 修饰符', () => {
    const circle = mount(Avatar);
    expect(circle.classes()).toContain('aura-avatar--circle');
    const square = mount(Avatar, { props: { shape: 'square' } });
    expect(square.classes()).toContain('aura-avatar--square');
  });

  it('variant primary 输出修饰符类', () => {
    const wrapper = mount(Avatar, { props: { variant: 'primary' } });

    expect(wrapper.classes()).toContain('aura-avatar--primary');
  });

  it('展示型不可聚焦：无 tabindex', () => {
    const wrapper = mount(Avatar, { slots: { default: '张' } });

    expect(wrapper.attributes('tabindex')).toBeUndefined();
  });
});

describe('Avatar - 边界场景', () => {
  it('#11 图片失败且 alt 与 children 均缺 → 根 aria-label「头像」', async () => {
    const wrapper = mount(Avatar, { props: { src: '/x.png' } });

    await wrapper.find('img').trigger('error');

    expect(wrapper.attributes('aria-label')).toBe('头像');
  });

  it('#12 回退渲染文本 initials 时不叠加根 aria-label（不重复播报）', () => {
    const wrapper = mount(Avatar, {
      props: { src: '', alt: '赵六' },
      slots: { default: '赵' },
    });

    expect(wrapper.text()).toContain('赵');
    expect(wrapper.attributes('aria-label')).toBeUndefined();
  });

  it('回退无内容时根 aria-label = alt', () => {
    const wrapper = mount(Avatar, { props: { src: '', alt: '钱七' } });

    expect(wrapper.attributes('aria-label')).toBe('钱七');
  });
});

describe('AvatarGroup - 正常场景', () => {
  const mountGroup = (count: number, props: Record<string, unknown> = {}) =>
    mount(AvatarGroup, {
      props,
      slots: {
        default: () =>
          Array.from({ length: count }, (_, i) =>
            h(Avatar, { alt: `用户${i + 1}` }, () => `用${i + 1}`),
          ),
      },
    });

  it('#5 组 role=group，默认 aria-label「共 N 位」', () => {
    const wrapper = mountGroup(3);

    expect(wrapper.attributes('role')).toBe('group');
    expect(wrapper.attributes('aria-label')).toBe('共 3 位');
  });

  it('#5 aria-label prop 覆盖组文案', () => {
    const wrapper = mountGroup(2, { ariaLabel: '项目成员' });

    expect(wrapper.attributes('aria-label')).toBe('项目成员');
  });

  it('#6 maxCount 溢出：尾项 aria-label「另有 N 位」+ 文本「+N」', () => {
    const wrapper = mountGroup(5, { maxCount: 3 });

    const rest = wrapper.find('.aura-avatar-group-rest');
    expect(rest.exists()).toBe(true);
    expect(rest.text()).toBe('+2');
    expect(rest.attributes('aria-label')).toBe('另有 2 位');
    // 只渲染前 3 个头像
    expect(wrapper.findAll('.aura-avatar').length).toBe(3);
  });

  it('组 size/shape 透传到子 Avatar（未传不覆盖子项自身设置）', () => {
    const wrapper = mountGroup(2, { size: 'sm', shape: 'square' });

    wrapper.findAll('.aura-avatar').forEach((a) => {
      expect(a.classes()).toContain('aura-avatar--sm');
      expect(a.classes()).toContain('aura-avatar--square');
    });
  });
});

describe('AvatarGroup - 边界场景', () => {
  const mountGroup = (count: number, props: Record<string, unknown> = {}) =>
    mount(AvatarGroup, {
      props,
      slots: {
        default: () =>
          Array.from({ length: count }, (_, i) =>
            h(Avatar, { alt: `用户${i + 1}` }),
          ),
      },
    });

  it('#8 maxCount >= 子项数 → 无「+N」节点', () => {
    const wrapper = mountGroup(3, { maxCount: 5 });

    expect(wrapper.find('.aura-avatar-group-rest').exists()).toBe(false);
    expect(wrapper.findAll('.aura-avatar').length).toBe(3);
  });

  it('#9 maxCount <= 0 → dev warn 并忽略限制（全渲染无 +N）', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});

    try {
      const wrapper = mountGroup(3, { maxCount: 0 });
      expect(wrapper.findAll('.aura-avatar').length).toBe(3);
      expect(wrapper.find('.aura-avatar-group-rest').exists()).toBe(false);
      expect(warn).toHaveBeenCalled();
    } finally {
      warn.mockRestore();
    }
  });

  it('#10 单子项组：仍为 role=group，文案「共 1 位」', () => {
    const wrapper = mountGroup(1);

    expect(wrapper.attributes('role')).toBe('group');
    expect(wrapper.attributes('aria-label')).toBe('共 1 位');
  });

  it('空组不渲染 role=group 节点', () => {
    const wrapper = mount(AvatarGroup, { slots: { default: () => [] } });

    expect(wrapper.find('[role="group"]').exists()).toBe(false);
  });

  it('展示型组：子 Avatar 不在 Tab 序', () => {
    const wrapper = mountGroup(2);

    wrapper.findAll('.aura-avatar').forEach((a) => {
      expect(a.attributes('tabindex')).toBeUndefined();
    });
  });
});
