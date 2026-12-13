---
'@aura-vue/components': minor
---

新增第八批组件：**CheckboxGroup 多选组**（options / 插槽双模式、内置 checkAll 半选派生、组级 Form 校验接线）、**Pagination 分页器**（首尾常驻 ±2 折叠窗口、sizeChanger / quickJumper / simple 模式、pageSize 变化自动 clamp 页码）。

### Checkbox 向后兼容增强

Checkbox 新增 `value` prop 支持**组模式**：组树内带 value 的 Checkbox 由组值（数组）驱动；value 缺失的 Checkbox（如组内置 check-all）按独立模式运行。独立使用行为完全不变（15 条既有用例回归全绿）。组树内的子项不再输出 aria-invalid/aria-describedby（组容器统一接线）。

### Select 附带能力

Select 新增 `size: 'sm' | 'middle'` 尺寸档位（28px / 12px 字号紧凑档）与 `ariaLabel` prop（精确指向触发按钮——组件根节点是 wrapper div，透传 attributes 落不到触发器上）。

### Pagination 无障碍

`<nav aria-label="分页">` + 页码 `ul > li > button`（保留列表语义）；页码 `aria-label="第 N 页"`、`aria-current="page"` 仅当前页输出；省略号 aria-hidden；jumper 为原生 text input，超范围自动 clamp 提交并经 `aria-live="polite"` 播报，非法输入复位不提交。

### 体积预算

size-limit components 36 → 38 kB：本批实测 37.59 kB（Pagination 为本库最大单组件：折叠窗口数学 + 双受控槽 + jumper/live region）。
