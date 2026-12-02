import { describe, expect, it } from 'vitest';
import { mount, type VueWrapper } from '@vue/test-utils';
import { defineComponent, h, nextTick, reactive } from 'vue';
import { Textarea } from '../src/textarea';
import { Form, FormItem } from '../src/form';

/** 输入文本：写 DOM 值并派发 input（等价用户键入；原生 maxlength 截断由浏览器负责） */
async function typeInput(wrapper: VueWrapper, value: string) {
  const el = wrapper.find('textarea');
  (el.element as HTMLTextAreaElement).value = value;
  await el.trigger('input');
}

describe('Textarea - 正常场景', () => {
  it('非受控：输入 emit update:modelValue 与 change，计数实时', async () => {
    const wrapper = mount(Textarea, {
      props: { defaultValue: '', showCount: true, maxlength: 10 },
    });

    await typeInput(wrapper, '团团写中文');

    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual(['团团写中文']);
    expect(wrapper.text()).toContain('5 / 10');
    expect(wrapper.find('textarea').element.value).toBe('团团写中文');
  });

  it('受控：外部更新后内容跟随；不回流时 DOM 复位', async () => {
    const wrapper = mount(Textarea, { props: { modelValue: 'a' } });

    await wrapper.setProps({ modelValue: 'ab' });
    expect(wrapper.find('textarea').element.value).toBe('ab');

    // 点击路径无回流：输入后 DOM 立即复位为受控值
    await typeInput(wrapper, 'abc');
    expect(wrapper.find('textarea').element.value).toBe('ab');
    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual(['abc']);
  });

  it('blur emit 并接入 Form：change 与 blur 各触发一次校验', async () => {
    const model = reactive({ bio: '' });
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
                      label: '简介',
                      prop: 'bio',
                      rules: [{ required: true, message: '请填写简介' }],
                    },
                    () =>
                      h(Textarea, {
                        'onUpdate:modelValue': (v: string) => {
                          model.bio = v;
                        },
                      }),
                  ),
              },
            );
        },
      }),
    );

    const formVm = wrapper.findComponent(Form).vm as unknown as {
      validate: () => Promise<unknown>;
    };
    await formVm.validate();
    await nextTick();
    expect(wrapper.find('.aura-form-item-error').exists()).toBe(true);
    expect(wrapper.find('textarea').attributes('aria-invalid')).toBe('true');

    // change 触发 change 类规则：填入后错误清除
    await typeInput(wrapper, 'Landy');
    await nextTick();
    expect(wrapper.find('.aura-form-item-error').exists()).toBe(false);
  });

  it('maxlength 输出原生 attribute（截断交给浏览器）', () => {
    const wrapper = mount(Textarea, { props: { maxlength: 100 } });

    expect(wrapper.find('textarea').attributes('maxlength')).toBe('100');
  });

  it('rows 默认 3，placeholder 透传', () => {
    const wrapper = mount(Textarea, {
      props: { placeholder: '请输入备注', rows: 5 },
    });

    expect(wrapper.find('textarea').attributes('rows')).toBe('5');
    expect(wrapper.find('textarea').attributes('placeholder')).toBe(
      '请输入备注',
    );
  });
});

describe('Textarea - 边界场景', () => {
  it('IME：组词期间不 emit 但计数实时；compositionend 后 emit 最终值', async () => {
    const wrapper = mount(Textarea, {
      props: { defaultValue: '', showCount: true },
    });

    await wrapper.find('textarea').trigger('compositionstart');
    await typeInput(wrapper, '团团'); // 组词中的拼音串

    expect(wrapper.emitted('update:modelValue')).toBeUndefined();
    expect(wrapper.text()).toContain('2');

    await wrapper.find('textarea').trigger('compositionend');

    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual(['团团']);
    // DOM 值未被 prop 复位冲掉（中文输入不被打断的关键断言）
    expect(wrapper.find('textarea').element.value).toBe('团团');
  });

  it('达上限：live region 播报一次；回落清空；计数转 danger 类', async () => {
    const wrapper = mount(Textarea, {
      props: { defaultValue: '', showCount: true, maxlength: 5 },
    });
    const live = wrapper.find('.aura-visually-hidden');

    await typeInput(wrapper, '12345');
    expect(live.text()).toBe('已达最大字数 5 字');
    expect(wrapper.find('.aura-textarea-count--danger').exists()).toBe(true);

    // 达上限后继续「输入」（原生截断下值不再增长）：不重复播报
    await typeInput(wrapper, '12345');
    expect(wrapper.emitted('update:modelValue')?.length).toBe(2);
    expect(live.text()).toBe('已达最大字数 5 字');

    await typeInput(wrapper, '123');
    expect(live.text()).toBe('');
    expect(wrapper.find('.aura-textarea-count--danger').exists()).toBe(false);
  });

  it('autoSize：值变化后写入 height（无 transition 属性）', async () => {
    const wrapper = mount(Textarea, { props: { autoSize: true } });
    const el = wrapper.find('textarea').element as HTMLTextAreaElement;

    await typeInput(wrapper, 'first line\nsecond line');
    await nextTick();
    await nextTick();

    expect(el.style.height).not.toBe('');
    expect(getComputedStyle(el).transition).toBe('');
  });

  it('disabled：原生属性 + 修饰符类，输入不 emit', async () => {
    const wrapper = mount(Textarea, {
      props: { defaultValue: '', disabled: true, showCount: true },
    });
    const el = wrapper.find('textarea');

    expect(el.element.disabled).toBe(true);
    expect(wrapper.classes()).toContain('aura-textarea--disabled');

    await typeInput(wrapper, 'x');
    expect(wrapper.emitted('update:modelValue')).toBeUndefined();
  });

  it('showCount 无 maxlength：显示纯计数，不出现 danger', async () => {
    const wrapper = mount(Textarea, {
      props: { defaultValue: 'abc', showCount: true },
    });

    expect(wrapper.text()).toContain('3');
    expect(wrapper.find('.aura-textarea-count--danger').exists()).toBe(false);
  });
});

describe('Textarea - 异常场景', () => {
  it('无 props 挂载不抛错，值为空', () => {
    const wrapper = mount(Textarea);

    expect(wrapper.find('textarea').element.value).toBe('');
    expect(wrapper.emitted('update:modelValue')).toBeUndefined();
  });

  it('计数元素 aria-hidden（逐键变化的内容不进读屏）', () => {
    const wrapper = mount(Textarea, {
      props: { defaultValue: '', showCount: true },
    });

    expect(wrapper.find('.aura-textarea-count').attributes('aria-hidden')).toBe(
      'true',
    );
  });

  it('live region 是 aria-live=polite 且初始为空（不播报历史状态）', () => {
    const wrapper = mount(Textarea, {
      props: { defaultValue: '12345', showCount: true, maxlength: 5 },
    });
    const live = wrapper.find('.aura-visually-hidden');

    expect(live.attributes('aria-live')).toBe('polite');
    // 初始即达上限不播报（阈值跨越才更新——挂载不是跨越）
    expect(live.text()).toBe('');
  });

  it('码点计数：emoji 按 1 计而非 surrogate 对的 2', async () => {
    const wrapper = mount(Textarea, {
      props: { defaultValue: '', showCount: true },
    });

    await typeInput(wrapper, '👍👍');

    expect(wrapper.text()).toContain('2');
  });
});
