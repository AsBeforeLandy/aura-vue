#!/usr/bin/env node
/**
 * 构建后处理：对产物 JS 执行 esbuild minify。
 *
 * ## 为什么需要
 *
 * Vite 6 的 lib + `preserveModules` 组合下，`build.minify`（esbuild /
 * terser）**均不会执行**——产物保留 JSDoc 注释、缩进与换行
 * （变量名 mangle 是 Rollup 的冲突重命名，不是压缩器）。
 * 实测 0.3.0 的 components 产物因此多出 ~9.6 kB brotli（42.56 → 32.93）。
 *
 * 这里在产物层面补一刀：`transformSync({ minify: true })` 逐文件压缩。
 * 逐文件 transform 不动模块结构（preserveModules 的目录形态、
 * ESM import/export、`<Name>.vue.js` 与 `.vue.d.ts` 的对应关系全部保持），
 * 因此 attw / api-surface / smoke / tree-shaking 语义不受影响。
 *
 * ## 参数
 *
 * - `charset: 'utf8'`：产物里的中文（aria-label 等）保持原样，
 *   避免 ASCII 逃生序列膨胀且中文 brotli 压缩率更好；
 * - `legalComments: 'none'`：库产物不保留法律注释（License 在 package.json）；
 * - 不开 mangleProps：压缩顶层标识符会破坏 ESM 导出契约。
 *
 * 用法：由各包的 `build` 脚本在 postbuild-dts 之后调用（工作目录 = 包根目录）。
 */

import {
  existsSync,
  readdirSync,
  readFileSync,
  statSync,
  writeFileSync,
} from 'node:fs';
import { join } from 'node:path';
import esbuild from 'esbuild';

const pkgDir = process.cwd();
const distDir = join(pkgDir, 'dist');

if (!existsSync(distDir)) {
  console.error(
    `postbuild-minify — 未找到产物目录 ${distDir}，请先执行 vite build`,
  );
  process.exit(1);
}

const files = [];
(function walk(dir) {
  for (const f of readdirSync(dir)) {
    const p = join(dir, f);
    if (statSync(p).isDirectory()) walk(p);
    else if (f.endsWith('.js')) files.push(p);
  }
})(distDir);

let before = 0;
let after = 0;

for (const file of files) {
  const src = readFileSync(file, 'utf8');
  before += Buffer.byteLength(src);

  const { code } = esbuild.transformSync(src, {
    minify: true,
    legalComments: 'none',
    charset: 'utf8',
  });

  after += Buffer.byteLength(code);
  writeFileSync(file, code);
}

const fmt = (n) => `${(n / 1024).toFixed(2)} kB`;
const pct = before > 0 ? Math.round(((before - after) / before) * 100) : 0;
console.log(
  `postbuild-minify — 压缩 ${files.length} 个 JS：` +
    `${fmt(before)} → ${fmt(after)}（-${pct}%）`,
);
