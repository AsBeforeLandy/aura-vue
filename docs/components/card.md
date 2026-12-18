# Card 卡片

通用卡片容器，承载文字、图片、操作栏与标签页。

## 何时使用

- 页面中需要独立的内容分区容器时
- 展示图文信息（cover + CardMeta）、操作入口（actions）
- 卡片内多标签页切换（tabList）

## 何时不用

| 场景             | 应该用         |
| ---------------- | -------------- |
| 需要弹层展示详情 | Modal / Drawer |
| 结构化表格数据   | ProTable       |

## 基础用法

`title` + `extra` 构成头部；默认插槽为内容区。

<demo src="./demos/card/basic.vue" />

## 外观与尺寸

`variant`：default（边框+底）/ outlined（透明底）/ elevated（阴影）；`size`：sm/md/lg 控制内边距与标题字号。

<demo src="./demos/card/variant.vue" />

## 加载与操作

`loading` 显示骨架（`aria-busy`）；`actions` 插槽渲染底栏；`cover` 插槽渲染全宽顶图。

<demo src="./demos/card/loading.vue" />

## 标签页模式

`tabList` + `activeTabKey` / `defaultActiveTabKey`；面板内容用 `#panel-<key>` 插槽。

<demo src="./demos/card/tabs.vue" />

## CardMeta 与 CardGrid

`CardMeta` 组合头像/标题/描述；`CardGrid` 网格分栏（分隔线方案）。

<demo src="./demos/card/meta.vue" />

## 无障碍

- `hoverable` 只给视觉 affordance（cursor + 阴影），**不赋予 role/tabindex**——整卡可点击时推荐「遮罩链接」模式（在标题/主要操作上放 `<a>`/`<button>` 并以 `::after` 覆盖整卡）
- tabs 模式完整 WAI-ARIA：tablist / tab（aria-selected、aria-controls、roving tabindex）/ tabpanel（aria-labelledby、tabindex=0）；←→ 循环跳禁用、Home/End
- loading：根 `aria-busy="true"`（结束移除）+ 骨架 `aria-hidden`
- actions 底栏项建议使用原生 `<button type="button">`

:::warning
`variant="glass"` 不在支持范围（毛玻璃属业务皮肤层）：传入时按 `default` 渲染并在开发环境警告。
:::

## API

### Card Props

| 属性                | 说明                                   | 类型                   | 默认值      |
| ------------------- | -------------------------------------- | ---------------------- | ----------- |
| variant             | default / outlined / elevated          | `string`               | `'default'` |
| size                | sm / md / lg                           | `'sm' \| 'md' \| 'lg'` | `'md'`      |
| loading             | 骨架加载                               | `boolean`              | `false`     |
| hoverable           | 悬浮阴影                               | `boolean`              | `false`     |
| title               | 标题                                   | `string`               | `''`        |
| tabList             | tab 列表 `{ key, label, disabled? }[]` | `CardTab[]`            | `[]`        |
| activeTabKey        | 受控激活 tab                           | `string`               | -           |
| defaultActiveTabKey | 非受控初始 tab                         | `string`               | -           |
| ariaLabel           | tablist 可访问名称（缺省用 title）     | `string`               | -           |

### Card Events

| 事件                | 说明           | 回调参数        |
| ------------------- | -------------- | --------------- |
| update:activeTabKey | tab 切换时触发 | `(key: string)` |

### Card Slots

| 名称          | 说明                  |
| ------------- | --------------------- |
| cover         | 顶部封面（全宽）      |
| title / extra | 头部标题 / 右侧操作   |
| default       | 内容区（非 tab 模式） |
| panel-\<key\> | tab 模式各面板内容    |
| actions       | 底栏操作区            |

### CardMeta Props

| 属性        | 说明 | 类型     | 默认值 |
| ----------- | ---- | -------- | ------ |
| title       | 标题 | `string` | `''`   |
| description | 描述 | `string` | `''`   |

Slots：`avatar` / `title` / `description`。

### CardGrid Props

| 属性    | 说明     | 类型     | 默认值 |
| ------- | -------- | -------- | ------ |
| columns | 每行列数 | `number` | `3`    |

### CSS 类名

`.aura-card` / `--default|--outlined|--elevated` / `--sm|--md|--lg` / `--hoverable`；元素 `-head`、`-title`、`-extra`、`-tabs`、`-tab`（`--active`）、`-body`、`-actions`、`-skeleton*`、`-meta*`、`-grid`、`-grid-item`。

## 相关文档

- [Card 的典型组合](/components/avatar) — CardMeta 内的 Avatar
- [Tabs 标签页](/components/tabs) — 独立标签页容器
