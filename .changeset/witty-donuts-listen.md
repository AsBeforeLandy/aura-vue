---
'@aura-vue/components': patch
'@aura-vue/business': patch
---

修复产物未被压缩的问题：Vite 6 的 lib + `preserveModules` 组合下 `build.minify`（esbuild / terser）均不执行，产物一直带着 JSDoc 注释、缩进与换行发布。新增构建后处理 `postbuild-minify`（esbuild 逐文件 `transformSync({ minify: true, charset: 'utf8' })`），模块结构、文件命名、ESM 导出契约完全不变。

体积收益（brotli，size-limit 口径）：

- `@aura-vue/components`：43.59 → **33.59 kB**（-23%），size-limit 预算 44 → 36 kB
- `@aura-vue/business`：30.24 → **25.55 kB**（-16%），size-limit 预算 32 → 28 kB

对使用方零影响：API 表面未变（api-surface 快照一致）、类型解析不变（attw 通过）、按需 tree-shaking 语义不变（仅文件内压缩，目录形态保持）。
