# @aura-vue/components

## 1.0.0-beta.1

### Minor Changes

- 834e283: **新增 Menu 导航菜单**：`items` 数据驱动的导航菜单，支持 `vertical` / `horizontal` / `inline` 三种布局与 `collapsible` 折叠态（折叠 56px、图标栏 + 视觉 tooltip）。完整的 WAI-ARIA `menu` / `menuitem` 语义、每层独立 roving tabindex、方向键 / Home / End / Escape / Tab 键盘导航；弹层模式同级互斥（`openKeys` 恒为链）、inline 同级可多开；`selectedKey` / `openKeys` / `collapsed` 三路双轨受控（`v-model:selectedKey` / `v-model:openKeys` / `v-model:collapsed`）。

  新增两个基础令牌（亮暗成对）：`--aura-shadow-popup`（浮层阴影，暗色加深至 0.5）与 `--aura-color-primary-text`（选中文字色，暗色 `#a78bfa`）。存量组件中的字面量阴影**不迁移**（暗色观感会变，单列后续打磨项）。

  同步：`size-limit` 预算上调（components 实测 53.17 kB brotli，上限 49 → 56 kB）；文档站新增 Menu 页与 5 个 demo；beta 期 API 冻结口径更新为「既有公共 API 冻结、允许新增组件与导出」。

## 1.0.0-beta.0

### Major Changes

- a48fcfb: **`@aura-vue/components` 进入 1.0-beta**：40 个基础组件达到 API 稳定线。

  - 公共 API（导出 / props / emits / slots / CSS 类名）**冻结**——beta 期只修缺陷、完善文档与类型，不引入破坏性变更
  - 退出 beta 发布的 `1.0.0` 与最后一个 beta 版本保持兼容
  - 通过 `beta` dist-tag 安装试用：`pnpm add @aura-vue/components@beta`（`latest` 仍指向 `0.5.0` 正式版）

## 0.5.0

### Minor Changes

- b8bf09f: 新增第九批组件：**Avatar 头像（+ AvatarGroup 头像组）**、**Badge 徽标（+ BadgeRibbon 飘带）**、**Card 卡片（+ CardMeta / CardGrid / tabs 模式）**、**Result 结果页**、**Rate 评分（role="slider"）**。

  ### 组件亮点
  - **Avatar / AvatarGroup**：img alt 传播 + onError 移除回退（无内容时根 aria-label 兜底「头像」）、数字 size 字号 clamp、叠层 -8px + 2px 环 + 「+N」尾项（aria「另有 N 位」）
  - **Badge / BadgeRibbon**：count 归一化（溢出「99+」但 aria 用真实值「120 条未读」）、dot/status 五色（processing 脉冲环 + reduced-motion 显式关）、数字变化 pop、Ribbon 右上悬空直带
  - **Card**：variant default/outlined/elevated（`glass` 不支持→按 default 渲染 + dev warn；elevated 暗色改边框 fallback）、loading 骨架（aria-busy）、hoverable 纯视觉（不造假按钮语义）、**tabs 模式完整 WAI-ARIA**（roving tabindex + ←→ 循环跳禁用 + Home/End）、CardMeta / CardGrid 分隔线
  - **Result**：四型柔底圆环 + 404/403/500 纯数字字形（装饰 aria-hidden）、title 真实 heading（titleLevel 1-6）
  - **Rate**：**`role="slider"` 单 tab stop 复合控件**——aria-valuenow/valuemin/valuemax/valuetext（「4.5 星」/「未评分」）、step 对齐数学（allowHalf 0.5，toFixed(1) 防浮点尾）、半星双层 + clip-path 左半、hover 预览不污染 aria、FormItem 接线（GROUP_CONTROL_FLAG）

  ### 设计令牌

  新增 3 个十六进制柔和表面令牌（亮暗成对，与既有 rgba 旧名并存不改）：`--aura-color-success-soft` / `--aura-color-warning-soft` / `--aura-color-danger-soft`（Result 图标圆底）。

  ### 体积预算

  size-limit components 38 → **49 kB**：本批实测 47.01 kB（五组新增 8.89 kB——Avatar 1.88 / Badge 1.61 / Card 2.55 / Result 0.93 / Rate 1.93，每组含 2-3 个子组件）。

## 0.4.0

### Minor Changes

- 2e37015: 新增第八批组件：**CheckboxGroup 多选组**（options / 插槽双模式、内置 checkAll 半选派生、组级 Form 校验接线）、**Pagination 分页器**（首尾常驻 ±2 折叠窗口、sizeChanger / quickJumper / simple 模式、pageSize 变化自动 clamp 页码）。

  ### Checkbox 向后兼容增强

  Checkbox 新增 `value` prop 支持**组模式**：组树内带 value 的 Checkbox 由组值（数组）驱动；value 缺失的 Checkbox（如组内置 check-all）按独立模式运行。独立使用行为完全不变（15 条既有用例回归全绿）。组树内的子项不再输出 aria-invalid/aria-describedby（组容器统一接线）。

  ### Select 附带能力

  Select 新增 `size: 'sm' | 'middle'` 尺寸档位（28px / 12px 字号紧凑档）与 `ariaLabel` prop（精确指向触发按钮——组件根节点是 wrapper div，透传 attributes 落不到触发器上）。

  ### Pagination 无障碍

  `<nav aria-label="分页">` + 页码 `ul > li > button`（保留列表语义）；页码 `aria-label="第 N 页"`、`aria-current="page"` 仅当前页输出；省略号 aria-hidden；jumper 为原生 text input，超范围自动 clamp 提交并经 `aria-live="polite"` 播报，非法输入复位不提交。

  ### 体积预算

  size-limit components 36 → 38 kB：本批实测 37.59 kB（Pagination 为本库最大单组件：折叠窗口数学 + 双受控槽 + jumper/live region）。

## 0.3.1

### Patch Changes

- 510a809: 修复产物未被压缩的问题：Vite 6 的 lib + `preserveModules` 组合下 `build.minify`（esbuild / terser）均不执行，产物一直带着 JSDoc 注释、缩进与换行发布。新增构建后处理 `postbuild-minify`（esbuild 逐文件 `transformSync({ minify: true, charset: 'utf8' })`），模块结构、文件命名、ESM 导出契约完全不变。

  体积收益（brotli，size-limit 口径）：

  - `@aura-vue/components`：43.59 → **33.59 kB**（-23%），size-limit 预算 44 → 36 kB
  - `@aura-vue/business`：30.24 → **25.55 kB**（-16%），size-limit 预算 32 → 28 kB

  对使用方零影响：API 表面未变（api-surface 快照一致）、类型解析不变（attw 通过）、按需 tree-shaking 语义不变（仅文件内压缩，目录形态保持）。

## 0.3.0

### Minor Changes

- c3e9eb2: 新增第七批表单组件：**Checkbox 多选框**（半选 indeterminate / 双轨 / Form 接线）、**Radio + RadioGroup 单选框**（roving tabindex 键盘导航 / 组级与单项禁用 / name 互斥兜底）、**Textarea 多行输入**（原生 maxlength 截断 / 字数统计与达上限播报 / autoSize / 与 Input 同构 IME 守卫）。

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

## 0.2.2

### Patch Changes

- 65e79b5: engines 收紧到 `>=24`

  Node 20 与 22 分别于 2026-04 到达维护终点（EOL），而 CI 的全量门禁
  只在 Node 24 上验证——engines 声明的「支持 20 / 22」从未被实测覆盖。
  按「只声明实测过的版本」原则统一收紧到 `>=24`（Node 24 为当前
  Active LTS），同时 CI 工作流的 Node 版本与发布环境完成对齐。

  pdfjs-dist@6 的 Node 22+ 要求随之被 `>=24` 自然覆盖。

## 0.2.1

### Patch Changes

- b5f6ac2: 发布认证迁移至 OIDC（Trusted Publishing）

  发布链路的 npm 认证从 bypass-2FA token 切换为 GitHub OIDC（Trusted
  Publishing）：Release 工作流改用 Node 24（npm ≥ 11.5.1 是 OIDC 硬性前提），
  不再配置 NPM_TOKEN / NODE_AUTH_TOKEN。包内容本身无变化——这是 npm
  2027 年 1 月取消 bypass-2FA token 直接发布能力前的适配。

## 0.2.0

### Minor Changes

- e39768e: 建立工程化门禁基线：lint / format / typecheck / 覆盖率阈值 / 产物冒烟测试

  ### 新增
  - `@aura-vue/components` 补 `install` 插件与 `components` 清单，与 `@aura-vue/business` 的
    `AuraBusiness` 对齐（两个包现在都支持 `app.use()` 全量注册）。
  - `scripts/smoke.mjs` 产物冒烟测试：校验 exports 目标存在、产物无 alias 泄漏、
    裸包名依赖已声明、文档引用的包内路径确实被 exports 暴露。
  - 覆盖率阈值门禁（阈值取当前实测值 -3~4pt，用于防回退）。
  - 包体积预算（size-limit）。

  ### 修复
  - **发布阻断**：`exports` 原先声明 `"./src/*"` 但 `files` 只含 `dist`，
    发布后任何源码子路径导入都会 404。现收窄为只导出样式路径
    （`./src/style/*`、`./src/*/style/*`），并把对应目录加入 `files`。
  - **发布阻断**：`@aura-vue/business` 产物残留裸引用 `@aura-vue/shared`，
    而后者以 TS 源码为入口，使用方安装后无法加载。现改为内联，
    与 `@aura-vue/components` 行为一致。
  - 移除 `@aura-vue/business` 未使用的 `@aura-vue/components` 依赖（幽灵依赖）。
  - 文档中 `@aura-vue/components/dist/style.css` 改为 `@aura-vue/components/style.css`
    （前者不在 exports 映射内，照抄必然 Module not found）。
  - 上游 `v-html` 加安全说明注释；`render-control` / `Select` 中的三元表达式
    语句改为 if/else。

  ### 工程化
  - 新增 ESLint 9 flat config、Prettier、EditorConfig、Husky（pre-commit + commit-msg）、
    commitlint、`.nvmrc`、根 LICENSE。
  - CI 门禁扩展为 Lint / Format check / Typecheck / Coverage / Build / Size / Smoke / Docs。

- e07429c: 新增第五批组件：Tabs / Drawer / Breadcrumb，基础组件扩至 23 个

  ### 新组件
  - **Tabs 标签页**：完整 WAI-ARIA tabs 模式（tablist / tab / tabpanel，
    aria-selected + aria-controls / aria-labelledby 双向关联）；双轨受控
    （复用 useControllable，非受控默认选中**第一个可用项**）；roving tabindex +
    左右方向键在可用项之间循环（跳过禁用项）。面板从具名插槽 `panel-<value>`
    取内容、只渲染激活项（懒渲染），无对应插槽的标签退化为纯导航 tab。
  - **Drawer 抽屉**：`role="dialog"` + `aria-modal`，与 Modal 共享同一套焦点
    管理（useDialogBehavior）；right / bottom 两个贴边方向（滑动进场），
    `size` 在 right 时为宽度、bottom 时为高度；footer 插槽放动作区。
  - **Breadcrumb 面包屑**：nav + ol 语义；末项自动视为当前页（非链接 +
    `aria-current="page"`）；中间节点提供 `to` 才渲染为链接；分隔符画在
    伪元素上。

  ### 架构
  - **抽取 `useDialogBehavior` 组合式**（焦点陷阱、焦点接管与归还、Esc 关闭），
    Modal 重构为复用，Drawer 直接受益——两套弹层不再各维护 ~100 行焦点逻辑。
    Modal 24 个既有用例全部通过（回归网）。
  - 组合式顺带修复一个边缘语义：**挂载即打开**的弹层此前不会接管焦点
    （watch 无 immediate，Modal 的用例都是先挂载后置 true，掩盖了这条路径）；
    并修正「焦点归还到 body」的无效归还（初始态焦点不算用户焦点）。
  - Segmented / Tabs 同源坑再次出现：模板绑定必须用带「默认选中第一项」
    回退的 fallbackValue 而非裸 value——本批在 Tabs 上第二次踩到，
    已在两个组件源码注释中标警示。

  ### 体积预算
  - components 全量 esm：20 组件 25.24 kB → 23 组件 29.05 kB，预算 28 → 32 kB。

- 72b6006: 新增第一批轻量组件：Divider / Space / Tag / Typography

  ### 新组件
  - **Divider 分割线**：水平 / 垂直方向、虚线、文字三档位置（left / center / right）。
    带文字时线条由伪元素绘制；垂直方向不渲染文字。带 `role="separator"` 语义。
  - **Space 间距**：横向 / 纵向排列，三档间距（small 8 / middle 12 / large 16，走间距令牌）
    或像素值；支持换行（行间距与列间距同档）与对齐覆盖。
  - **Tag 标签**：五种语义色（primary / success / warning / danger / info，info 为中性灰），
    浅底深字组合；`closable` 显示原生关闭按钮（可键盘触发），
    显隐双轨受控（`v-model:visible` / `default-visible`）。
  - **Typography 排版**：`level` 渲染 h1~h4（超出范围安全回落为段落），
    `type` 语义色，`strong` / `underline` / `delete` 行内强调（可组合）。

  ### 设计令牌与工具
  - 新增间距令牌 `--aura-space-small/middle/large`（8 / 12 / 16px，与按钮设计规范的
    「相邻间距 12px」对齐）。
  - 新增语义色的柔和表面与文字级变体令牌（`--aura-success-soft` 等 +
    `--aura-color-*-strong`）：12px 小字直接用主色对比度不足，加深一档保证可读；
    亮暗两套都在 `base.less` 集中维护。
  - `@aura-vue/shared` 新增 `pickPresetClass(value, presets, prefix)`：联合类型的
    档位 prop（type / size / align）在运行时收到非法值时不再产生垃圾类名，
    安静回落到组件默认外观。

  ### 升级注意
  - 若你依赖「非法枚举值会产生类名」的行为（不应有人依赖），现在会得到空类名。
  - 语义色标签的文字色改为 `-strong` 变体；若你基于旧色值做过覆盖，需要同步。

- 1cdd2b4: 新增第四批组件：Steps / Segmented / Skeleton，基础组件扩至 20 个

  ### 新组件
  - **Steps 步骤条**：`items`（title / description）+ `current` + `status`
    （process / error）。ol / li 有序列表承载语义，当前项 `aria-current="step"`；
    完成项圆圈变对勾；`current` 越界钳位推断（-1 全部等待，length 全部完成）。
  - **Segmented 分段控制器**：字符串 / 对象两种选项形态；双轨受控
    （`v-model` / `default-value`，复用 useControllable；非受控时默认选中第一项）；
    radiogroup + radio 语义，roving tabindex + 左右方向键循环切换；
    初始值在 setup 时取一次，动态改 options 需用受控模式（文档已标注）。
  - **Skeleton 骨架屏**：`loading` 双态（true 骨架占位 / false 渲染插槽）；
    avatar / title / rows 组合，末行短一截模拟段落收尾；`aria-busy` +
    骨架块 aria-hidden；呼吸脉冲走新增的 `--aura-duration-slow` 令牌，
    reduced-motion 下自动静止（与 spin 的「放慢不归零」策略区分）。

  ### 设计令牌
  - 新增 `--aura-duration-slow: 1.5s`（循环装饰动画用）；
    reduced-motion 下归零——base.less 注释同步更新了「循环动画分两类」的
    策略说明：加载指示器放慢不归零，装饰脉冲直接归零。

  ### 体积预算
  - components 全量 esm：17 组件 21.95 kB → 20 组件 25.24 kB，预算 25 → 28 kB。

- 2a14d72: Modal 补齐焦点管理，并修复三项发版配置

  ### @aura-vue/components — Modal 无障碍（minor）

  按 WAI-ARIA dialog 模式补齐了此前缺失的焦点管理：

  - **打开时聚焦面板**：面板加了 `tabindex="-1"`，聚焦后读屏会先播报对话框与其名称，
    而不是一上来先读到一个按钮。
  - **Tab 焦点陷阱**：`Tab` / `Shift+Tab` 在弹窗内循环，不会跑到弹窗背后的页面内容；
    若焦点已在弹窗外（例如用户点了浏览器地址栏再回来），下一次 `Tab` 会把它拉回弹窗。
    弹窗内没有任何可聚焦元素时，焦点按在面板上而不是漏出去。
  - **关闭后归还焦点**：恢复到打开前的元素；组件在打开状态下被卸载时同样归还，
    避免焦点落到 `body`。
  - 新增 `aria-label`（取 `title`），关闭控件由 `span[role="button"]`
    改为**原生 `<button>`**——原生元素自带可聚焦性、Enter/Space 激活与焦点环，
    无需再手工补 `tabindex` 与键盘处理。类名不变，样式选择器不受影响。

  :::tip 升级注意
  若你自定义了 `.aura-modal-close` 的样式，它现在作用在原生 `button` 上，
  可能需要补 `border: 0; background: none` 之类的重置。
  :::

  ### 发版配置（两个包）
  - 补 `publishConfig.access = "public"`：两个包都是作用域包，
    npm 默认按 restricted 处理，**免费账号发布会直接 402 失败**。
  - 补 `engines`，与 CI / `.nvmrc` 对齐。
  - 补包级 `prepublishOnly`：此前只有根级，从包目录直接发布时不会构建，
    可能发出一个没有 `dist` 的包。

  ### 仓库工程化（不影响包产物）
  - `Release` 工作流补 `permissions`（`contents` / `pull-requests` / `id-token`）：
    changesets/action 需要写权限才能提交 version commit、创建 Version Packages PR 并打 tag，
    缺失时会静默失败。同时开启 npm provenance。
  - 发布前改为复用单步 `pnpm verify`，避免与 CI 各维护一份步骤清单而漂移。
  - 新增 `scripts/api-surface.mjs` 公开 API 表面快照校验：
    从构建产物提取导出名 / props 类型与默认值 / emits，与仓库快照比对，
    把「改 prop 名、删导出」这类编译期无感的破坏性变更变成显式动作。

- 2e803d7: 适配系统的「减少动态效果」偏好（prefers-reduced-motion）

  ### 变化
  - 新增动效令牌：`--aura-duration-fast` / `--aura-duration-base` / `--aura-easing` /
    `--aura-spin-duration`。全部过渡时长不再写死在组件样式里，而是从令牌取值。
    （此前 `--aura-easing` 被三处样式引用但从未定义，一直走的是 `ease` 兜底，现已补上。）
  - `prefers-reduced-motion: reduce` 时：
    - **过渡归零**——进出场、hover、展开收起这类纯装饰性动效取消，变化立刻生效；
    - **loading 旋转放缓为 2.4s 而不是停止**——它承载「正在处理中」的状态信息，
      冻结会被理解成界面卡死。

  ### 升级注意
  - 若你在自己的样式里覆盖过 `--aura-easing`，现在它会真正生效（此前被 `ease` 兜底盖住）。
  - 组件样式里的过渡时长一律走令牌；如果你 fork 过组件样式并写了固定时长，
    建议同样改为引用令牌，以保持行为一致。
  - 令牌只在 `@media (prefers-reduced-motion: reduce)` 下被覆盖，
    采用 `:root` 覆盖自定义属性的方式，**不会**用 `* { transition: none !important }`
    这类通配禁用——那会连消费方自己的过渡一起干掉。

- ca1d5db: 新增第二批组件：Alert / Spin / Empty / Tooltip，基础组件扩至 14 个

  ### 新组件
  - **Alert 提醒**：四种语义色（与 Tag 同源的柔和表面 + 加深文字组合），
    `title` / `show-icon` / `closable`；显隐双轨受控（`v-model:visible`）。
    根节点带 `role="alert"`，图标内联 SVG（组件包不依赖 EP，也没有图标依赖），
    warning 用三角底形区分。
  - **Spin 加载中**：三档尺寸；`role="status"` + `aria-live="polite"`，
    旋转对读屏隐藏、信息由 tip 文案承载；`spinning=false` 不渲染任何内容。
    keyframes 定义在组件自身样式内，不依赖 Button 的样式文件。
  - **Empty 空状态**：内联 SVG 占位图（描边走令牌，暗色可用）、
    默认文案「暂无数据」、`default` 插槽放主动作按钮。
  - **Tooltip 文字提示**：**自研实现**（组件包约束不得依赖 element-plus）。
    Teleport 到 body + `position: fixed` 定位；定位只用触发元素的视口矩形、
    浮层尺寸交给 transform（免测量），hover 与 focus 双触发、Escape 关闭、
    打开期间跟踪滚动（capture）与窗口缩放；`aria-describedby` 指向
    `role="tooltip"` 浮层。已知限制：不做视口边缘翻转（文档页已标注）。

  ### 设计令牌
  - 新增反色表面令牌 `--aura-inverse-bg` / `--aura-inverse-text`（深底浅字浮层用，
    亮暗主题下都保持深色以与内容形成反差）。

  ### 体积预算
  - components 全量 esm：10 组件 13.04 kB → 14 组件 17.59 kB，预算 15 → 20 kB
    （口径：单组件约 1.2 kB brotli，属组件库正常密度）。

  ### 升级注意
  - `visible` 双轨组件（Alert / Tag）的非受控初始属性名为 `default-visible`。

- ef4f6c8: 新增第六批组件：Collapse / Tree / Upload，基础组件扩至 26 个

  ### 新组件
  - **Collapse 折叠面板**：Collapse + CollapseItem 组合（provide/inject 传递
    展开上下文）；`v-model` 绑定展开项 value 数组，accordion 手风琴模式；
    标题行原生 button（aria-expanded + aria-controls），面板 region 双向关联；
    展开动画用 `grid-template-rows: 0fr → 1fr`（纯 CSS 免测量），内容
    v-show 保持挂载不销毁。
  - **Tree 树形控件**：内部 TreeItem 递归渲染；选中双轨受控
    （useControllable）；展开集合内部自持（defaultExpandedKeys / expandAll）；
    role=tree/treeitem/group + aria-level/expanded/selected；
    点击有子节点的节点顺带切换展开；方向键树导航留作后续（文档已标注）。
  - **Upload 上传**：fileList 双轨受控（v-model:file-list，内联实现——
    属性名不同构于 useControllable）；三种上传方式：action（内置 XHR，
    upload.onprogress 进度）/ customRequest 逃生舱 / autoUpload=false 只进列表；
    beforeUpload 业务校验（同步或 Promise）；drag 拖拽区；文件四态
    ready / uploading / success / danger；文件输入裁剪隐藏 + aria-hidden，
    可访问触发点是「选择文件」按钮。

  ### 架构与测试基建
  - XHR 上传与 formatSize 纯逻辑抽 `upload/utils.ts`（不依赖 Vue 响应式）。
  - upload 测试伪造最小 FileList（happy-dom 无法构造）+ File 构造器，
    customRequest 同步回调消除计时不确定性。
  - 回归记录：happy-dom 的 `checkVisibility` 是恒真桩——**isVisible() 对
    v-show 的 display:none 误报可见**，此类断言改查 inline style。
  - Upload 测试回调参数显式标注 `Parameters<UploadRequest>[0]`
    （mount props 无类型推断，隐式 any 会被 typecheck 拦下）。

  ### 体积预算
  - components 全量 esm：23 组件 29.05 kB → 26 组件 36.06 kB，预算 32 → 38 kB
    （约 1.4 kB/组件，按需导入不构成消费方负担）。

- 499ea59: 新增第三批组件：Message / Popover / Progress，基础组件扩至 17 个

  ### 新组件
  - **Message 全局消息**：命令式 API（`Message.success('已保存')` 等，不是组件、
    不进全量注册清单）。共享顶部容器随最后一条消息移除；默认 3s 自动关闭，
    `duration: 0` 不自动关（配合 `closable`），返回 `MessageHandle.close()` 可提前
    手动收掉；`role="alert"` 语义；SSR 环境静默降级不抛错。
  - **Popover 弹出框**：点击触发的可交互浮层（title / content / footer 插槽），
    面板 `role="dialog"` + `aria-modal="false"` 非模态语义；触发元素带
    `aria-expanded` / `aria-controls`；点击外部与 Escape 关闭（open 期间挂监听、
    卸载时兜底清理）；定位复用 Tooltip 的组合式。已知限制：不做视口边缘翻转。
  - **Progress 进度条**：`percent` 越界钳位到 0~100；三态配色；`role="progressbar"`
    - 完整 `aria-valuenow/min/max`，`label` 提供可访问名称；宽度过渡走令牌。

  ### 架构与修复
  - **抽取 `use-overlay-position` 组合式**：浮层定位（触发元素视口矩形 +
    打开期间跟踪滚动/缩放 + 关闭即解绑）收敛到一处，Tooltip / Popover 共用。
  - **修复 Tooltip 的真 bug**：触发元素从未绑定 `ref`，`update()` 拿不到矩形
    静默早退，浮层一直没有任何定位坐标（fixed 无坐标 = 停在视口左上角）。
    单测因不断言定位而全绿，已补定位断言兜底。
  - **修复 Alert 的图标路径重复**：形状数据抽到内部模块 `_internal/semantic-icon`，
    Alert / Message 共用，避免两处各写一份后悄悄走样。
  - **修复 smoke 的裸依赖扫描假阳性**：d.ts 的 JSDoc 使用示例（如
    `import { Message } from '@aura-vue/components'`）会被当成未声明的裸依赖误报；
    扫描前先剥块注释与行首行注释。

  ### 体积预算
  - components 全量 esm：14 组件 17.59 kB → 17 组件 21.95 kB，预算 20 → 25 kB。

### Patch Changes

- 9374033: 修复发布包的类型解析问题，并让文档站按需加载 Element Plus

  ### 修复（影响发布包）
  - **`.vue.d.ts` 与 `.vue.js` 文件名对不上**：原先 `cleanVueFileName: true` 会把
    声明文件重命名为 `Button.d.ts`，而 JS 产物是 `Button.vue.js`。
    `moduleResolution` 为 `node16` / `nodenext` 的消费方因此完全拿不到类型
    （静默退化为 `any`）。现改为保持 `Button.vue.d.ts`，与 JS 一一对应。
  - **声明文件里混进不可移植的类型引用**：`lodash-unified` 的类型引用曾被写成
    `import('../node_modules/lodash-unified/type.d.ts')`，该路径在消费方机器上必然不存在。
    现在由 `scripts/postbuild-dts.mjs` 收敛回裸包名，并把 `lodash-unified` 移入
    `dependencies` 以保证可解析。
  - 声明文件里的相对引用统一补全扩展名（`./button` → `./button/index.js`），
    使其在 `node16` 解析下可用。

  :::tip 效果
  `@arethetypeswrong/cli` 现在对两个包在 `node16 (from ESM)` 与 `bundler`
  两种模式下都判定为 🟢（此前是解析错误）。
  :::

  ### 文档站
  - Element Plus 改为**按需引入样式**（不再引 `element-plus/dist/index.css` 全量）：
    聚合 CSS 从 489 KB 降到 331 KB（gzip 71 → 49 KB）。
  - 修复主题入口为取两个注入 key 而引入 EP 根 barrel 的问题——它导致 Element Plus
    被打进首屏 chunk。改走 `element-plus/es/hooks/*` 深路径后，EP 组件只被
    用到它们的 demo 页懒加载：**首屏 JS 从约 415 KB 降到约 134 KB（gzip）**，
    指南页与首页完全不再加载 EP。构建的 chunk 体积告警随之自然消失
    （不是靠调高阈值掩盖）。
