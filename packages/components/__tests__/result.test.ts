import { describe, expect, it } from 'vitest';
import { mount } from '@vue/test-utils';
import { Result } from '../src/result';

describe('Result - 正常场景', () => {
  it('#34 title 默认渲染真实 <h2>（无多余 role）', () => {
    const wrapper = mount(Result, {
      props: { status: 'success', title: '操作成功' },
    });

    const h = wrapper.find('.aura-result-title');
    expect(h.element.tagName).toBe('H2');
    expect(h.text()).toBe('操作成功');
    expect(wrapper.attributes('role')).toBeUndefined();
  });

  it('四型各自 glyph：success 对勾 / error × / warning ! / info i', () => {
    const success = mount(Result, { props: { status: 'success' } });
    expect(success.find('.aura-result-glyph path').attributes('d')).toContain(
      'M5.5 12.5 L10 17 L18.5 8',
    );

    const error = mount(Result, { props: { status: 'error' } });
    expect(error.find('.aura-result-glyph path').attributes('d')).toContain(
      'M7 7 L17 17',
    );

    const warning = mount(Result, { props: { status: 'warning' } });
    expect(warning.find('.aura-result-glyph path').attributes('d')).toBe(
      'M12 6.5 V13',
    );

    const info = mount(Result, { props: { status: 'info' } });
    expect(info.find('.aura-result-glyph path').attributes('d')).toBe(
      'M12 10.5 V17',
    );
  });

  it('status 输出对应修饰符类', () => {
    (['success', 'error', 'warning', 'info'] as const).forEach((status) => {
      const wrapper = mount(Result, { props: { status } });
      expect(wrapper.classes()).toContain(`aura-result--${status}`);
    });
  });

  it('#35 subtitle 紧随 title 且不设置 aria-describedby', () => {
    const wrapper = mount(Result, {
      props: { status: 'info', title: '标题', subtitle: '说明文案' },
    });

    expect(wrapper.find('.aura-result-subtitle').text()).toBe('说明文案');
    expect(
      wrapper.find('.aura-result-title').attributes('aria-describedby'),
    ).toBeUndefined();
  });

  it('#36 icon 容器 aria-hidden', () => {
    const wrapper = mount(Result, { props: { status: 'success' } });

    expect(wrapper.find('.aura-result-icon').attributes('aria-hidden')).toBe(
      'true',
    );
  });

  it('#37 404 数字字形容器 aria-hidden（不读「4 0 4」）', () => {
    const wrapper = mount(Result, {
      props: { status: '404', title: '页面不存在' },
    });

    expect(wrapper.find('.aura-result-icon').attributes('aria-hidden')).toBe(
      'true',
    );
    expect(wrapper.find('.aura-result-numeric').text()).toBe('404');
  });

  it('#38 extra 与默认插槽内容区渲染', () => {
    const wrapper = mount(Result, {
      props: { status: 'success', title: '完成' },
      slots: {
        extra: '<button class="retry">返回</button>',
        default: '<p class="detail">补充说明</p>',
      },
    });

    expect(wrapper.find('.aura-result-extra .retry').exists()).toBe(true);
    expect(wrapper.find('.aura-result-content .detail').exists()).toBe(true);
  });
});

describe('Result - 边界场景', () => {
  it('#39 titleLevel=1/3/6 渲染对应原生标签', () => {
    (
      [
        [1, 'H1'],
        [3, 'H3'],
        [6, 'H6'],
      ] as const
    ).forEach(([level, tag]) => {
      const wrapper = mount(Result, {
        props: { title: '标题', titleLevel: level },
      });
      expect(wrapper.find('.aura-result-title').element.tagName).toBe(tag);
    });
  });

  it('#40 仅 icon 无 title/subtitle：不报错，骨架完整', () => {
    const wrapper = mount(Result, { props: { status: 'warning' } });

    expect(wrapper.find('.aura-result-icon').exists()).toBe(true);
    expect(wrapper.find('.aura-result-title').exists()).toBe(false);
    expect(wrapper.find('.aura-result-subtitle').exists()).toBe(false);
  });

  it('自定义 icon slot：替换默认 glyph 且仍 aria-hidden', () => {
    const wrapper = mount(Result, {
      props: { status: 'success' },
      slots: { icon: '<span class="my-icon">★</span>' },
    });

    expect(wrapper.find('.my-icon').exists()).toBe(true);
    expect(wrapper.find('.aura-result-glyph').exists()).toBe(false);
    expect(wrapper.find('.aura-result-icon').attributes('aria-hidden')).toBe(
      'true',
    );
  });
});

describe('Result - 异常场景', () => {
  it('#41 404/403/500 数字字形与 glyph 互斥（无 svg 节点）', () => {
    (['404', '403', '500'] as const).forEach((status) => {
      const wrapper = mount(Result, { props: { status, title: 'x' } });
      expect(wrapper.find('.aura-result-glyph').exists()).toBe(false);
      expect(wrapper.find('.aura-result-numeric').text()).toBe(status);
      expect(wrapper.classes()).toContain(`aura-result--${status}`);
    });
  });

  it('四型不出现数字字形节点', () => {
    const wrapper = mount(Result, { props: { status: 'success' } });

    expect(wrapper.find('.aura-result-numeric').exists()).toBe(false);
  });
});
