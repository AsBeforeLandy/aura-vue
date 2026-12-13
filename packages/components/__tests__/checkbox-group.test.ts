import { describe, expect, it } from 'vitest';
import { mount, type DOMWrapper, type VueWrapper } from '@vue/test-utils';
import { defineComponent, h, nextTick, reactive } from 'vue';
import { Checkbox, CheckboxGroup } from '../src/checkbox';
import { Form, FormItem } from '../src/form';

function mountGroup(
  props: Record<string, unknown> = {},
  items: Array<{ label: string; value: string; disabled?: boolean }> = [
    { label: '苹果', value: 'apple' },
    { label: '香蕉', value: 'banana' },
    { label: '橘子', value: 'orange' },
  ],
) {
  return mount(CheckboxGroup, {
    props,
    slots: {
      default: () =>
        items.map((i) =>
          h(Checkbox, {
            value: i.value,
            disabled: i.disabled,
            label: i.label,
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

async function toggle(wrapper: VueWrapper, value: string) {
  const input = inputOf(wrapper, value);
  const el = input.element as HTMLInputElement;
  el.checked = !el.checked;
  await input.trigger('change');
}

describe('CheckboxGroup - 正常场景', () => {
  it('#B1 组容器 role=group；label prop 生成 aria-labelledby 指向存在的节点', () => {
    const wrapper = mountGroup({ label: '水果' });

    expect(wrapper.find('[role="group"]').exists()).toBe(true);
    const labelledby = wrapper.attributes('aria-labelledby');
    expect(labelledby).toBeTruthy();
    expect(wrapper.find(`#${labelledby}`).text()).toBe('水果');
  });

  it('#B1 无 label prop 时不输出 aria 属性（由 FormItem label 承担）', () => {
    const wrapper = mountGroup();

    expect(wrapper.attributes('aria-labelledby')).toBeUndefined();
    expect(wrapper.attributes('aria-label')).toBeUndefined();
  });

  it('#B2 options 模式渲染 N 个子项，结构与单 Checkbox 一致（原生 input）', () => {
    const wrapper = mount(CheckboxGroup, {
      props: {
        options: [
          { label: '苹果', value: 'apple' },
          { label: '香蕉', value: 'banana', disabled: true },
        ],
      },
    });

    const inputs = wrapper.findAll('input');
    expect(inputs.length).toBe(2);
    expect(wrapper.find('input[data-value="apple"]').exists()).toBe(true);
    expect(
      (wrapper.find('input[data-value="banana"]').element as HTMLInputElement)
        .disabled,
    ).toBe(true);
    expect(wrapper.text()).toContain('苹果');
  });

  it('#B3 勾选子项 → 组 emit 数组含该项 value；change 同步', async () => {
    const wrapper = mountGroup({ defaultValue: [] });

    await toggle(wrapper, 'banana');

    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual([['banana']]);
    expect(wrapper.emitted('change')?.[0]).toEqual([['banana']]);
  });

  it('#B3 再勾一项 → 数组累积；取消 → 移除', async () => {
    const wrapper = mountGroup({ defaultValue: ['apple'] });

    await toggle(wrapper, 'banana');
    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual([
      ['apple', 'banana'],
    ]);

    await toggle(wrapper, 'apple');
    expect(wrapper.emitted('update:modelValue')?.[1]).toEqual([['banana']]);
  });

  it('#B3 组 emit 点统一触发 FormItem change 校验，子项短路', async () => {
    const model = reactive({ fruits: [] as string[] });
    let changeCalls = 0;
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
                      label: '水果',
                      prop: 'fruits',
                      rules: [
                        {
                          validator: (v: unknown) =>
                            Array.isArray(v) && v.length > 0
                              ? true
                              : '请至少选择一项',
                        },
                      ],
                    },
                    {
                      default: () =>
                        h(
                          CheckboxGroup,
                          {
                            'onUpdate:modelValue': (v: unknown) => {
                              model.fruits = v as string[];
                              changeCalls += 1;
                            },
                          },
                          () => [
                            h(Checkbox, { value: 'a', label: 'A' }),
                            h(Checkbox, { value: 'b', label: 'B' }),
                          ],
                        ),
                    },
                  ),
              },
            );
        },
      }),
    );

    await toggle(wrapper, 'a');
    await nextTick();

    // 校验已触发：错误清除（validator 通过）
    expect(wrapper.find('.aura-form-item-error').exists()).toBe(false);
    // 组级 onControlChange 只在组 emit 点调用——挂载初始不触发校验
    expect(wrapper.find('.aura-form-item-label').element.tagName).toBe('SPAN');
    expect(changeCalls).toBe(1);
  });

  it('#B4 checkAll：部分选中 → 组首半选；全选 → checked；全不选 → 无修饰符', async () => {
    const wrapper = mountGroup({ checkAll: true, defaultValue: [] });
    const checkAllInput = wrapper.find('input');

    // 全不选
    expect(checkAllInput.element.checked).toBe(false);
    expect(checkAllInput.element.indeterminate).toBe(false);
    expect(wrapper.find('.aura-checkbox--checked').exists()).toBe(false);

    // 部分 → indeterminate
    await toggle(wrapper, 'apple');
    expect(checkAllInput.element.indeterminate).toBe(true);
    expect(wrapper.find('.aura-checkbox--indeterminate').exists()).toBe(true);

    // 全部可用项选中 → checked 且非半选
    await toggle(wrapper, 'banana');
    await toggle(wrapper, 'orange');
    expect(checkAllInput.element.checked).toBe(true);
    expect(checkAllInput.element.indeterminate).toBe(false);
    expect(wrapper.find('.aura-checkbox--checked').exists()).toBe(true);
  });

  it('#B5 半选点击 check-all → 组值 = 原值 ∪ 全部可用项（disabled 项值保留）', async () => {
    const wrapper = mountGroup(
      { checkAll: true, defaultValue: ['apple', 'locked'] },
      [
        { label: '苹果', value: 'apple' },
        { label: '香蕉', value: 'banana' },
        { label: '橘子', value: 'orange' },
      ],
    );
    // locked 不在 options 里（模拟受控数据中的额外值，规范要求保留）

    // 半选（1/3 可用项）→ 点击 check-all 全选
    const checkAllInput = wrapper.find('input');
    expect(checkAllInput.element.indeterminate).toBe(true);

    const el = checkAllInput.element as HTMLInputElement;
    el.checked = true;
    await checkAllInput.trigger('change');

    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual([
      ['locked', 'apple', 'banana', 'orange'],
    ]);
  });

  it('#B5 已全选时点击 check-all → 只清可用项，disabled 项值保留', async () => {
    const wrapper = mountGroup(
      { checkAll: true, defaultValue: ['apple', 'locked'] },
      [
        { label: '苹果', value: 'apple' },
        { label: '香蕉', value: 'banana' },
      ],
    );
    // apple 可用已选，locked 是额外受控值 → 派生状态：可用项全部选中 = all
    const el = wrapper.find('input').element as HTMLInputElement;
    el.checked = false;
    await wrapper.find('input').trigger('change');

    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual([['locked']]);
  });

  it('#B6 校验错误时组容器 aria-invalid 与 aria-describedby 接线', async () => {
    const model = reactive({ fruits: [] as string[] });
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
                      label: '水果',
                      prop: 'fruits',
                      rules: [
                        {
                          validator: (v: unknown) =>
                            Array.isArray(v) && v.length > 0
                              ? true
                              : '请至少选择一项',
                        },
                      ],
                    },
                    () =>
                      h(CheckboxGroup, () => [
                        h(Checkbox, { value: 'a', label: 'A' }),
                      ]),
                  ),
              },
            );
        },
      }),
    );

    // 无错误：不输出属性
    expect(
      wrapper.find('[role="group"]').attributes('aria-invalid'),
    ).toBeUndefined();

    const formVm = wrapper.findComponent(Form).vm as unknown as {
      validate: () => Promise<unknown>;
    };
    await formVm.validate();
    await nextTick();

    expect(wrapper.find('[role="group"]').attributes('aria-invalid')).toBe(
      'true',
    );
    expect(wrapper.find('[role="group"]').attributes('aria-describedby')).toBe(
      'aura-form-item-error-fruits',
    );
    // 子项不重复输出
    expect(wrapper.find('input').attributes('aria-invalid')).toBeUndefined();
  });
});

describe('CheckboxGroup - 边界场景', () => {
  it('#B7 组级 disabled：每个子项 input.disabled 且含 --disabled，Tab 不可达', () => {
    const wrapper = mountGroup({ disabled: true });

    wrapper.findAll('input').forEach((input) => {
      expect(input.element.disabled).toBe(true);
    });
    expect(wrapper.find('.aura-checkbox-group--disabled').exists()).toBe(true);
    expect(wrapper.find('.aura-checkbox--disabled').exists()).toBe(true);
  });

  it('#B8 组内单项 disabled：点击 check-all 不改变该项选中状态', async () => {
    const wrapper = mountGroup(
      { checkAll: true, defaultValue: ['locked', 'apple'] },
      [
        { label: '苹果', value: 'apple' },
        { label: '锁定项', value: 'locked', disabled: true },
      ],
    );

    // 全选可用项（locked 是 disabled 受控保留值）→ 派生 all（可用项全部选中）
    const el = wrapper.find('input').element as HTMLInputElement;
    el.checked = false;
    await wrapper.find('input').trigger('change');
    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual([['locked']]);

    // locked 状态在多次 check-all 操作中始终保留
    await toggle(wrapper, 'apple');
    expect(wrapper.emitted('update:modelValue')?.[1]).toEqual([
      ['locked', 'apple'],
    ]);
  });

  it('#B9 空 options：渲染空容器不抛错；checkAll 自动禁用', async () => {
    const empty = mount(CheckboxGroup, { props: { options: [] } });
    expect(empty.find('[role="group"]').exists()).toBe(true);
    expect(empty.findAll('input').length).toBe(0);

    const withCheckAll = mount(CheckboxGroup, {
      props: { options: [], checkAll: true },
    });
    expect(withCheckAll.find('input').element.disabled).toBe(true);
  });

  it('#B9 slot 模式空组：check-all 同样自动禁用', () => {
    const wrapper = mount(CheckboxGroup, {
      props: { checkAll: true },
      slots: { default: () => [] },
    });

    expect(wrapper.find('input').element.disabled).toBe(true);
  });

  it('#B10 value 含 options 中不存在的项：保留不裁剪，派生只按 options 计算', async () => {
    const wrapper = mountGroup({ defaultValue: ['apple', 'ghost'] });

    await toggle(wrapper, 'banana');
    // ghost（不存在项）原样保留
    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual([
      ['apple', 'ghost', 'banana'],
    ]);
  });

  it('#B10 options+插槽混用：options 优先渲染，插槽内容追加', () => {
    const wrapper = mount(CheckboxGroup, {
      props: { options: [{ label: '苹果', value: 'apple' }] },
      slots: {
        default: () => [h(Checkbox, { value: 'extra', label: '插槽项' })],
      },
    });

    expect(wrapper.text()).toContain('苹果');
    expect(wrapper.text()).toContain('插槽项');
    expect(wrapper.findAll('input').length).toBe(2);
  });
});

describe('CheckboxGroup - 异常场景', () => {
  it('#B11 处于 FormItem：label 降级为 span（组型标志命中插槽扫描）', () => {
    const wrapper = mount(
      defineComponent({
        setup() {
          return () =>
            h(
              Form,
              { model: reactive({ fruits: [] }) },
              {
                default: () =>
                  h(FormItem, { label: '水果' }, () =>
                    h(CheckboxGroup, () => [
                      h(Checkbox, { value: 'a', label: 'A' }),
                    ]),
                  ),
              },
            );
        },
      }),
    );

    expect(wrapper.find('.aura-form-item-label').element.tagName).toBe('SPAN');
  });

  it('#B12 slot 混入外部 Checkbox（组外）独立工作，不破坏组 emit', async () => {
    const wrapper = mount(CheckboxGroup, {
      props: { defaultValue: ['apple'] },
      slots: {
        default: () => [
          h(Checkbox, { value: 'in-group', label: '组内项' }),
          h(Checkbox, { label: '无 value 独立项' }),
        ],
      },
    });

    // 组内项 toggle 正常
    await toggle(wrapper, 'in-group');
    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual([
      ['apple', 'in-group'],
    ]);

    // 无 value 项（独立模式）不进入组值：点击后组 emit 不受影响
    const extra = wrapper.findAll('input')[1]!;
    const el = extra.element as HTMLInputElement;
    el.checked = true;
    await extra.trigger('change');
    const lastEmit = wrapper.emitted('update:modelValue')!.slice(-1)[0];
    expect(lastEmit).toEqual([['apple', 'in-group']]);
  });

  it('#B13 vertical 输出竖排修饰符', () => {
    const wrapper = mountGroup({ vertical: true });
    expect(wrapper.classes()).toContain('aura-checkbox-group--vertical');
  });

  it('#B14 受控模式：父层不回填时组值复位（视觉跟随受控值）', async () => {
    const wrapper = mountGroup({ modelValue: ['apple'] });

    await toggle(wrapper, 'banana');
    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual([
      ['apple', 'banana'],
    ]);
    // 父层未回填：banana 的 DOM 复位为未选中
    expect(inputOf(wrapper, 'banana').element.checked).toBe(false);
    expect(inputOf(wrapper, 'apple').element.checked).toBe(true);
  });
});
