import { resolve } from 'node:path';
import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';
import dts from 'vite-plugin-dts';

export default defineConfig({
  plugins: [
    vue(),
    dts({
      tsconfigPath: './tsconfig.json',
      include: ['src'],
      // 与 @aura-vue/components 保持一致：保留 `.vue.d.ts` 文件名，
      // 使其与 Rollup 产出的 `Button.vue.js` 一一对应，
      // 否则 node16 / nodenext 解析下类型会失败（详见 components 的同名注释）。
      cleanVueFileName: false,
    }),
  ],
  build: {
    lib: {
      entry: resolve(__dirname, 'src/index.ts'),
      formats: ['es'],
      cssFileName: 'style',
    },
    cssCodeSplit: false,
    rollupOptions: {
      // 只外部化「与宿主应用共享同一实例」的包：vue 与 element-plus（均为 peerDependency）。
      //
      // 注意这里**没有**把 @aura-vue/shared 列为 external：
      //   1. @aura-vue/shared 当前以 TS 源码作为入口（main -> src/index.ts），
      //      外部化后产物会留下裸 `import ... from '@aura-vue/shared'`，
      //      使用方安装后无法加载 .ts，属于「发布即坏」；
      //   2. 它只有 prefixCls / classNames 两个纯函数，内联成本可忽略，
      //      内联后产物自包含，少一个运行时依赖。
      //   这与 @aura-vue/components 的行为保持一致（它同样内联了 shared）。
      external: [
        'vue',
        // 自家基础组件库与 vue / element-plus 同属运行时共享依赖：
        // 外部化后业务组件分页复用同一份 Pagination 实例与样式令牌，
        // 不内联重复打包（components 有 dist 产物，可安全 external）
        '@aura-vue/components',
        /^@aura-vue\/components\//,
        'element-plus',
        /^element-plus\//,
        '@element-plus/icons-vue',
        // pdfjs-dist 与 EP 同理是运行时依赖：外部化交由使用方打包器处理，
        // 否则动态 import 的 worker（1.5MB）会被 Rollup 拆进本包产物，
        // 既撑爆体积预算，也与「按需加载、绕开打包器」的设计意图相悖。
        'pdfjs-dist',
        /^pdfjs-dist\//,
      ],
      output: {
        preserveModules: true,
        preserveModulesRoot: 'src',
        entryFileNames: '[name].js',
      },
    },
  },
});
