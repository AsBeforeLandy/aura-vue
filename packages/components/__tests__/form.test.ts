import { describe, expect, it } from 'vitest';
import { mount } from '@vue/test-utils';
import { defineComponent, h, inject, nextTick, reactive } from 'vue';
import { Form, FormItem } from '../src/form';
import { formItemHookKey, GROUP_CONTROL_FLAG } from '../src/form/context';
import { Input } from '../src/input';
import type { Rule } from '../src/form/validator';

/** 挂载一个包含两个 FormItem 的 Form（外层包一层匿名父组件，便于 findComponent 定位） */
function mountForm(model: Record<string, unknown>, rules?: Rule[]) {
  return mount(
    defineComponent({
      setup() {
        return () =>
          h(
            Form,
            { model },
            {
              default: () => [
                h(FormItem, { label: '姓名', prop: 'name', rules }, () =>
                  h(Input, {
                    placeholder: '请输入姓名',
                    'onUpdate:modelValue': (v: string) => {
                      model.name = v;
                    },
                  }),
                ),
                h(FormItem, { label: '年龄', prop: 'age' }),
              ],
            },
          );
      },
    }),
  );
}

function validateOf(wrapper: ReturnType<typeof mount>) {
  return (
    wrapper.findComponent(Form).vm as unknown as {
      validate: () => Promise<{
        valid: boolean;
        errors: Record<string, string>;
      }>;
    }
  ).validate.bind(wrapper.findComponent(Form).vm);
}

describe('Form/FormItem - 正常场景', () => {
  it('渲染 label 与控件，校验通过返回 valid', async () => {
    const model = reactive({ name: 'Landy', age: 30 });
    const wrapper = mountForm(model, [
      { required: true, message: '请输入姓名' },
    ]);

    expect(wrapper.text()).toContain('姓名');
    expect(wrapper.text()).toContain('年龄');

    const res = await validateOf(wrapper)();
    expect(res.valid).toBe(true);
    expect(wrapper.find('.aura-form-item-error').exists()).toBe(false);
  });

  it('输入值同步到 model 后校验通过', async () => {
    const model = reactive({ name: '', age: 1 });
    const wrapper = mountForm(model, [
      { required: true, message: '请输入姓名' },
    ]);

    await wrapper.find('input').setValue('Landy');

    const res = await validateOf(wrapper)();
    expect(res.valid).toBe(true);
  });
});

describe('Form/FormItem - 边界场景', () => {
  it('必填项为空时校验失败并展示错误信息', async () => {
    const model = reactive({ name: '', age: 1 });
    const wrapper = mountForm(model, [
      { required: true, message: '请输入姓名' },
    ]);

    const res = await validateOf(wrapper)();

    expect(res.valid).toBe(false);
    expect(res.errors.name).toBe('请输入姓名');

    await nextTick();
    expect(wrapper.find('.aura-form-item-error').text()).toBe('请输入姓名');
  });

  it('min / max 长度规则生效', async () => {
    const model = reactive({ name: 'a', age: 1 });
    const wrapper = mountForm(model, [
      { min: 2, max: 4, message: '长度需在 2-4 之间' },
    ]);

    const res = await validateOf(wrapper)();

    expect(res.valid).toBe(false);
    expect(res.errors.name).toBe('长度需在 2-4 之间');
  });

  it('自定义异步校验器生效', async () => {
    const model = reactive({ name: 'bad', age: 1 });
    const wrapper = mountForm(model, [
      {
        validator: async (v) => {
          await Promise.resolve();
          return v === 'ok';
        },
        message: '异步校验未通过',
      },
    ]);

    const res = await validateOf(wrapper)();

    expect(res.valid).toBe(false);
    expect(res.errors.name).toBe('异步校验未通过');
  });

  it('blur 触发的规则不参与 change 校验', async () => {
    const model = reactive({ name: '', age: 1 });
    const wrapper = mountForm(model, [
      { required: true, trigger: 'blur', message: 'blur 校验' },
    ]);

    const item = wrapper.findComponent(FormItem) as unknown as {
      vm: { validate: (t: string) => Promise<string | null> };
    };

    expect(await item.vm.validate('change')).toBeNull();
    expect(await item.vm.validate('blur')).toBe('blur 校验');
  });

  it('resetValidation 清空错误状态', async () => {
    const model = reactive({ name: '', age: 1 });
    const wrapper = mountForm(model, [
      { required: true, message: '请输入姓名' },
    ]);

    const formVm = wrapper.findComponent(Form).vm as unknown as {
      validate: () => Promise<unknown>;
      resetValidation: () => void;
    };
    await formVm.validate();
    await nextTick();
    expect(wrapper.find('.aura-form-item-error').exists()).toBe(true);

    formVm.resetValidation();
    await nextTick();
    expect(wrapper.find('.aura-form-item-error').exists()).toBe(false);
  });
});

describe('Form/FormItem - 异常场景', () => {
  it('FormItem 无规则时校验直接通过', async () => {
    const model = reactive({ name: '', age: 1 });
    const wrapper = mountForm(model);

    const res = await validateOf(wrapper)();
    expect(res.valid).toBe(true);
  });

  it('FormItem 脱离 Form 使用时不崩溃，validate 返回 null', async () => {
    const wrapper = mount(FormItem, {
      props: { prop: 'x', rules: [{ required: true }] },
    });

    const item = wrapper.vm as unknown as {
      validate: (t: string) => Promise<string | null>;
    };
    expect(await item.validate('submit')).toBeNull();
  });

  it('prop 与 model 字段对不上时不抛错', async () => {
    const model = reactive({ name: '' });
    const wrapper = mount(
      defineComponent({
        setup() {
          return () =>
            h(
              Form,
              { model },
              {
                default: () =>
                  h(FormItem, {
                    prop: 'notExist',
                    rules: [{ required: true }],
                  }),
              },
            );
        },
      }),
    );

    const res = await validateOf(wrapper)();
    expect(res.valid).toBe(false);
    expect(res.errors.notExist).toBe('该项为必填项');
  });
});

// ── 第七批新增：FormItem 可访问性接线 ──
// 错误节点稳定 id（供控件 aria-describedby 关联）、hook 暴露 hasError
// （供控件 aria-invalid）、组型控件注入时 label 降级为 span。

/** 消费 formItemHook 的探针控件：按 hook 状态渲染 aria-invalid / aria-describedby */
const HookProbe = defineComponent({
  name: 'HookProbe',
  setup() {
    const hook = inject(formItemHookKey, null);
    return () =>
      h('input', {
        readonly: true,
        'aria-invalid': hook?.hasError ? 'true' : undefined,
        'aria-describedby': hook?.hasError ? hook.errorId : undefined,
      });
  },
});

/** 模拟组型控件（RadioGroup）：挂载组控件静态标志，供 FormItem 插槽扫描识别 */
const GroupProbe = defineComponent({
  name: 'GroupProbe',
  setup() {
    return () => h('input', { type: 'radio', readonly: true });
  },
});
(GroupProbe as unknown as Record<string, unknown>)[GROUP_CONTROL_FLAG] = true;

describe('Form/FormItem - 可访问性接线', () => {
  it('校验失败时错误节点获得稳定 id（prop 模式），多表单项互不串扰', async () => {
    const model = reactive({ name: '', age: 1 });
    const wrapper = mountForm(model, [
      { required: true, message: '请输入姓名' },
    ]);

    await validateOf(wrapper)();
    await nextTick();

    const errorEl = wrapper.find('.aura-form-item-error');
    expect(errorEl.exists()).toBe(true);
    expect(errorEl.attributes('id')).toBe('aura-form-item-error-name');
    // 另一个 FormItem（age）无规则无错误，不渲染错误节点，id 不会被占用
    const items = wrapper.findAll('.aura-form-item');
    expect(items.length).toBe(2);
    expect(items[1].find('.aura-form-item-error').exists()).toBe(false);
  });

  // 注：无 prop 的 FormItem 不执行校验（validate 直接返回 null）、
  // 错误节点永不渲染，因此 useId 回退分支（防御性实现）没有可达的
  // DOM 断言路径，不做单测覆盖。

  it('错误出现后 hook.hasError 为 true、探针输出 aria-invalid 与 aria-describedby，重置后属性消失', async () => {
    const model = reactive({ name: '', age: 1 });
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
                      label: '姓名',
                      prop: 'name',
                      rules: [{ required: true }],
                    },
                    () => h(HookProbe),
                  ),
              },
            );
        },
      }),
    );

    const probe = wrapper.find('input');
    // 无错误：不输出属性（而非 aria-invalid="false"）
    expect(probe.attributes('aria-invalid')).toBeUndefined();
    expect(probe.attributes('aria-describedby')).toBeUndefined();

    await validateOf(wrapper)();
    await nextTick();

    expect(probe.attributes('aria-invalid')).toBe('true');
    expect(probe.attributes('aria-describedby')).toBe(
      'aura-form-item-error-name',
    );

    const formVm = wrapper.findComponent(Form).vm as unknown as {
      resetValidation: () => void;
    };
    formVm.resetValidation();
    await nextTick();

    expect(probe.attributes('aria-invalid')).toBeUndefined();
    expect(probe.attributes('aria-describedby')).toBeUndefined();
  });

  it('组型控件注入时 FormItem 的 label 降级为 span；未注入时保持 label', () => {
    const withGroup = mount(
      defineComponent({
        setup() {
          return () =>
            h(
              Form,
              { model: reactive({ v: '' }) },
              {
                default: () =>
                  h(FormItem, { label: '选择项' }, () => h(GroupProbe)),
              },
            );
        },
      }),
    );
    expect(withGroup.find('.aura-form-item-label').element.tagName).toBe(
      'SPAN',
    );

    const withoutGroup = mountForm(reactive({ name: 'x', age: 1 }));
    expect(withoutGroup.find('.aura-form-item-label').element.tagName).toBe(
      'LABEL',
    );
  });
});
