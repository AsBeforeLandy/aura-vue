import { describe, expect, it, vi } from 'vitest';
import { mount } from '@vue/test-utils';
import { defineComponent, h, nextTick, reactive } from 'vue';
import { Rate, rateGeometry, snapRateValue } from '../src/rate';
import { Form, FormItem } from '../src/form';

const mountRate = (props: Record<string, unknown> = {}) =>
  mount(Rate, { props: { ariaLabel: '评分', ...props } });

describe('snapRateValue / rateGeometry 纯函数', () => {
  it('step 0.5 对齐：4.3 → 4.5；4.2 → 4', () => {
    expect(snapRateValue(4.3, 5, true, true)).toBe(4.5);
    expect(snapRateValue(4.2, 5, true, true)).toBe(4);
  });

  it('allowHalf=false：step 1 对齐（2.5 → 3 / 2.4 → 2）', () => {
    expect(snapRateValue(2.5, 5, false, true)).toBe(3);
    expect(snapRateValue(2.4, 5, false, true)).toBe(2);
  });

  it('超界 clamp：999 → max；-3 → min', () => {
    expect(snapRateValue(999, 5, true, true)).toBe(5);
    expect(snapRateValue(-3, 5, true, true)).toBe(0);
  });

  it('allowClear 语义：min 0；false 时 min 1', () => {
    expect(rateGeometry(5, true, true)).toEqual({
      step: 0.5,
      min: 0,
      max: 5,
    });
    expect(rateGeometry(5, false, false)).toEqual({
      step: 1,
      min: 1,
      max: 5,
    });
  });

  it('NaN/Infinity 入参按 0 对齐后夹逼', () => {
    expect(snapRateValue(Number.NaN, 5, true, true)).toBe(0);
    expect(snapRateValue(Number.POSITIVE_INFINITY, 5, true, true)).toBe(5);
  });

  it('不产生浮点尾数（0.5 步进）', () => {
    for (let v = 0; v <= 5; v += 0.5) {
      expect(String(snapRateValue(v, 5, true, true))).not.toContain('000000');
    }
  });
});

describe('Rate - 正常场景', () => {
  it('#42 根 role=slider + tabindex=0；星星全部 aria-hidden', () => {
    const wrapper = mountRate({ defaultValue: 3 });

    expect(wrapper.attributes('role')).toBe('slider');
    expect(wrapper.attributes('tabindex')).toBe('0');
    wrapper.findAll('.aura-rate-star').forEach((s) => {
      expect(s.attributes('aria-hidden')).toBe('true');
    });
  });

  it('#43 aria 全表：value=4 allowHalf count=5（allowClear=false 场景 valuemin=1）', () => {
    const wrapper = mountRate({
      value: 4,
      allowHalf: true,
      allowClear: false,
      ariaLabel: '评分',
    });

    expect(wrapper.attributes('aria-valuenow')).toBe('4');
    expect(wrapper.attributes('aria-valuemin')).toBe('1');
    expect(wrapper.attributes('aria-valuemax')).toBe('5');
    expect(wrapper.attributes('aria-valuetext')).toBe('4 星');
    expect(wrapper.attributes('aria-orientation')).toBe('horizontal');
  });

  it('默认 allowClear=true：aria-valuemin=0', () => {
    const wrapper = mountRate({ value: 4, ariaLabel: '评分' });

    expect(wrapper.attributes('aria-valuemin')).toBe('0');
  });

  it('#44 allowHalf 键盘 →：4 → 4.5（aria + emit 双发）', async () => {
    const wrapper = mountRate({
      value: 4,
      allowHalf: true,
      ariaLabel: '评分',
    });

    await wrapper.trigger('keydown', { key: 'ArrowRight' });

    expect(wrapper.emitted('update:value')?.[0]).toEqual([4.5]);
    expect(wrapper.emitted('change')?.[0]).toEqual([4.5]);
    // 非受控回写？受控下父层未回填：aria 保持 4；此处断言 emit 值即可
  });

  it('#44 非受控：键盘步进后 aria 跟随新值（4.5）', async () => {
    const wrapper = mountRate({
      defaultValue: 4,
      allowHalf: true,
      ariaLabel: '评分',
    });

    await wrapper.trigger('keydown', { key: 'ArrowRight' });

    expect(wrapper.attributes('aria-valuenow')).toBe('4.5');
    expect(wrapper.attributes('aria-valuetext')).toBe('4.5 星');
    expect(wrapper.emitted('change')?.[0]).toEqual([4.5]);
  });

  it('#45 allowClear：点击已选值 → 清空 0（未评分）', async () => {
    const wrapper = mountRate({ defaultValue: 3 });

    await wrapper.findAll('.aura-rate-star')[2]!.trigger('click');

    expect(wrapper.emitted('update:value')?.[0]).toEqual([0]);
    expect(wrapper.emitted('change')?.[0]).toEqual([0]);
    expect(wrapper.attributes('aria-valuenow')).toBe('0');
    expect(wrapper.attributes('aria-valuetext')).toBe('未评分');
  });

  it('#46 Home → min；End → max', async () => {
    const wrapper = mountRate({ defaultValue: 3 });

    await wrapper.trigger('keydown', { key: 'End' });
    expect(wrapper.attributes('aria-valuenow')).toBe('5');

    await wrapper.trigger('keydown', { key: 'Home' });
    expect(wrapper.attributes('aria-valuenow')).toBe('0');
  });

  it('点击选星：emit update:value + change', async () => {
    const wrapper = mountRate({ defaultValue: 0 });

    await wrapper.findAll('.aura-rate-star')[3]!.trigger('click');

    expect(wrapper.emitted('update:value')?.[0]).toEqual([4]);
    expect(wrapper.emitted('change')?.[0]).toEqual([4]);
  });

  it('星态类：value=4.5 allowHalf → 4 满 + 1 半', () => {
    const wrapper = mountRate({ value: 4.5, allowHalf: true });

    const stars = wrapper.findAll('.aura-rate-star');
    expect(stars[0]!.classes()).toContain('aura-rate-star--full');
    expect(stars[3]!.classes()).toContain('aura-rate-star--full');
    expect(stars[4]!.classes()).toContain('aura-rate-star--half');
  });

  it('count 控制星数；size 类 sm/md/lg', () => {
    const wrapper = mountRate({ count: 3, size: 'lg' });

    expect(wrapper.findAll('.aura-rate-star').length).toBe(3);
    expect(wrapper.classes()).toContain('aura-rate--lg');
  });

  it('hover 预览只改视觉，不改 aria；离开恢复并 emit hover-change(null)', async () => {
    const wrapper = mountRate({ defaultValue: 2 });

    await wrapper.findAll('.aura-rate-star')[4]!.trigger('mouseenter');

    expect(wrapper.emitted('hover-change')?.[0]).toEqual([5]);
    // aria 仍为提交值 2
    expect(wrapper.attributes('aria-valuenow')).toBe('2');
    // 视觉预览到 5（全满）
    expect(wrapper.findAll('.aura-rate-star--full').length).toBe(5);

    await wrapper.trigger('mouseleave');
    expect(wrapper.emitted('hover-change')?.[1]).toEqual([null]);
    expect(wrapper.attributes('aria-valuenow')).toBe('2');
    expect(wrapper.findAll('.aura-rate-star--full').length).toBe(2);
  });
});

describe('Rate - 边界场景', () => {
  it('#47 allowClear=false：valuemin=1；← 在 1 停住不触发清空', async () => {
    const wrapper = mountRate({
      defaultValue: 1,
      allowClear: false,
      ariaLabel: '评分',
    });

    expect(wrapper.attributes('aria-valuemin')).toBe('1');

    await wrapper.trigger('keydown', { key: 'ArrowLeft' });
    expect(wrapper.emitted('change')).toBeUndefined();
    expect(wrapper.attributes('aria-valuenow')).toBe('1');
  });

  it('#48 allowHalf=false：step 1，方向键不出现 .5', async () => {
    const wrapper = mountRate({ defaultValue: 2, ariaLabel: '评分' });

    await wrapper.trigger('keydown', { key: 'ArrowRight' });
    expect(wrapper.attributes('aria-valuenow')).toBe('3');
    expect(wrapper.attributes('aria-valuetext')).toBe('3 星');
  });

  it('#49 disabled：aria-disabled=true、无 tabindex、键盘与点击无响应', async () => {
    const wrapper = mountRate({ defaultValue: 2, disabled: true });

    expect(wrapper.attributes('aria-disabled')).toBe('true');
    expect(wrapper.attributes('tabindex')).toBeUndefined();

    await wrapper.trigger('keydown', { key: 'ArrowRight' });
    await wrapper.findAll('.aura-rate-star')[4]!.trigger('click');
    expect(wrapper.emitted('change')).toBeUndefined();
  });

  it('#49 readonly：可聚焦 + aria-readonly=true，键盘/点击无响应', async () => {
    const wrapper = mountRate({ defaultValue: 2, readonly: true });

    expect(wrapper.attributes('tabindex')).toBe('0');
    expect(wrapper.attributes('aria-readonly')).toBe('true');

    await wrapper.trigger('keydown', { key: 'ArrowRight' });
    await wrapper.findAll('.aura-rate-star')[4]!.trigger('click');
    expect(wrapper.emitted('change')).toBeUndefined();
  });

  it('#51 受控 value 不响应：视觉/aria 复位受控值', async () => {
    const wrapper = mountRate({ value: 2 });

    await wrapper.findAll('.aura-rate-star')[4]!.trigger('click');
    expect(wrapper.emitted('update:value')?.[0]).toEqual([5]);
    expect(wrapper.attributes('aria-valuenow')).toBe('2');
  });

  it('allowClear 下从 0.5 减到 0（键盘清空路径）', async () => {
    const wrapper = mountRate({ defaultValue: 0.5, allowHalf: true });

    await wrapper.trigger('keydown', { key: 'ArrowLeft' });

    expect(wrapper.attributes('aria-valuenow')).toBe('0');
    expect(wrapper.attributes('aria-valuetext')).toBe('未评分');
    expect(wrapper.emitted('change')?.[0]).toEqual([0]);
  });

  it('Space/Enter 不改变值（slider 无激活语义）', async () => {
    const wrapper = mountRate({ defaultValue: 2 });

    await wrapper.trigger('keydown', { key: ' ' });
    await wrapper.trigger('keydown', { key: 'Enter' });

    expect(wrapper.emitted('change')).toBeUndefined();
  });

  it('count=0：不渲染星也不报错', () => {
    const wrapper = mountRate({ count: 0, defaultValue: 0 });

    expect(wrapper.findAll('.aura-rate-star').length).toBe(0);
    expect(wrapper.attributes('aria-valuemax')).toBe('0');
  });
});

describe('Rate - 异常场景', () => {
  it('#52 未提供 ariaLabel → dev warn', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    try {
      mount(Rate, { props: { defaultValue: 1 } });
      expect(warn).toHaveBeenCalled();
    } finally {
      warn.mockRestore();
    }
  });

  it('#53 非法 value：超界 clamp、离网格对齐后再输出 aria', () => {
    const overflow = mountRate({ value: 999, ariaLabel: '评分' });
    expect(overflow.attributes('aria-valuenow')).toBe('5');

    const offGrid = mountRate({
      value: 4.3,
      allowHalf: true,
      ariaLabel: '评分',
    });
    expect(offGrid.attributes('aria-valuenow')).toBe('4.5');
    expect(offGrid.attributes('aria-valuetext')).toBe('4.5 星');
  });

  it('NaN value：渲染为 0（未评分）不崩溃', () => {
    const wrapper = mountRate({ value: Number.NaN, ariaLabel: '评分' });

    expect(wrapper.attributes('aria-valuenow')).toBe('0');
    expect(wrapper.attributes('aria-valuetext')).toBe('未评分');
  });

  it('#54 FormItem 内：label 降级 span + aria-invalid/describedby 接线', async () => {
    const model = reactive({ score: 0 });
    const wrapper = mount(
      defineComponent({
        setup() {
          return () =>
            h(
              Form,
              { model },
              {
                default: () =>
                  h(
                    FormItem,
                    {
                      label: '评分',
                      prop: 'score',
                      rules: [
                        {
                          validator: (v: unknown) =>
                            typeof v === 'number' && v > 0 ? true : '请评分',
                        },
                      ],
                    },
                    () =>
                      h(Rate, {
                        defaultValue: 0,
                        ariaLabel: '评分',
                        'onUpdate:value': (v: number) => {
                          model.score = v;
                        },
                      }),
                  ),
              },
            );
        },
      }),
    );

    // GROUP_CONTROL_FLAG 命中：label 降级
    expect(wrapper.find('.aura-form-item-label').element.tagName).toBe('SPAN');

    const formVm = wrapper.findComponent(Form).vm as unknown as {
      validate: () => Promise<unknown>;
    };
    await formVm.validate();
    await nextTick();

    expect(wrapper.find('[role="slider"]').attributes('aria-invalid')).toBe(
      'true',
    );
    expect(wrapper.find('[role="slider"]').attributes('aria-describedby')).toBe(
      'aura-form-item-error-score',
    );
  });
});
