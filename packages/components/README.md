# @aura-vue/components

Aura Vue3 基础组件库——与 React 版 `@aura/design` 同源的 Vue3 实现。

## 特性

- **受控 / 非受控双轨**：所有输入控件统一 `useControllable` 机制，传 `modelValue` 受控、传 `defaultValue` 非受控
- **WAI-ARIA 模式**：Tabs / Tree / RadioGroup / Checkbox / Modal 等按 ARIA 模式实现，键盘导航开箱即用
- **中文输入友好**：文本输入内置 IME composition 守卫，组词过程不被打断
- **样式与逻辑分离**：Less 源码独立维护，颜色一律走 `--aura-*` CSS 变量，亮暗主题成对提供
- **Tree-shaking**：ES Module + preserveModules，`sideEffects` 仅声明样式文件

## 安装

```bash
pnpm add @aura-vue/components
# 或
npm i @aura-vue/components
```

要求 Vue `^3.4.0`（peerDependencies）、Node >= 24（构建与发布环境）。

## 快速上手

```ts
// 全量注册
import { createApp } from 'vue';
import AuraComponents from '@aura-vue/components';

const app = createApp(App);
app.use(AuraComponents);
```

```ts
// 按需引入
import { Button, Input } from '@aura-vue/components';
```

## 样式引入

```ts
// 全量样式（产物 CSS）
import '@aura-vue/components/style.css';
```

按需引入样式走源码路径：`import '@aura-vue/components/src/switch/style/index.less'`（需要构建链支持 Less）。暗色主题：在根元素加 `html.dark`，组件的暗色令牌自动生效。

## 组件清单

| 类别     | 组件                                                                                          |
| -------- | --------------------------------------------------------------------------------------------- |
| 通用     | Button / Typography / Icon（见 @aura-vue/icons）                                              |
| 布局     | Divider / Space / Skeleton                                                                    |
| 导航     | Steps / Segmented / Tabs / Breadcrumb / Tree / Menu                                           |
| 数据录入 | Form / FormItem / Input / Textarea / Checkbox / Radio / RadioGroup / Select / Switch / Upload |
| 反馈     | Modal / Drawer / Alert / Message / Spin / Empty / Tooltip / Popover / Progress                |

## 文档

- 文档站：<https://asbeforelandy.github.io/aura-vue/>
- 仓库：<https://github.com/AsBeforeLandy/aura-vue>

## 版本策略

- `latest` dist-tag：稳定版本，正常安装即可（当前 `0.5.0`）
- **1.0-beta**：`pnpm add @aura-vue/components@beta`（`1.0.0-beta.x`）

1.0-beta 期间**既有公共 API（导出 / props / emits / slots / CSS 类名）冻结、不引入破坏性变更**——
只修缺陷、完善文档与类型；**新增组件与导出允许并随 beta 版本发布**；退出 beta 后的 `1.0.0` 与最后一版 beta 保持兼容。

版本号与变更详情见各版本 CHANGELOG，破坏性变更会在 changeset 中以 `!` 标注。

## License

MIT
