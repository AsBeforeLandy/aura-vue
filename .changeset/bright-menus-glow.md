---
'@aura-vue/components': minor
---

**新增 Menu 导航菜单**：`items` 数据驱动的导航菜单，支持 `vertical` / `horizontal` / `inline` 三种布局与 `collapsible` 折叠态（折叠 56px、图标栏 + 视觉 tooltip）。完整的 WAI-ARIA `menu` / `menuitem` 语义、每层独立 roving tabindex、方向键 / Home / End / Escape / Tab 键盘导航；弹层模式同级互斥（`openKeys` 恒为链）、inline 同级可多开；`selectedKey` / `openKeys` / `collapsed` 三路双轨受控（`v-model:selectedKey` / `v-model:openKeys` / `v-model:collapsed`）。

新增两个基础令牌（亮暗成对）：`--aura-shadow-popup`（浮层阴影，暗色加深至 0.5）与 `--aura-color-primary-text`（选中文字色，暗色 `#a78bfa`）。存量组件中的字面量阴影**不迁移**（暗色观感会变，单列后续打磨项）。

同步：`size-limit` 预算上调（components 实测 53.17 kB brotli，上限 49 → 56 kB）；文档站新增 Menu 页与 5 个 demo；beta 期 API 冻结口径更新为「既有公共 API 冻结、允许新增组件与导出」。
