---
'@aura-vue/components': minor
---

新增第七批表单组件：**Checkbox 多选框**（半选 indeterminate / 双轨 / Form 接线）、**Radio + RadioGroup 单选框**（roving tabindex 键盘导航 / 组级与单项禁用 / name 互斥兜底）、**Textarea 多行输入**（原生 maxlength 截断 / 字数统计与达上限播报 / autoSize / 与 Input 同构 IME 守卫）。

三个组件均处于 FormItem 内时自动接入校验（aria-invalid / aria-describedby 接线）。

### FormItem 可访问性接线（配套改动）

- 校验错误节点获得稳定 id（`aura-form-item-error-${prop}`，无 prop 时回退 useId）
- 控件注入的校验钩子新增只读 `hasError` / `errorId`，控件据此输出 `aria-invalid` 与 `aria-describedby`（无错误时不输出属性）
- 组型控件（RadioGroup）处于 FormItem 内时，label 元素自动降级为 `span`（避免单个 `<label>` 包裹多个 radio 的无效 HTML），组标签语义由 radiogroup 的 aria-labelledby 承担

### Tree 键盘导航（增强）

按 WAI-ARIA treeview 模式实现方向键导航：↓/↑ 在可见节点间移动焦点（跳过禁用、末尾 clamp）、→ 展开/进入子级、← 折叠/回到父级、Enter/Space 选中；节点补齐 `aria-disabled`；roving tabindex 锚定（有选中 → 选中项 / 无选中 → 第一个可用项 / 全禁用 → 整组不可达）。

### 其他

- 新增 CSS 变量 `--aura-color-primary-hover`（亮 #8b5cf6 / 暗 #a78bfa），Checkbox/Radio hover 边框共用
- 新增工具类 `.aura-visually-hidden`（视觉隐藏、保留读屏与焦点语义）
- 新增 README（包简介 / 安装 / 样式引入 / 组件清单 / 版本策略）
- 体积预算 38 → 44 kB brotli：实测 29 组件 41.92 kB，preserveModules 口径下约 1.45 kB/组件，与既往密度一致，预算随组件数线性扩展
