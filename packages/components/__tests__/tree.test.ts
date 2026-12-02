import { describe, expect, it } from 'vitest';
import { mount } from '@vue/test-utils';
import { Tree } from '../src/tree';

const DATA = [
  {
    label: '前端',
    value: 'fe',
    children: [
      { label: '组件库', value: 'ui' },
      {
        label: '工具链',
        value: 'tooling',
        children: [{ label: 'Vite', value: 'vite' }],
      },
    ],
  },
  { label: '后端', value: 'be' },
];

const mountTree = (props = {}) =>
  mount(Tree, { props: { data: DATA, ...props } });

const rows = (wrapper: ReturnType<typeof mountTree>) =>
  wrapper.findAll('.aura-tree-row');

describe('Tree', () => {
  it('正常：渲染 tree 语义与顶层节点，默认全部收起', () => {
    const wrapper = mountTree();

    expect(wrapper.find('[role="tree"]').exists()).toBe(true);
    expect(rows(wrapper)).toHaveLength(2);
    expect(wrapper.text()).not.toContain('组件库');
  });

  it('正常：点击展开 / 收起子级（aria-expanded 跟随）', async () => {
    const wrapper = mountTree();
    const feRow = rows(wrapper)[0]!;
    const item = feRow.element.closest('[role="treeitem"]')!;

    expect(item.getAttribute('aria-expanded')).toBe('false');

    await feRow.trigger('click');
    expect(item.getAttribute('aria-expanded')).toBe('true');
    expect(wrapper.text()).toContain('组件库');

    await feRow.trigger('click');
    expect(item.getAttribute('aria-expanded')).toBe('false');
  });

  it('正常：点击选中并派发 update:modelValue 与 change（非受控自持）', async () => {
    const wrapper = mountTree();

    await rows(wrapper)[1]!.trigger('click');

    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual(['be']);
    expect(wrapper.emitted('change')?.[0]).toEqual(['be']);
    expect(rows(wrapper)[1]!.classes()).toContain('aura-tree-row--selected');
  });

  it('正常：受控模式——外部 modelValue 决定选中', () => {
    const wrapper = mountTree({ modelValue: 'ui', expandAll: true });

    const selected = rows(wrapper).find((row) =>
      row.classes().includes('aura-tree-row--selected'),
    );
    expect(selected!.text()).toContain('组件库');
  });

  it('正常：expandAll 展开全部层级', () => {
    const wrapper = mountTree({ expandAll: true });

    expect(wrapper.text()).toContain('组件库');
    expect(wrapper.text()).toContain('Vite');
  });

  it('正常：defaultExpandedKeys 指定初始展开', () => {
    const wrapper = mountTree({ defaultExpandedKeys: ['fe'] });

    expect(wrapper.text()).toContain('组件库');
    expect(wrapper.text()).not.toContain('Vite');
  });

  it('正常：节点带 aria-level 层级标注', () => {
    const wrapper = mountTree({ expandAll: true });
    const items = wrapper.findAll('[role="treeitem"]');

    expect(items[0]!.attributes('aria-level')).toBe('1');
    expect(
      items.find((i) => i.text() === 'Vite')!.attributes('aria-level'),
    ).toBe('3');
  });

  it('边界：选中节点再点不重复派发 change', async () => {
    const wrapper = mountTree();

    await rows(wrapper)[1]!.trigger('click');
    await rows(wrapper)[1]!.trigger('click');

    expect(wrapper.emitted('change')).toHaveLength(1);
  });

  it('异常：disabled 节点点击不选中、不派发', async () => {
    const wrapper = mountTree({
      data: [{ label: '锁定', value: 'locked', disabled: true }],
    });

    await rows(wrapper)[0]!.trigger('click');

    expect(wrapper.emitted('change')).toBeUndefined();
    expect(wrapper.emitted('update:modelValue')).toBeUndefined();
  });

  it('异常：data 为空渲染空 tree，也不抛错', () => {
    const wrapper = mountTree({ data: [] });

    expect(wrapper.find('[role="tree"]').exists()).toBe(true);
    expect(rows(wrapper)).toHaveLength(0);
  });
});

// ── 键盘导航（WAI-ARIA treeview）──
// 焦点断言需真实连接 document（VTU 默认挂载在 detached 树上）。
const mountTreeForFocus = (props = {}) =>
  mount(Tree, {
    props: { data: DATA, ...props },
    attachTo: document.body,
  });

describe('Tree 键盘导航', () => {
  it('正常：roving tabindex——无选中时第一个可用项为 0，其余 -1', () => {
    const wrapper = mountTreeForFocus();
    const rowEls = rows(wrapper).map((r) => r.element as HTMLButtonElement);

    expect(rowEls.map((el) => el.tabIndex)).toEqual([0, -1]);
    wrapper.unmount();
  });

  it('正常：有选中时锚点在选中项', () => {
    const wrapper = mountTreeForFocus({ defaultValue: 'be' });
    const rowEls = rows(wrapper).map((r) => r.element as HTMLButtonElement);

    expect(rowEls.map((el) => el.tabIndex)).toEqual([-1, 0]);
    wrapper.unmount();
  });

  it('正常：ArrowDown / ArrowUp 在可见节点间移动焦点（方向键不选中）', async () => {
    const wrapper = mountTreeForFocus();
    // 先展开 fe，可见序列：fe、ui、tooling、be
    await rows(wrapper)[0]!.trigger('click');
    // click 展开顺带选中 fe（已派发一次 change）
    const changesAfterClick = wrapper.emitted('change')?.length ?? 0;

    await rows(wrapper)[0]!.trigger('keydown', { key: 'ArrowDown' });
    expect(document.activeElement).toBe(rows(wrapper)[1]!.element);
    // 方向键只移焦点，不选中
    expect(wrapper.emitted('change')?.length).toBe(changesAfterClick);

    await rows(wrapper)[1]!.trigger('keydown', { key: 'ArrowDown' });
    expect(document.activeElement).toBe(rows(wrapper)[2]!.element);

    await rows(wrapper)[2]!.trigger('keydown', { key: 'ArrowUp' });
    expect(document.activeElement).toBe(rows(wrapper)[1]!.element);
    wrapper.unmount();
  });

  it('正常：→ 展开未展开的父节点（焦点保持），已展开时进入第一个子节点', async () => {
    const wrapper = mountTreeForFocus();

    // 未展开：→ 只展开
    await rows(wrapper)[0]!.trigger('keydown', { key: 'ArrowRight' });
    expect(
      rows(wrapper)[0]!
        .element.closest('[role="treeitem"]')
        ?.getAttribute('aria-expanded'),
    ).toBe('true');
    expect(wrapper.text()).toContain('组件库');

    // 已展开：→ 进入第一个子节点
    await rows(wrapper)[0]!.trigger('keydown', { key: 'ArrowRight' });
    expect(document.activeElement).toBe(rows(wrapper)[1]!.element);
    wrapper.unmount();
  });

  it('正常：← 折叠已展开节点（焦点保持）；叶子已折叠时回到父节点', async () => {
    const wrapper = mountTreeForFocus({
      defaultExpandedKeys: ['fe', 'tooling'],
    });
    // 可见序列：fe、ui、tooling、vite、be
    const allRows = rows(wrapper);
    expect(allRows.length).toBe(5);
    // 焦点在叶子 vite，← 回到父级 tooling
    await allRows[3]!.trigger('keydown', { key: 'ArrowLeft' });
    expect(document.activeElement).toBe(allRows[2]!.element);

    // tooling 已展开，← 折叠它（焦点保持自身），子树从可见序列移除
    await allRows[2]!.trigger('keydown', { key: 'ArrowLeft' });
    expect(wrapper.text()).not.toContain('Vite');
    expect(document.activeElement).toBe(allRows[2]!.element);
    wrapper.unmount();
  });

  it('正常：Enter / Space 选中并派发 change（与点击同路径）', async () => {
    const wrapper = mountTreeForFocus();

    await rows(wrapper)[1]!.trigger('keydown', { key: 'Enter' });
    expect(wrapper.emitted('change')?.[0]).toEqual(['be']);

    await rows(wrapper)[1]!.trigger('keydown', { key: ' ' });
    expect(wrapper.emitted('change')).toHaveLength(1); // 已选中不重复派发
    wrapper.unmount();
  });

  it('边界：ArrowDown 跳过 disabled 节点', async () => {
    const wrapper = mountTreeForFocus({
      data: [
        { label: 'A', value: 'a' },
        { label: 'B', value: 'b', disabled: true },
        { label: 'C', value: 'c' },
      ],
    });

    await rows(wrapper)[0]!.trigger('keydown', { key: 'ArrowDown' });
    expect(document.activeElement).toBe(rows(wrapper)[2]!.element);
    wrapper.unmount();
  });

  it('边界：末尾 clamp——最后一项 ArrowDown 焦点不动', async () => {
    const wrapper = mountTreeForFocus();
    const lastRow = rows(wrapper)[1]!;
    (lastRow.element as HTMLButtonElement).focus();

    await lastRow.trigger('keydown', { key: 'ArrowDown' });
    expect(document.activeElement).toBe(lastRow.element);
    wrapper.unmount();
  });

  it('边界：折叠子树不可达——fe 折叠时 ArrowDown 直接跳到 be', async () => {
    const wrapper = mountTreeForFocus({ defaultExpandedKeys: ['fe'] });
    // 展开 → 折叠
    await rows(wrapper)[0]!.trigger('click');
    expect(wrapper.text()).not.toContain('组件库');

    await rows(wrapper)[0]!.trigger('keydown', { key: 'ArrowDown' });
    expect(document.activeElement).toBe(rows(wrapper)[1]!.element);
    expect(wrapper.text()).toContain('后端');
    wrapper.unmount();
  });

  it('边界：全禁用时整棵树 tabindex 全 -1', () => {
    const wrapper = mountTreeForFocus({
      data: [
        { label: 'A', value: 'a', disabled: true },
        { label: 'B', value: 'b', disabled: true },
      ],
    });
    const rowEls = rows(wrapper).map((r) => r.element as HTMLButtonElement);

    expect(rowEls.map((el) => el.tabIndex)).toEqual([-1, -1]);
    wrapper.unmount();
  });

  it('异常：disabled 节点 Enter 不选中、不派发', async () => {
    const wrapper = mountTreeForFocus({
      data: [{ label: '锁定', value: 'locked', disabled: true }],
    });

    await rows(wrapper)[0]!.trigger('keydown', { key: 'Enter' });

    expect(wrapper.emitted('change')).toBeUndefined();
    wrapper.unmount();
  });

  it('异常：非导航键不触发任何行为', async () => {
    const wrapper = mountTreeForFocus();

    await rows(wrapper)[0]!.trigger('keydown', { key: 'Tab' });
    expect(wrapper.emitted('change')).toBeUndefined();
    expect(wrapper.text()).not.toContain('组件库');
    wrapper.unmount();
  });
});
