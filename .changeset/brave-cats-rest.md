---
'@aura-vue/business': patch
---

**ProTable 分页样式对齐 Aura Pagination**：修掉分页器切换（6b25a73）后遗留的 `.el-pagination` 选择器——新 DOM 是 `.aura-pagination-*`，旧选择器不再命中导致分页换行、宿主列表样式收敛与窄屏隐藏规则全部失效。同步修复文档站样式清单（补入 pagination 等 9 个未引入组件样式）、ProTable E2E 分页断言，以及 smoke 对文档样式清单的兜底校验。
