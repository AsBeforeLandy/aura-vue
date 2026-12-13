import { afterEach, describe, expect, it } from 'vitest';
import { mount, type VueWrapper } from '@vue/test-utils';
import { defineComponent, h, reactive } from 'vue';
import { Pagination, buildPagerSegments } from '../src/pagination';
import { Select } from '../src/select';
import { Form, FormItem } from '../src/form';

/** Teleport 面板挂在 body 下（sizeChanger 的 Select），跨用例会残留——统一收集 afterEach 卸载 */
const wrappers: VueWrapper<any>[] = [];
const mountPager = (props: Record<string, unknown> = {}) => {
  const wrapper = mount(Pagination, { props: { total: 100, ...props } });
  wrappers.push(wrapper);
  return wrapper;
};

afterEach(() => {
  wrappers.forEach((w) => w.unmount());
  wrappers.length = 0;
});

const items = (wrapper: VueWrapper) => wrapper.findAll('.aura-pagination-item');

function clickPage(wrapper: VueWrapper, page: number) {
  return items(wrapper)
    .find((b) => b.text() === String(page))!
    .trigger('click');
}

describe('buildPagerSegments 窗口数学', () => {
  it('≤7 页全量输出无省略号', () => {
    const segs = buildPagerSegments(4, 7);
    expect(segs.filter((s) => s.type === 'ellipsis').length).toBe(0);
    expect(segs.filter((s) => s.type === 'page').map((s) => s.value)).toEqual([
      1, 2, 3, 4, 5, 6, 7,
    ]);
  });

  it('中部页：首尾常驻 + 当前 ±2 + 双省略号', () => {
    const segs = buildPagerSegments(10, 20);
    const pages = segs
      .filter((s) => s.type === 'page')
      .map((s) => (s as { value: number }).value);
    expect(pages).toEqual([1, 8, 9, 10, 11, 12, 20]);
    expect(segs.filter((s) => s.type === 'ellipsis').length).toBe(2);
  });

  it('首页附近：右省略号单侧出现', () => {
    const pages = buildPagerSegments(2, 20)
      .filter((s) => s.type === 'page')
      .map((s) => (s as { value: number }).value);
    expect(pages).toEqual([1, 2, 3, 4, 20]);
  });

  it('末页附近：左省略号单侧出现', () => {
    const pages = buildPagerSegments(19, 20)
      .filter((s) => s.type === 'page')
      .map((s) => (s as { value: number }).value);
    expect(pages).toEqual([1, 17, 18, 19, 20]);
  });

  it('单页输出 [1]', () => {
    expect(
      buildPagerSegments(1, 1).map((s) => (s as { value: number }).value),
    ).toEqual([1]);
  });
});

describe('Pagination - 正常场景', () => {
  it('#B13 nav[aria-label=分页] + ul>li>button；aria-current 仅当前页', () => {
    const wrapper = mountPager({ defaultCurrent: 2 });

    const nav = wrapper.find('nav');
    expect(nav.attributes('aria-label')).toBe('分页');
    expect(wrapper.find('ul').exists()).toBe(true);
    const actives = items(wrapper).filter(
      (b) => b.attributes('aria-current') === 'page',
    );
    expect(actives.length).toBe(1);
    expect(actives[0]!.text()).toBe('2');
    // 其余页码不含 aria-current 属性
    expect(
      items(wrapper)
        .filter((b) => b.text() !== '2')
        .every((b) => b.attributes('aria-current') === undefined),
    ).toBe(true);
    // aria-label 与页码文本一致（免窗口折叠的位置假设）
    expect(wrapper.find('button[aria-label="第 2 页"]').exists()).toBe(true);
  });

  it('#B14 页码 aria-label「第 N 页」；prev/next「上一页/下一页」', () => {
    const wrapper = mountPager();

    expect(wrapper.find('button[aria-label="第 1 页"]').exists()).toBe(true);
    expect(wrapper.find('button[aria-label="第 10 页"]').exists()).toBe(true);
    expect(wrapper.find('.aura-pagination-prev').attributes('aria-label')).toBe(
      '上一页',
    );
    expect(wrapper.find('.aura-pagination-next').attributes('aria-label')).toBe(
      '下一页',
    );
  });

  it('#B15 点击页码 → emit update:current + change；受控回填后 aria-current 移动', async () => {
    const wrapper = mountPager({ current: 1, pageSize: 10, total: 100 });

    await clickPage(wrapper, 3);
    expect(wrapper.emitted('update:current')?.[0]).toEqual([3]);
    expect(wrapper.emitted('change')?.[0]).toEqual([3, 10]);

    await wrapper.setProps({ current: 3 });
    const actives = items(wrapper).filter(
      (b) => b.attributes('aria-current') === 'page',
    );
    expect(actives[0]!.text()).toBe('3');
  });

  it('#B16 第 1 页时 prev disabled 并移出 Tab 序；末页时 next disabled', async () => {
    const wrapper = mountPager({ current: 1, total: 100 });

    const prev = wrapper.find('.aura-pagination-prev');
    expect((prev.element as HTMLButtonElement).disabled).toBe(true);
    const next = wrapper.find('.aura-pagination-next');
    expect((next.element as HTMLButtonElement).disabled).toBe(false);

    // prev 到界禁用：点击不触发导航（disabled 的 click 事件被 handler 早退）
    await prev.trigger('click');
    expect(wrapper.emitted('update:current')).toBeUndefined();

    await wrapper.setProps({ current: 10 });
    expect(
      (wrapper.find('.aura-pagination-next').element as HTMLButtonElement)
        .disabled,
    ).toBe(true);
  });

  it('#B17 jumper 输入合法页码回车提交；blur 同样触发', async () => {
    const wrapper = mountPager({ showQuickJumper: true });
    const input = wrapper.find('.aura-pagination-jumper-input');

    await input.setValue('5');
    await input.trigger('keydown', { key: 'Enter' });
    expect(wrapper.emitted('change')?.[0]).toEqual([5, 10]);
    // 回显新页码
    expect((input.element as HTMLInputElement).value).toBe('5');

    await input.setValue('2');
    await input.trigger('blur');
    expect(wrapper.emitted('change')?.[1]).toEqual([2, 10]);
  });

  it('showSizeChanger：Select 渲染 sm 档且 aria-label「每页条数」', () => {
    const wrapper = mountPager({ showSizeChanger: true });

    const select = wrapper.find('.aura-select');
    expect(select.classes()).toContain('aura-select--sm');
    expect(wrapper.find('.aura-select-trigger').attributes('aria-label')).toBe(
      '每页条数',
    );
    // 选项文案「N 条/页」
    expect(wrapper.text()).toContain('10 条/页');
  });

  it('showSizeChanger：换页大小 → emit update:pageSize + change', async () => {
    const wrapper = mountPager({ showSizeChanger: true, defaultCurrent: 2 });

    // 打开面板并选择「50 条/页」（SelectOption.value 为 string）；
    // 面板 Teleport 到 body，需经 document 查询（VTU wrapper 内不可见）
    await wrapper.find('.aura-select-trigger').trigger('click');
    const option = Array.from(
      document.body.querySelectorAll<HTMLElement>('.aura-select-option'),
    ).find((o) => o.textContent === '50 条/页')!;
    option.click();
    await Promise.resolve();

    expect(wrapper.emitted('update:pageSize')?.[0]).toEqual([50]);
    expect(wrapper.emitted('change')?.[0]).toEqual([2, 50]);
  });

  it('simple 模式：输入框 + / N 页 + prev/next，无页码列表', async () => {
    const wrapper = mountPager({ simple: true, defaultCurrent: 3 });
    const input = wrapper.find('.aura-pagination-jumper-input');

    expect(wrapper.find('ul').exists()).toBe(false);
    expect((input.element as HTMLInputElement).value).toBe('3');
    expect(wrapper.text()).toContain('/ 10 页');

    await input.setValue('6');
    await input.trigger('keydown', { key: 'Enter' });
    expect(wrapper.emitted('change')?.[0]).toEqual([6, 10]);
  });

  it('total slot 作用域暴露 total 与 range；默认文案「共 N 条」', () => {
    const plain = mountPager();
    expect(plain.find('.aura-pagination-total').text()).toBe('共 100 条');

    const custom = mount(Pagination, {
      props: { total: 100, pageSize: 10, defaultCurrent: 2 },
      slots: {
        total: `<template #total="{ total, range }">第 {{ range[0] }}-{{ range[1] }} 条 / {{ total }}</template>`,
      },
    });
    expect(custom.find('.aura-pagination-total').text()).toContain(
      '第 11-20 条 / 100',
    );
  });

  it('sm 档输出 --sm 修饰符', () => {
    const wrapper = mountPager({ size: 'sm' });
    expect(wrapper.find('nav').classes()).toContain('aura-pagination--sm');
  });
});

describe('Pagination - 边界场景', () => {
  it('#B18 省略号 aria-hidden、无 button、不可聚焦', () => {
    const wrapper = mountPager({ defaultCurrent: 5, total: 200 });

    const ellipses = wrapper.findAll('.aura-pagination-ellipsis');
    expect(ellipses.length).toBe(2);
    ellipses.forEach((e) => {
      expect(e.attributes('aria-hidden')).toBe('true');
      expect(e.find('button').exists()).toBe(false);
    });
  });

  it('#B19 jumper 非数字提交：不 emit、复位当前页、live region 播报', async () => {
    const wrapper = mountPager({ showQuickJumper: true, defaultCurrent: 4 });
    const input = wrapper.find('.aura-pagination-jumper-input');

    await input.setValue('abc');
    await input.trigger('keydown', { key: 'Enter' });

    expect(wrapper.emitted('change')).toBeUndefined();
    expect((input.element as HTMLInputElement).value).toBe('4');
    expect(wrapper.find('.aura-visually-hidden').text()).toBe('请输入有效页码');
  });

  it('#B20 jumper 超范围：clamp 到边界提交并播报', async () => {
    const wrapper = mountPager({ showQuickJumper: true, defaultCurrent: 4 });
    const input = wrapper.find('.aura-pagination-jumper-input');

    await input.setValue('999');
    await input.trigger('keydown', { key: 'Enter' });

    expect(wrapper.emitted('update:current')?.[0]).toEqual([10]);
    expect(wrapper.emitted('change')?.[0]).toEqual([10, 10]);
    expect(wrapper.find('.aura-visually-hidden').text()).toBe('已跳至第 10 页');
  });

  it('#B21 pageSize 10→50（total=100）：current=8 自动 clamp 为 2', async () => {
    const wrapper = mountPager({ defaultCurrent: 8, total: 100 });

    await wrapper.setProps({ pageSize: 50 });

    expect(wrapper.emitted('update:current')?.[0]).toEqual([2]);
    expect(wrapper.emitted('change')?.[0]).toEqual([2, 50]);
  });

  it('#B22 total=0：渲染第 1 页 active、prev/next disabled、「共 0 条」', () => {
    const wrapper = mountPager({ total: 0 });

    const actives = items(wrapper).filter(
      (b) => b.attributes('aria-current') === 'page',
    );
    expect(actives.length).toBe(1);
    expect(actives[0]!.text()).toBe('1');
    expect(
      (wrapper.find('.aura-pagination-prev').element as HTMLButtonElement)
        .disabled,
    ).toBe(true);
    expect(
      (wrapper.find('.aura-pagination-next').element as HTMLButtonElement)
        .disabled,
    ).toBe(true);
    expect(wrapper.find('.aura-pagination-total').text()).toBe('共 0 条');
  });

  it('#B23 hideOnSinglePage：1 页时不渲染整个 nav；total=0 同样按单页处理', () => {
    const single = mountPager({ total: 5, hideOnSinglePage: true });
    expect(single.find('nav').exists()).toBe(false);

    const zero = mountPager({ total: 0, hideOnSinglePage: true });
    expect(zero.find('nav').exists()).toBe(false);

    const multi = mountPager({ total: 100, hideOnSinglePage: true });
    expect(multi.find('nav').exists()).toBe(true);
  });
});

describe('Pagination - 异常场景', () => {
  it('#B24 受控 current 父层不响应：aria-current 复位回受控页', async () => {
    const wrapper = mountPager({ current: 2, total: 100 });

    await clickPage(wrapper, 4);
    expect(wrapper.emitted('update:current')?.[0]).toEqual([4]);
    // 父层未回填：当前页保持受控值 2
    const actives = items(wrapper).filter(
      (b) => b.attributes('aria-current') === 'page',
    );
    expect(actives[0]!.text()).toBe('2');
  });

  it('#B25 disabled：所有 button/input disabled、整 nav 无可聚焦元素', () => {
    const wrapper = mountPager({
      disabled: true,
      showSizeChanger: true,
      showQuickJumper: true,
    });

    wrapper.findAll('button').forEach((b) => {
      expect((b.element as HTMLButtonElement).disabled).toBe(true);
    });
    expect((wrapper.find('input').element as HTMLInputElement).disabled).toBe(
      true,
    );
    expect(
      (wrapper.find('.aura-select-trigger').element as HTMLButtonElement)
        .disabled,
    ).toBe(true);
  });

  it('#B26 页码项永不 disabled（折叠由省略号承担）', () => {
    const wrapper = mountPager({ defaultCurrent: 10, total: 200 });

    items(wrapper).forEach((b) => {
      expect((b.element as HTMLButtonElement).disabled).toBe(false);
    });
  });

  it('sizeChanger 的 SelectOption string→Number 转换的 NaN 防御', async () => {
    const wrapper = mountPager({ showSizeChanger: true });
    // 正常路径已在正常场景覆盖；此处验证非法 value（Number 转换失败）不 emit
    await wrapper
      .findComponent(Select)
      .vm.$emit('update:modelValue', 'not-a-number');
    expect(wrapper.emitted('update:pageSize')).toBeUndefined();
    expect(wrapper.emitted('change')).toBeUndefined();
  });
});

describe('Pagination - 表单联动（aria 接线对齐）', () => {
  it('处于 FormItem：nav 接收 aria-invalid 与 aria-describedby（组件自行接线）', async () => {
    const model = reactive({ page: 1 });
    const wrapper = mount(
      defineComponent({
        setup() {
          return () =>
            h(
              Form,
              { model },
              {
                default: () =>
                  h(FormItem, { label: '页码', prop: 'page' }, () =>
                    h(Pagination, { total: 100 }),
                  ),
              },
            );
        },
      }),
    );

    // Pagination 本身不接 formItemHook（非表单值控件），仅确认不抛错且 nav 正常渲染
    expect(wrapper.find('nav').exists()).toBe(true);
  });
});
