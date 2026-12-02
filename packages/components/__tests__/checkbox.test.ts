import { describe, expect, it } from 'vitest';
import { mount, type VueWrapper } from '@vue/test-utils';
import { defineComponent, h, nextTick, reactive } from 'vue';
import { Checkbox } from '../src/checkbox';
import { Form, FormItem } from '../src/form';

/**
 * 模拟用户点击 checkbox：翻转原生 checked property 后派发 change。
 * VTU 的 trigger('click') 只派发事件、不执行浏览器默认行为
 * （「点击 → 翻转 checked + 派发 change」是浏览器激活行为），
 * happy-dom 亦不执行 label→input 的点击转发，故统一走此确定性路径。
 */
async function clickCheckbox(wrapper: VueWrapper) {
  const input = wrapper.find('input');
  const el = input.element as HTMLInputElement;
  el.checked = !el.checked;
  await input.trigger('change');
}

describe('Checkbox - 正常场景', () => {
  it('非受控：点击切换 input.checked 与修饰符类，并 emit 双事件', async () => {
    const wrapper = mount(Checkbox, {
      props: { defaultValue: false, label: '同意' },
    });
    const input = wrapper.find('input');

    expect(input.element.checked).toBe(false);
    expect(wrapper.classes()).not.toContain('aura-checkbox--checked');

    await clickCheckbox(wrapper);

    expect(input.element.checked).toBe(true);
    expect(wrapper.classes()).toContain('aura-checkbox--checked');
    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual([true]);
    expect(wrapper.emitted('change')?.[0]).toEqual([true]);
  });

  it('label 包裹式结构：input 与文字同在一个 label 内（原生点击文字即切换）', () => {
    const wrapper = mount(Checkbox, { props: { label: '同意' } });

    const label = wrapper.find('label');
    expect(label.exists()).toBe(true);
    expect(label.find('input').exists()).toBe(true);
    expect(label.text()).toContain('同意');
  });

  it('受控：外部更新后 checked 跟随；不回流时视觉保持受控值', async () => {
    const wrapper = mount(Checkbox, { props: { modelValue: false } });

    await wrapper.setProps({ modelValue: true });
    expect(wrapper.find('input').element.checked).toBe(true);
    expect(wrapper.classes()).toContain('aura-checkbox--checked');

    // 点击后父层不更新：DOM 立即复位为受控值（显示不变）
    await clickCheckbox(wrapper);
    expect(wrapper.find('input').element.checked).toBe(true);
    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual([false]);
  });

  it('受控半选：类含 --indeterminate 且不含 --checked，property 同步为 true', () => {
    const wrapper = mount(Checkbox, {
      props: { modelValue: false, indeterminate: true },
    });

    expect(wrapper.classes()).toContain('aura-checkbox--indeterminate');
    expect(wrapper.classes()).not.toContain('aura-checkbox--checked');
    expect(wrapper.find('input').element.indeterminate).toBe(true);
  });

  it('半选态点击：emit update:modelValue(true) 与 update:indeterminate(false)', async () => {
    const wrapper = mount(Checkbox, {
      props: { defaultValue: false, defaultIndeterminate: true },
    });

    await clickCheckbox(wrapper);

    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual([true]);
    expect(wrapper.emitted('update:indeterminate')?.[0]).toEqual([false]);
    expect(wrapper.find('input').element.indeterminate).toBe(false);
  });

  it('原生 checkbox 语义：type=checkbox、未被 roving tabindex 干扰', () => {
    const wrapper = mount(Checkbox, { props: { label: '同意' } });
    const input = wrapper.find('input');

    expect(input.attributes('type')).toBe('checkbox');
    // 未显式设置 tabindex（可聚焦性由原生 checkbox 承担）
    expect(input.attributes('tabindex')).toBeUndefined();
  });

  it('插槽内容优先于 label prop', () => {
    const wrapper = mount(Checkbox, {
      props: { label: '兜底文案' },
      slots: { default: '插槽文案' },
    });

    expect(wrapper.text()).toContain('插槽文案');
    expect(wrapper.text()).not.toContain('兜底文案');
  });
});

describe('Checkbox - 边界场景', () => {
  it('disabled：input.disabled 为 true、不 emit、change 防御分支拦截', async () => {
    const wrapper = mount(Checkbox, {
      props: { defaultValue: false, disabled: true },
    });
    const input = wrapper.find('input');

    expect(input.element.disabled).toBe(true);
    expect(wrapper.classes()).toContain('aura-checkbox--disabled');

    await wrapper.trigger('click');
    expect(wrapper.emitted('update:modelValue')).toBeUndefined();

    // 防御分支：即使 change 被手动派发也不 emit
    const el = input.element as HTMLInputElement;
    el.checked = true;
    await input.trigger('change');
    expect(wrapper.emitted('update:modelValue')).toBeUndefined();
  });

  it('已选禁用与未选禁用分别呈现（--checked 与 --disabled 共存）', () => {
    const checkedDisabled = mount(Checkbox, {
      props: { modelValue: true, disabled: true },
    });
    expect(checkedDisabled.classes()).toContain('aura-checkbox--checked');
    expect(checkedDisabled.classes()).toContain('aura-checkbox--disabled');

    const plainDisabled = mount(Checkbox, {
      props: { modelValue: false, disabled: true },
    });
    expect(plainDisabled.classes()).not.toContain('aura-checkbox--checked');
    expect(plainDisabled.classes()).toContain('aura-checkbox--disabled');
  });

  it('非受控双轨：defaultValue 初始化后可自由切换并持续 emit', async () => {
    const wrapper = mount(Checkbox, { props: { defaultValue: true } });

    expect(wrapper.find('input').element.checked).toBe(true);

    await clickCheckbox(wrapper);
    expect(wrapper.find('input').element.checked).toBe(false);
    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual([false]);

    await clickCheckbox(wrapper);
    expect(wrapper.emitted('update:modelValue')?.[1]).toEqual([true]);
  });

  it('无 props 挂载不抛错，初始未选中', async () => {
    const wrapper = mount(Checkbox);
    expect(wrapper.find('input').element.checked).toBe(false);

    await clickCheckbox(wrapper);
    expect(wrapper.find('input').element.checked).toBe(true);
    expect(wrapper.classes()).toContain('aura-checkbox--checked');
  });
});

describe('Checkbox - 异常场景', () => {
  it('父层重渲染后 indeterminate property 仍保持（watchEffect 跟随）', async () => {
    const Parent = defineComponent({
      props: { indeterminate: { type: Boolean, default: false } },
      setup(p) {
        return () => h(Checkbox, { indeterminate: p.indeterminate });
      },
    });
    const wrapper = mount(Parent, {
      props: { indeterminate: true },
    });

    expect(wrapper.find('input').element.indeterminate).toBe(true);

    // 触发父组件重渲染
    await wrapper.setProps({ indeterminate: true });
    await nextTick();
    expect(wrapper.find('input').element.indeterminate).toBe(true);

    // 受控翻转为 false 时同步清除
    await wrapper.setProps({ indeterminate: false });
    expect(wrapper.find('input').element.indeterminate).toBe(false);
  });

  it('非受控半选初始值在挂载后即生效（onMounted 补设路径）', () => {
    const wrapper = mount(Checkbox, {
      props: { defaultIndeterminate: true },
    });

    expect(wrapper.find('input').element.indeterminate).toBe(true);
  });

  it('处于 FormItem：校验失败后 aria-invalid 与 aria-describedby 接线', async () => {
    const model = reactive({ agree: false });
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
                      label: '同意条款',
                      prop: 'agree',
                      rules: [
                        {
                          validator: (v) => (v === true ? true : '请勾选同意'),
                        },
                      ],
                    },
                    () => h(Checkbox, { label: '我已阅读' }),
                  ),
              },
            );
        },
      }),
    );

    const input = wrapper.find('input');
    // 无错误：不输出属性
    expect(input.attributes('aria-invalid')).toBeUndefined();

    const formVm = wrapper.findComponent(Form).vm as unknown as {
      validate: () => Promise<unknown>;
    };
    await formVm.validate();
    await nextTick();

    expect(input.attributes('aria-invalid')).toBe('true');
    expect(input.attributes('aria-describedby')).toBe(
      'aura-form-item-error-agree',
    );
  });

  it('受控模式下 change 后 DOM checked 复位不污染后续交互', async () => {
    const wrapper = mount(Checkbox, { props: { modelValue: false } });
    const input = wrapper.find('input');

    // 连续两次「点击」：每次都复位为受控值 false，emit 均为 true（翻转后请求）
    await clickCheckbox(wrapper);
    await clickCheckbox(wrapper);

    expect(input.element.checked).toBe(false);
    expect(wrapper.emitted('update:modelValue')?.length).toBe(2);
    expect(wrapper.emitted('update:modelValue')?.[1]).toEqual([true]);
  });
});
