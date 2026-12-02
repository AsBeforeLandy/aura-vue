import { describe, expect, it } from 'vitest';
import { mount, type DOMWrapper, type VueWrapper } from '@vue/test-utils';
import { defineComponent, h, reactive } from 'vue';
import { Radio, RadioGroup } from '../src/radio';
import { Form, FormItem } from '../src/form';

interface ItemDef {
  value: string;
  disabled?: boolean;
}

function mountGroup(
  props: Record<string, unknown> = {},
  items: ItemDef[] = [{ value: 'a' }, { value: 'b' }, { value: 'c' }],
  /** 焦点断言需要真实连接到 document（VTU 默认挂载在 detached 树） */
  attachToBody = false,
) {
  return mount(RadioGroup, {
    props,
    attachTo: attachToBody ? document.body : undefined,
    slots: {
      default: () =>
        items.map((i) =>
          h(Radio, {
            value: i.value,
            disabled: i.disabled,
            label: `选项${i.value}`,
          }),
        ),
    },
  });
}

function inputOf(
  wrapper: VueWrapper,
  value: string,
): DOMWrapper<HTMLInputElement> {
  return wrapper.find(`input[data-value="${value}"]`);
}

describe('RadioGroup - 正常场景', () => {
  it('容器 role=radiogroup；label prop 生成 aria-labelledby 指向存在的节点', () => {
    const wrapper = mountGroup({ label: '支付方式' });

    expect(wrapper.find('[role="radiogroup"]').exists()).toBe(true);
    const labelledby = wrapper.attributes('aria-labelledby');
    expect(labelledby).toBeTruthy();
    expect(wrapper.find(`#${labelledby}`).exists()).toBe(true);
    expect(wrapper.find(`#${labelledby}`).text()).toBe('支付方式');
  });

  it('无 label prop 时不输出 aria-label 属性（组标签由 FormItem 承担）', () => {
    const wrapper = mountGroup();

    expect(wrapper.attributes('aria-labelledby')).toBeUndefined();
    expect(wrapper.attributes('aria-label')).toBeUndefined();
  });

  it('点击选中：emit update:modelValue 与 change，选中项类与 checked 跟随', async () => {
    const wrapper = mountGroup({ defaultValue: 'a' });

    await inputOf(wrapper, 'b').trigger('change');

    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual(['b']);
    expect(wrapper.emitted('change')?.[0]).toEqual(['b']);
    expect(inputOf(wrapper, 'b').element.checked).toBe(true);
    expect(
      wrapper.find('.aura-radio--checked input[data-value="b"]').exists(),
    ).toBe(true);
    expect(inputOf(wrapper, 'a').element.checked).toBe(false);
  });

  it('roving tabindex：选中项 0、其余 -1', () => {
    const wrapper = mountGroup({ modelValue: 'b' });

    expect(inputOf(wrapper, 'a').element.tabIndex).toBe(-1);
    expect(inputOf(wrapper, 'b').element.tabIndex).toBe(0);
    expect(inputOf(wrapper, 'c').element.tabIndex).toBe(-1);
  });

  it('无选中：第一个可用项 tabindex=0（对齐库内「默认取第一个可用项」）', () => {
    const wrapper = mountGroup({}, [
      { value: 'a', disabled: true },
      { value: 'b' },
      { value: 'c' },
    ]);

    expect(inputOf(wrapper, 'a').element.tabIndex).toBe(-1);
    expect(inputOf(wrapper, 'b').element.tabIndex).toBe(0);
  });

  it('vertical 输出竖排修饰符类', () => {
    const wrapper = mountGroup({ vertical: true });

    expect(wrapper.classes()).toContain('aura-radio-group--vertical');
  });
});

describe('RadioGroup - 键盘导航', () => {
  it('ArrowDown：焦点与选中同步移到下一项并 emit', async () => {
    const wrapper = mountGroup({ defaultValue: 'a' }, undefined, true);

    await inputOf(wrapper, 'a').trigger('keydown', { key: 'ArrowDown' });

    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual(['b']);
    expect(document.activeElement).toBe(inputOf(wrapper, 'b').element);
    // preventDefault：不依赖原生 radio 键盘行为
    wrapper.unmount();
  });

  it('ArrowUp 在第一项时环绕到最后一项', async () => {
    const wrapper = mountGroup({ defaultValue: 'a' }, undefined, true);

    await inputOf(wrapper, 'a').trigger('keydown', { key: 'ArrowUp' });

    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual(['c']);
    expect(document.activeElement).toBe(inputOf(wrapper, 'c').element);
    wrapper.unmount();
  });

  it('方向键跳过禁用项（环绕路径上）', async () => {
    const wrapper = mountGroup(
      { defaultValue: 'a' },
      [{ value: 'a' }, { value: 'b', disabled: true }, { value: 'c' }],
      true,
    );

    await inputOf(wrapper, 'a').trigger('keydown', { key: 'ArrowDown' });

    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual(['c']);
    expect(document.activeElement).toBe(inputOf(wrapper, 'c').element);
    wrapper.unmount();
  });

  it('ArrowRight 与 ArrowLeft 同理（横排语义）', async () => {
    const wrapper = mountGroup({ defaultValue: 'b' });

    await inputOf(wrapper, 'b').trigger('keydown', { key: 'ArrowRight' });
    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual(['c']);

    await inputOf(wrapper, 'c').trigger('keydown', { key: 'ArrowLeft' });
    expect(wrapper.emitted('update:modelValue')?.[1]).toEqual(['b']);
  });

  it('非方向键不触发导航', async () => {
    const wrapper = mountGroup({ defaultValue: 'a' });

    await inputOf(wrapper, 'a').trigger('keydown', { key: 'Enter' });

    expect(wrapper.emitted('update:modelValue')).toBeUndefined();
  });
});

describe('RadioGroup - 边界场景', () => {
  it('组级 disabled：所有 input disabled、全 tabindex=-1、键盘不动作', async () => {
    const wrapper = mountGroup({ modelValue: 'a', disabled: true });

    const inputs = wrapper.findAll('input');
    inputs.forEach((i) => {
      expect((i.element as HTMLInputElement).disabled).toBe(true);
      expect(i.element.tabIndex).toBe(-1);
    });

    await inputOf(wrapper, 'a').trigger('keydown', { key: 'ArrowDown' });
    expect(wrapper.emitted('update:modelValue')).toBeUndefined();
  });
  it('组内单项 disabled：不可聚焦、方向键跳过、选中态若在被禁用项上则保留', () => {
    const wrapper = mountGroup({ modelValue: 'a' }, [
      { value: 'a' },
      { value: 'b', disabled: true },
      { value: 'c' },
    ]);

    expect(inputOf(wrapper, 'b').element.disabled).toBe(true);
    expect(
      wrapper.find('.aura-radio--disabled input[data-value="b"]').exists(),
    ).toBe(true);
    // 选中项 a 未被禁用影响
    expect(inputOf(wrapper, 'a').element.checked).toBe(true);
  });

  it('全禁用：tabindex 全 -1、无锚点', () => {
    const wrapper = mountGroup({}, [
      { value: 'a', disabled: true },
      { value: 'b', disabled: true },
    ]);

    wrapper.findAll('input').forEach((i) => {
      expect(i.element.tabIndex).toBe(-1);
    });
  });

  it('无选项：渲染空 radiogroup 不抛错', () => {
    const wrapper = mount(RadioGroup, { props: {} });

    expect(wrapper.find('[role="radiogroup"]').exists()).toBe(true);
    expect(wrapper.findAll('input').length).toBe(0);
  });

  it('name 透传到每个原生 radio；未传 name 生成组内一致的兜底 name', () => {
    const named = mountGroup({ name: 'pay' });
    named.findAll('input').forEach((i) => {
      expect((i.element as HTMLInputElement).name).toBe('pay');
    });

    const unnamed = mountGroup();
    const names = unnamed
      .findAll('input')
      .map((i) => (i.element as HTMLInputElement).name);
    expect(new Set(names).size).toBe(1);
    expect(names[0]).toMatch(/^aura-radio-group-/);
  });

  it('Radio 的 name prop 覆盖组注入', () => {
    const wrapper = mount(RadioGroup, {
      props: { name: 'group-name' },
      slots: {
        default: () => [
          h(Radio, { value: 'a', name: 'override' }),
          h(Radio, { value: 'b' }),
        ],
      },
    });

    expect(inputOf(wrapper, 'a').element.name).toBe('override');
    expect(inputOf(wrapper, 'b').element.name).toBe('group-name');
  });
});

describe('RadioGroup - 异常场景', () => {
  it('受控不回填：焦点已转移，选中视觉保持受控原值', async () => {
    const wrapper = mountGroup({ modelValue: 'a' }, undefined, true);

    await inputOf(wrapper, 'a').trigger('keydown', { key: 'ArrowDown' });

    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual(['b']);
    // 父层未回填：DOM 复位为受控值，视觉不漂移
    expect(inputOf(wrapper, 'a').element.checked).toBe(true);
    expect(inputOf(wrapper, 'b').element.checked).toBe(false);
    expect(document.activeElement).toBe(inputOf(wrapper, 'b').element);
    wrapper.unmount();
  });

  it('处于 FormItem：label 降级为 span（组型控件标志生效）', async () => {
    const model = reactive({ pay: '' });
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
                    { label: '支付方式', prop: 'pay' },
                    {
                      default: () =>
                        h(RadioGroup, () => [
                          h(Radio, { value: 'wx', label: '微信' }),
                          h(Radio, { value: 'ali', label: '支付宝' }),
                        ]),
                    },
                  ),
              },
            );
        },
      }),
    );

    expect(wrapper.find('.aura-form-item-label').element.tagName).toBe('SPAN');
  });

  it('受控回填后视觉跟随新值', async () => {
    const wrapper = mountGroup({ modelValue: 'a' });

    await inputOf(wrapper, 'a').trigger('keydown', { key: 'ArrowDown' });
    await wrapper.setProps({ modelValue: 'b' });

    expect(inputOf(wrapper, 'b').element.checked).toBe(true);
    expect(inputOf(wrapper, 'a').element.checked).toBe(false);
    // roving tabindex 锚点同步到新选中项
    expect(inputOf(wrapper, 'b').element.tabIndex).toBe(0);
    expect(inputOf(wrapper, 'a').element.tabIndex).toBe(-1);
  });
});
