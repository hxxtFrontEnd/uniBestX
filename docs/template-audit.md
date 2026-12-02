# T0 模板现状审计报告（Template Audit）

> 审计对象：`apps/uniBestX`  
> 审计阶段：T0（只读分析，未修改任何源码）  
> 审计时间：2026-12-01  

---

## 1. Git 基线与仓库状态

| 检查项 | 实测结果 | 备注 |
| :--- | :--- | :--- |
| 当前分支 | `main` | 与 `origin/main` 同步 |
| 基线 Commit SHA | `d34d1710fa86ac8139f71d4ebd6e6a9e8ace38a6` | 最近 5 条提交均为 `feat: 添加自定义toast` |
| 工作区状态 | `clean — nothing to commit` | 无未提交修改或未跟踪文件 |
| 远端仓库 (`origin`) | `https://github.com/hxxtFrontEnd/uniBestX` | 与总控任务书提及的 `aimageheir/uniBestX` 存在组织名差异，已按本地实际 `origin` 记录 |
| Workspace 根目录 | `F:\project\hxxt-assessment` | 非 Git 仓库，`apps/uniBestX` 为独立 Git 仓库 |

---

## 2. 核心工程配置审计

### 2.1 `manifest.config.ts` 与 `manifest.json`
- **唯一真源**：`manifest.config.ts` 通过 `@uni-helper/vite-plugin-uni-manifest` 编译生成根目录 `manifest.json`（注意 `vite.config.ts` 注释指出 `manifest.json` 在进程启动时被 uni-app 读取并缓存，修改后需重新运行才会同步生效）。
- **uni-app X 与 Vapor 配置**：
  - `uni-app-x.vapor`: `true`
  - `uni-app-x.vapor-default-script-lang`: `"uts"` ⚠️（**T2 改造重点**：需改为 `"ts"` 以将默认页面脚本语言切换为 TypeScript）
  - `uni-app-x.vapor-render-target`: `"bytecode"`
  - `uni-app-x.styleIsolationVersion`: `"2"`
- **跨端硬编码风险**：
  - `app-harmony.distribute.signingConfigs.default` 中兜底路径硬编码为 macOS 路径（`/Users/chenqi/Library/Application Support/HBuilder X/...`）。
  - `.env` 中 `HBUILDERX_PLUGINS_PATH` 默认指向 macOS 路径（`/Applications/HBuilderX-Alpha.app/Contents/HBuilderX/plugins`），Windows 环境需在 `.env.local` 覆盖。

### 2.2 `pages.config.json` 与 `pages.json`
- 由 `plugins/vite-plugin-uni-pages.ts` 及其 3 个卫星插件（`sandbox`、`tabbar`、`route-table`）自动扫描 `src/pages` 与 `src/sub`（`subPackageMode: 'subdirs'`）合并生成 `pages.json`。
- 当前 `src/pages` 包含 5 个主包目录（`index`、`ai`、`basic`、`function`、`me`），`src/sub` 包含 30 个分包目录（其中绝大部分为框架/组件演示 Demo，如 `riceuiBasicDemo` 排除说明中提到但实际已无该目录，`echartsFunctionDemo`、`zpagingFunctionDemo`、`auth`、`privacy`、`webview` 等仍在列）。

### 2.3 `vite.config.ts`
- **HBuilderX 工程结构**：项目根目录即 `UNI_INPUT_DIR`（`App.uvue`、`main.uts`、`manifest.json`、`pages.json` 均在 `apps/uniBestX/` 根目录）。
- **自定义 Vite 插件体系**：共挂载 11 个自研插件（`plugins/` 目录），涵盖 Tab 页面补建、自动路由、分包切分、沙盒调试、TabBar 策略、虚拟路由表、支付宝 TabBar 补丁、HBuilderX Easycom 补丁、H5 预构建优化、HTML 标签转 uni 标签、布局与根节点注入、日志净化、编辑器版本对齐检查。
- **Tailwind CSS**：使用 `tailwindcss` v4.3.3 + `weapp-tailwindcss/vite`（`uniAppX` 预设，`rem2rpx: true`，`componentLocalStyles.enabled: true`）。

### 2.4 `tsconfig.json` 与 `tsconfig.typecheck.json`
- `strict: true`、`noImplicitThis: true`、`noEmit: true`、`allowArbitraryExtensions: true`、`allowImportingTsExtensions: true`。
- **关键现状**：由于 `src/` 下几乎全为 `.uts`（101 个）且已移除 `.d.uts.ts` 生成机制，`src/types/uts-shim.d.ts` 使用了全局通配 `declare module '*.uts';`。这导致所有 `.uts` 模块的导出在 `tsc` 侧退化为 `any`，且无法使用 `import type` 引入 `.uts` 中的类型。
- **T2 改造收益**：将业务逻辑与类型定义迁移至 `.ts` 后，可彻底消除 `declare module '*.uts'` 带来的 `any` 盲区，恢复真正的 TypeScript 端到端强类型检查。

---

## 3. Vapor / VDOM 双模式现状审计

尽管 `manifest.config.ts` 已开启 `vapor: true`，但模板内部仍保留了完整的 **Vapor / VDOM 双模式分支**：

| 位置 | 双模式/VDOM 残留表现 | T2 处理建议 |
| :--- | :--- | :--- |
| `src/store/index.uts` | 整文件 `// @ts-nocheck`，通过 `#ifdef VUE3-VAPOR \|\| H5 \|\| WEB \|\| MP` 与 `#ifndef ...` 在 `./vapor`（官方 Pinia）和 `./vdom`（`x-pinia-s`）间切换 | 转为 Vapor Only，移除 `vdom` 分支与 `@ts-nocheck` |
| `src/store/vdom/*` | 8 个 `.uts` 文件，基于 `x-pinia-s` 实现的 VDOM 版 Store | T2 评估后删除 |
| `uni_modules/x-pinia-s` | 仅服务于 VDOM 模式的 Pinia UTS 适配模块 | T2/T3 评估后移除 |
| `main.uts` | 第 30-42 行存在 `#ifdef APP-ANDROID && !VUE3-VAPOR` 的返回键 mixin | Vapor Only 模式下可移除 |
| `src/hooks/useBackPressExit.uts` | 第 72 行存在 `#ifdef APP-ANDROID && !VUE3-VAPOR` 的 `finishAffinity` 退出分支 | 核实 Vapor Android 退出行为后清理 |
| `src/tabbar/config.uts` | 注释中仍包含 iOS(VDOM) / Android(VDOM) 兼容性说明 | 更新为 Vapor Only 说明 |

---

## 4. `src/` 目录结构与脚本语言分布

- **`.uvue` 页面/组件脚本语言**：共 74 个 `.uvue` 文件（含 `App.uvue`），其中 **73 个**使用 `<script setup lang="uts">`，**0 个**使用 `<script setup lang="ts">`，1 个无 `<script>` 标签。
- **`.ts` 与 `.uts` 分布**：`src/` 下有 **101 个 `.uts` 文件**，而 `.ts` 文件仅 **7 个**（全部位于 `src/types/*.d.ts`）。另有 4 个 `.js` 文件位于 `src/sub/echartsFunctionDemo/components/e-chart/js/`。
- **业务与演示混杂**：`src/sub/` 包含 30 个子包，绝大多数为模板演示页（如 `bignumberFunctionDemo`、`cryptoFunctionDemo`、`limeColorFunctionDemo` 等）；`src/api/generated/` 包含餐饮/食安示例业务接口（`foodSampleReport`、`morningCheckReport` 等）。

---

## 5. UI 组件与插件现状

- `uni_modules/` 中当前共有 21 个模块，**未安装** `Wot UI X`（插件 ID `31015`），亦未安装 `Rice UI` 或其他通用 UI 组件库。
- 页面当前主要使用 uni-app X 原生内置组件（`view`、`text`、`image`、`scroll-view` 等）、`uni-icons`、`lime-icon` 及自研基础组件（`AppText`、`AppToast`、`NavBar`、`NestedScroll`、`TabbarMaskModal`）。
- 严格遵守 T0/T4 规范：在项目负责人手动导入 `Wot UI X` 前，不安装任何替代 UI 库。

---

## 6. 核心发现与 T1/T2 改造重点总结

1. **Vapor Only 尚未彻底**：`src/store/vdom/`、`x-pinia-s` 及部分 `!VUE3-VAPOR` 条件编译仍存在，`src/store/index.uts` 被迫整文件 `@ts-nocheck`。
2. **TypeScript 化几乎空白**：`vapor-default-script-lang` 仍为 `"uts"`，全部 73 个 `.uvue` 均使用 `lang="uts"`，业务层（API、Store、Router、HTTP、Utils、Config）100% 为 `.uts`，且因 `declare module '*.uts'` 导致 `tsc` 类型检查形同虚设。
3. **基础设施过重且与演示强耦合**：`src/sub/` 含 30 个 Demo 分包，`src/tabbar/` 包含 37 个文件（5 种策略模式），`uni_modules/` 含 21 个插件（含大量 Demo 依赖如 `xtf-charts`、`e-chart`、`lime-signature` 等），需要在 T1 制定清晰的保留/简化/删除清单。
4. **本地工具链尚未就绪**：当前 `apps/uniBestX/node_modules` 未安装，且 Windows 环境 PATH 中未检测到 HBuilderX `cli`，进入 T1/T2 验证前需完成依赖安装与环境变量对齐。
