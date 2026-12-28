# Menu 导航菜单

为页面和功能提供导航的菜单列表，数据驱动（`items`）渲染，支持垂直、水平、内嵌展开与折叠。

## 何时使用

- 侧边导航、顶部导航、内嵌展开的树状导航
- 需要折叠成图标栏（`collapsible`）的侧边栏
- 需要 WAI-ARIA `menu` / `menuitem` 语义与完整键盘导航

## 何时不用

| 场景                 | 应该用            |
| -------------------- | ----------------- |
| 页面内的多标签切换   | Tabs 标签页       |
| 层级数据展示/勾选    | Tree 树形控件     |
| 点击展开的说明面板   | Collapse 折叠面板 |
| 单次下拉选择（表单） | Select 选择器     |

## 基础用法

`items` 是唯一的数据声明方式（不提供插槽项）；`v-model:selected-key` 双轨受控单选。

<demo src="./demos/menu/vertical.vue" />

## 水平模式

`mode="horizontal"`：子菜单向下弹层；根层 ←→ 只移动焦点，↓ / Enter / Space 打开子菜单。

<demo src="./demos/menu/horizontal.vue" />

## 内嵌展开与折叠

`mode="inline"` 子菜单在组内平铺展开（同级可多开）；`collapsible` 渲染底部折叠开关，折叠后固定 56px 宽、子菜单改为右侧弹层。

<demo src="./demos/menu/inline-collapse.vue" />

## 弹层子菜单

默认 `vertical` 模式子菜单向右侧弹层（Teleport 到 body）。弹层模式同级互斥：打开 B 自动关闭同级 A，`openKeys` 恒为一条链。

<demo src="./demos/menu/popup-submenu.vue" />

## 分组、分隔线与危险项

`type: 'group'` 只渲染分组标题（纯视觉分组）；`type: 'divider'` 渲染分隔线；`href` 叶子渲染为原生 `<a role="menuitem" href>`（仍 emit `select` / `click` 并走原生导航）；`danger` 用于危险操作。

<demo src="./demos/menu/href-and-danger.vue" />

## 受控 / 非受控

`selected-key` / `open-keys` / `collapsed` 三路均双轨（`v-model:xxx` 或 `defaultXxx`）：

| 传入                   | 模式   | 行为                               |
| ---------------------- | ------ | ---------------------------------- |
| `v-model:selected-key` | 受控   | 只 emit 请求，父层不更新则状态不变 |
| `default-selected-key` | 非受控 | 组件自持状态，同时 emit 通知       |

受控 `open-keys` 父层不回填时弹层不会打开（对齐库内「受控不响应即复位」约定）。

## 键盘与无障碍

- 根是 `ul role="menu"`，项是 `li role="none"` > `button`/`a`（`role="menuitem"`）；分隔线 `role="separator"`；分组标题 `role="presentation"` + 纯文本
- 每层独立 roving tabindex：有选中 → 选中叶子（在子菜单内时为其祖先触发项）；无选中 → 首个可用项；全禁用 → 该层无可聚焦项
- 方向键同层移动（跳过 `aria-disabled="true"` 的项、环绕）；Home / End 跳首尾
- vertical：→ / Enter / Space 打开弹层并聚焦首个子项；弹层内 ← / Esc 关闭本层并回焦触发项
- horizontal：←→ 在根层移动、↓ 打开弹层；弹层内按普通垂直弹层处理
- inline：→ 展开并聚焦首子项；← 收起回触发项；Enter / Space 只切换展开、焦点留在触发项
- 弹层内按 Tab：关闭全部弹层并把焦点送回最顶层触发项（不落回 Teleport 尾部）；根层 Tab 正常离开
- 子菜单触发项输出 `aria-haspopup="true"` 与 `aria-expanded`（两态恒在）；选中叶子输出 `aria-current="page"`（祖先路径仅视觉高亮）
- hover 打开弹层不抢焦点；外部点击关闭全部弹层且不移焦
- 折叠态带图标的项以 `aura-visually-hidden` 文案保留可访问名，视觉 tooltip 为 `aria-hidden` 装饰

## 设计规范

| 项                  | 值                                                         |
| ------------------- | ---------------------------------------------------------- |
| 项高                | vertical / inline 40px；horizontal 46px；弹层内 36px       |
| 项内边距            | 竖排 12px（左右 margin 8px）；horizontal 16px（无 margin） |
| inline 缩进         | 每级 +24px                                                 |
| 折叠态              | 容器 56px；项 40×40 图标方块；宽度切换无过渡               |
| 选中（竖排/inline） | `primary-soft` 底 + `--aura-color-primary-text` 文字 + 500 |
| 选中（horizontal）  | 无底色 + 同色文字 + 底部 2px 指示条                        |
| 弹层                | radius 6px / padding 4px / 宽 160~280px / 间距 4px         |
| 动效                | hover、箭头旋转、弹层入场 `--aura-duration-fast`           |

## API

### Props

| 属性               | 说明                                         | 类型               | 默认值       |
| ------------------ | -------------------------------------------- | ------------------ | ------------ |
| mode               | 布局与键盘轴：vertical / horizontal / inline | `string`           | `'vertical'` |
| items              | 菜单数据（唯一声明方式）                     | `MenuItemConfig[]` | `[]`         |
| selectedKey        | 受控单选值（`null` 表示未选）                | `string \| null`   | -            |
| defaultSelectedKey | 非受控初始选中值                             | `string \| null`   | `null`       |
| openKeys           | 受控展开集合（弹层模式恒为一条链）           | `string[]`         | -            |
| defaultOpenKeys    | 非受控初始展开集合                           | `string[]`         | `[]`         |
| collapsed          | 受控折叠态（vertical / inline 生效）         | `boolean`          | -            |
| defaultCollapsed   | 非受控初始折叠态                             | `boolean`          | `false`      |
| collapsible        | 是否渲染底部折叠开关（只控渲染）             | `boolean`          | `false`      |
| width              | 展开宽度（折叠宽固定 56px）                  | `number \| string` | `224`        |
| borderless         | 去掉容器侧边分隔线                           | `boolean`          | `false`      |
| ariaLabel          | 根菜单可访问名称（`aria-label`）             | `string`           | -            |

### Events

| 事件               | 说明                   | 回调参数                           |
| ------------------ | ---------------------- | ---------------------------------- |
| update:selectedKey | 选中值变化             | `(value: string \| null)`          |
| select             | 叶子激活（含 href 项） | `(key: string, keyPath: string[])` |
| click              | 叶子激活（含原始事件） | `(payload: MenuClickPayload)`      |
| update:openKeys    | 展开集合变化           | `(value: string[])`                |
| openChange         | 展开集合变化（同点）   | `(openKeys: string[])`             |
| update:collapsed   | 折叠态变化             | `(value: boolean)`                 |

### 类型导出

```ts
import type {
  MenuProps,
  MenuEmits,
  MenuItemConfig,
  MenuMode,
  MenuItemType,
  MenuClickPayload,
} from '@aura-vue/components';
```

`MenuItemConfig`：`{ key: string; type?: 'item' | 'submenu' | 'group' | 'divider'; label?: string; icon?: string; disabled?: boolean; danger?: boolean; href?: string; children?: MenuItemConfig[] }`。

### CSS 类名

| 类名                                            | 说明                                                                      |
| ----------------------------------------------- | ------------------------------------------------------------------------- |
| `.aura-menu`                                    | 根容器（`--vertical/--inline/--horizontal`）                              |
| `.aura-menu--collapsed` / `--borderless`        | 折叠态 / 去边线                                                           |
| `.aura-menu-item`                               | 项（`--selected/--selected-path/--open/--danger/--disabled/--icon-only`） |
| `.aura-menu-item-icon` / `-text` / `-arrow`     | 图标 / 文案 / 箭头                                                        |
| `.aura-menu-submenu-list`                       | inline 展开组（`role="group"`）                                           |
| `.aura-menu-popup`                              | 弹层（`--down` / `--right`）                                              |
| `.aura-menu-group-title` / `.aura-menu-divider` | 分组标题 / 分隔线                                                         |
| `.aura-menu-collapse-trigger`                   | 底部折叠开关                                                              |
| `.aura-menu-tooltip`                            | 折叠态视觉提示（aria-hidden）                                             |

## 相关文档

- [Tabs 标签页](/components/tabs) — 页面内多视图切换
- [Tree 树形控件](/components/tree) — 层级数据展示
- [Pagination 分页器](/components/pagination) — 页级导航
