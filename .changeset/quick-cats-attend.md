---
'@aura-vue/business': minor
---

ProTable 分页改用 **@aura-vue/components 的 Pagination**（此前为 Element Plus 的 ElPagination），减少 element-plus 侵入面，分页交互/样式与基础库统一（含条数选择器 Select 复用、快速跳转、pageSize 变更自动 clamp）。

- 新增 peerDependency：`@aura-vue/components`（与 vue / element-plus 同属运行时共享依赖，产物不内联打包）
- 「改变每页条数回到第一页」的既有交互保持不变（`page-change` 事件契约与 `request` 入参不变）
- `pagination` 关闭 / 无数据不渲染分页的既有边界不变；公开 API 表面零变化
