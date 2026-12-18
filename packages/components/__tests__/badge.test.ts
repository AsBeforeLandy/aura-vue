import { afterEach, describe, expect, it, vi } from 'vitest';
import { mount } from '@vue/test-utils';
import { nextTick } from 'vue';
import { Badge, BadgeRibbon } from '../src/badge';

afterEach(() => {
  vi.useRealTimers();
});

describe('Badge - 正常场景', () => {
  it('#13 count=5：文本「5」，aria-label「5 条未读」', () => {
    const wrapper = mount(Badge, { props: { count: 5 } });

    const sup = wrapper.find('.aura-badge-sup');
    expect(sup.text()).toBe('5');
    expect(sup.attributes('aria-label')).toBe('5 条未读');
  });

  it('#13 aria-label prop 覆盖默认文案', () => {
    const wrapper = mount(Badge, {
      props: { count: 5, ariaLabel: '5 条评论' },
    });

    expect(wrapper.find('.aura-badge-sup').attributes('aria-label')).toBe(
      '5 条评论',
    );
  });

  it('#14 溢出：count=120 / overflowCount=99 → 显示「99+」，aria 用真实值', () => {
    const wrapper = mount(Badge, { props: { count: 120 } });

    const sup = wrapper.find('.aura-badge-sup');
    expect(sup.text()).toBe('99+');
    expect(sup.attributes('aria-label')).toBe('120 条未读');
  });

  it('#15 count=0 + showZero → 渲染「0」与 aria「0 条未读」', () => {
    const wrapper = mount(Badge, {
      props: { count: 0, showZero: true },
    });

    const sup = wrapper.find('.aura-badge-sup');
    expect(sup.exists()).toBe(true);
    expect(sup.text()).toBe('0');
    expect(sup.attributes('aria-label')).toBe('0 条未读');
  });

  it('#16 dot 模式：aria-label「有未读」，无文本', () => {
    const wrapper = mount(Badge, { props: { dot: true } });

    const sup = wrapper.find('.aura-badge-sup');
    expect(sup.classes()).toContain('aura-badge-sup--dot');
    expect(sup.text()).toBe('');
    expect(sup.attributes('aria-label')).toBe('有未读');
  });

  it('#16 status 模式：点 aria-hidden，文案可读', () => {
    const wrapper = mount(Badge, {
      props: { status: 'success', text: '运行中' },
    });

    const dot = wrapper.find('.aura-badge-status-dot');
    expect(dot.attributes('aria-hidden')).toBe('true');
    expect(wrapper.find('.aura-badge-status-text').text()).toBe('运行中');
    expect(wrapper.text()).toContain('运行中');
  });

  it('status 五色点：success/warning/error/processing/default 各自类名', () => {
    (['success', 'warning', 'error', 'processing', 'default'] as const).forEach(
      (status) => {
        const wrapper = mount(Badge, {
          props: { status, text: 'x' },
        });
        expect(wrapper.find(`.aura-badge-status-dot--${status}`).exists()).toBe(
          true,
        );
      },
    );
  });

  it('status 无 text：只渲染点', () => {
    const wrapper = mount(Badge, { props: { status: 'processing' } });

    expect(wrapper.find('.aura-badge-status-dot').exists()).toBe(true);
    expect(wrapper.find('.aura-badge-status-text').exists()).toBe(false);
  });

  it('variant 颜色类：default/success/warning/error/info', () => {
    const wrapper = mount(Badge, {
      props: { count: 3, variant: 'success' },
    });
    expect(wrapper.find('.aura-badge-sup').classes()).toContain(
      'aura-badge-sup--success',
    );

    const gray = mount(Badge, { props: { count: 3, variant: 'default' } });
    expect(gray.find('.aura-badge-sup').classes()).toContain(
      'aura-badge-sup--default',
    );
  });

  it('有 children：锚定形态；无 children：standalone 类', () => {
    const anchored = mount(Badge, {
      props: { count: 1 },
      slots: { default: '<span class="anchor">收件箱</span>' },
    });
    expect(anchored.find('.aura-badge--standalone').exists()).toBe(false);
    expect(anchored.find('.anchor').exists()).toBe(true);

    const standalone = mount(Badge, { props: { count: 1 } });
    expect(standalone.classes()).toContain('aura-badge--standalone');
  });

  it('offset 输出 inline transform 偏移', () => {
    const wrapper = mount(Badge, {
      props: { count: 1, offset: [6, -4] },
    });

    const style = wrapper.find('.aura-badge-sup').attributes('style');
    expect(style).toContain('translate(calc(50% + 6px), calc(-50% + -4px))');
  });

  it('size=small 输出 --small 类', () => {
    const wrapper = mount(Badge, {
      props: { count: 1, size: 'small' },
    });

    expect(wrapper.find('.aura-badge-sup').classes()).toContain(
      'aura-badge-sup--small',
    );
  });
});

describe('Badge - 边界场景', () => {
  it('#19 count=0 且 showZero 关闭 → 徽标节点不渲染', () => {
    const wrapper = mount(Badge, { props: { count: 0 } });

    expect(wrapper.find('.aura-badge-sup').exists()).toBe(false);
  });

  it('#20 standalone 与锚定形态的 sup role/aria 输出一致，仅定位类差异', () => {
    const anchored = mount(Badge, {
      props: { count: 7 },
      slots: { default: '消息' },
    });
    const standalone = mount(Badge, { props: { count: 7 } });

    expect(anchored.find('.aura-badge-sup').attributes('aria-label')).toBe(
      standalone.find('.aura-badge-sup').attributes('aria-label'),
    );
    expect(anchored.find('.aura-badge-sup').text()).toBe(
      standalone.find('.aura-badge-sup').text(),
    );
  });

  it('dot 与 count 同传：dot 形态优先（无文本）', () => {
    const wrapper = mount(Badge, { props: { dot: true, count: 5 } });

    const sup = wrapper.find('.aura-badge-sup');
    expect(sup.classes()).toContain('aura-badge-sup--dot');
    expect(sup.text()).toBe('');
  });

  it('count 未传：不渲染徽标', () => {
    const wrapper = mount(Badge, { props: {} });

    expect(wrapper.find('.aura-badge-sup').exists()).toBe(false);
  });

  it('数字变化 pop：加 --pop 类，150ms 后移除', async () => {
    vi.useFakeTimers();
    const wrapper = mount(Badge, { props: { count: 1 } });

    await wrapper.setProps({ count: 2 });
    await nextTick();

    expect(wrapper.find('.aura-badge-sup').classes()).toContain(
      'aura-badge-sup--pop',
    );

    vi.advanceTimersByTime(160);
    await nextTick();

    expect(wrapper.find('.aura-badge-sup').classes()).not.toContain(
      'aura-badge-sup--pop',
    );
  });

  it('首次挂载不触发 pop', () => {
    const wrapper = mount(Badge, { props: { count: 3 } });

    expect(wrapper.find('.aura-badge-sup').classes()).not.toContain(
      'aura-badge-sup--pop',
    );
  });
});

describe('Badge - 异常场景', () => {
  it('#22 字符串 count：原样显示，aria「超过 99 条未读」不出现 undefined', () => {
    const wrapper = mount(Badge, { props: { count: 'NEW' } });

    const sup = wrapper.find('.aura-badge-sup');
    expect(sup.text()).toBe('NEW');
    expect(sup.attributes('aria-label')).toBe('超过 99 条未读');
    expect(sup.attributes('aria-label')).not.toContain('undefined');
  });

  it('#23 状态重渲染不产生 live region / role=status（processing 脉冲纯视觉）', async () => {
    const wrapper = mount(Badge, {
      props: { status: 'processing', text: '同步中' },
    });

    await wrapper.setProps({ text: '同步中…' });

    expect(wrapper.find('[aria-live]').exists()).toBe(false);
    expect(wrapper.find('[role="status"]').exists()).toBe(false);
    expect(wrapper.find('.aura-badge-status-dot--processing').exists()).toBe(
      true,
    );
  });

  it('count 自定义插槽：文本为准，不套默认 aria 文案', () => {
    const wrapper = mount(Badge, {
      props: { count: 5 },
      slots: { count: '<span>HOT</span>' },
    });

    const sup = wrapper.find('.aura-badge-sup');
    expect(sup.text()).toContain('HOT');
    expect(sup.attributes('aria-label')).toBeUndefined();
  });

  it('count 自定义插槽 + ariaLabel 覆盖：仍输出覆盖值', () => {
    const wrapper = mount(Badge, {
      props: { count: 5, ariaLabel: '新消息' },
      slots: { count: 'HOT' },
    });

    expect(wrapper.find('.aura-badge-sup').attributes('aria-label')).toBe(
      '新消息',
    );
  });
});

describe('BadgeRibbon - 正常与边界', () => {
  it('#18 文本可读（不 aria-hidden）；children 在 ribbon 前（DOM 顺序）', () => {
    const wrapper = mount(BadgeRibbon, {
      props: { text: 'NEW' },
      slots: { default: '<div class="card-body">卡片内容</div>' },
    });

    const band = wrapper.find('.aura-badge-ribbon-band');
    expect(band.text()).toBe('NEW');
    expect(band.attributes('aria-hidden')).toBeUndefined();

    // DOM 顺序：children 节点在飘带之前
    const html = wrapper.html();
    expect(html.indexOf('card-body')).toBeLessThan(html.indexOf('NEW'));
  });

  it('#21 placement start/end 切换：DOM 顺序不变', () => {
    const mk = (placement: 'start' | 'end') =>
      mount(BadgeRibbon, {
        props: { text: '推荐', placement },
        slots: { default: '<div class="card-body">内容</div>' },
      });

    const start = mk('start');
    const end = mk('end');

    [start, end].forEach((w) => {
      const html = w.html();
      expect(html.indexOf('card-body')).toBeLessThan(html.indexOf('推荐'));
    });
    expect(start.find('.aura-badge-ribbon-band--start').exists()).toBe(true);
    expect(end.find('.aura-badge-ribbon-band--start').exists()).toBe(false);
  });

  it('variant 色类：warning 等；color 覆盖走 inline background', () => {
    const warn = mount(BadgeRibbon, {
      props: { text: 'x', variant: 'warning' },
    });
    expect(warn.find('.aura-badge-ribbon-band').classes()).toContain(
      'aura-badge-ribbon-band--warning',
    );

    const custom = mount(BadgeRibbon, {
      props: { text: 'x', color: '#123456' },
    });
    expect(
      custom.find('.aura-badge-ribbon-band').attributes('style'),
    ).toContain('background');
  });
});
