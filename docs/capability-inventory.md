# T0 工程能力与工具链审计清单（Capability Inventory）

> 审计对象：`apps/uniBestX` 工具链、脚本、质量门禁、Agent Skill 与本地构建环境  
> 审计时间：2026-12-01  

---

## 1. 本地运行与编译环境现状

| 能力项 | 当前状态 | 实测详情 |
| :--- | :--- | :--- |
| Node.js | **可用** | `v24.15.0`（满足 `>=22.22.2`） |
| pnpm | **可用** | `12.11.2`（满足 `>=10.0.0`） |
| `node_modules` | **未安装** | `apps/uniBestX/node_modules` 不存在，需执行 `pnpm install` 后方可运行 lint / test / typecheck / build:h5 |
| HBuilderX CLI (`cli`) | **未就绪（PATH 未找到）** | `Get-Command cli` 为空；`C:\Program Files\HBuilderX` 与 `D:\HBuilderX` 不存在；`.env` 中 `HBUILDERX_PLUGINS_PATH` 为 macOS 路径 |
| Android / HarmonyOS 编译 | **未验证** | 依赖本地 HBuilderX 及对应 SDK/DevEco 环境，当前无法在终端直接触发原生构建 |
| H5 开发/构建 | **待安装依赖后验证** | `pnpm dev` / `pnpm build:h5` 前置挂有 `scripts/sync-hbuilderx.mjs --ensure` |

---

## 2. 脚本命令能力（`package.json` `scripts`）

- **开发与预览**：`dev` / `dev:web` / `dev:mock` / `dev:vconsole` / `dev:mp-weixin` / `dev:mp-alipay` / `dev:app-android` / `dev:app-harmony` / `dev:app-ios`
- **构建与分析**：`build:h5` / `build:test` / `build:prod` / `build:analyze` / `size:check`
- **质量检查**：
  - `typecheck`: `tsc --noEmit -p tsconfig.typecheck.json`
  - `lint` / `lint:fix`: `eslint .`
  - `lint:style` / `lint:style:fix`: `stylelint "src/**/*.{css,scss,vue,uvue}" ...`
  - `lint:all`: `pnpm lint && pnpm lint:style`
  - `test` / `test:watch`: `vitest run`
- **工程化辅助**：`api:gen`（OpenAPI 转代码）、`manifest`（生成 `manifest.json`）、`gen`（Plop 脚手架）、`health` / `health:quick`（工程体检）、`clean:demo` / `clean:mock` / `clean:tests`、`sync:hbuilderx`

---

## 3. 质量门禁与自动化配置审计

### 3.1 ESLint (`eslint.config.mjs`)
- 基于 `@uni-helper/eslint-config` + 自定义 `eslint/eslint-plugin-uts.mjs`。
- 启用分号（`semi: true`）、禁用尾随逗号（`comma-dangle: never`）、关闭 `perfectionist/sort-imports` 以保护条件编译 `#ifdef` 块。
- 忽略 `uni_modules/**`、`docs/**`、`src/service/**` 等目录。
- **T2 关注点**：需核查 `eslint-plugin-uts.mjs` 中是否有仅针对 UTS 的强约束规则与 Vapor + TS 冲突，并确保 `.ts` 与 `<script setup lang="ts">` 得到完整检查。

### 3.2 Stylelint (`stylelint.config.mjs`)
- 集成 `stylelint-config-standard-scss`、`stylelint-config-standard-vue`、`stylelint-order`、`postcss-html`，支持 `.uvue` / `.vue` / `.scss` / `.css` 样式检查与属性排序。

### 3.3 TypeScript (`tsconfig.json` & `tsconfig.typecheck.json`)
- 当前 `src/types/uts-shim.d.ts` 的 `declare module '*.uts'` 导致 `.uts` 跨文件导入丧失类型推导；且 `tsconfig.typecheck.json` 仅包含 `src/**/*`。
- 切换为 TS 优先后，可逐步收紧类型检查，移除 `uts-shim.d.ts` 宽泛兜底。

### 3.4 Vitest (`vitest.config.ts`)
- 使用 `happy-dom` 环境，现有 **19 个测试文件**（覆盖 `router`、`tabbar`、`layouts`、`hooks`、`components/toast` 及自定义 `plugins`）。
- 配置中内置了 `uvue-script-lang-transform`（把 `lang="uts"` 替换为 `lang="ts"` 供 `@vue/compiler-sfc` 解析）和 `uts-transform`（清理 `#ifndef UNI-APP-X` 后用 esbuild 编译 `.uts`）。
- 切换为 `lang="ts"` 与 `.ts` 后，单测链路将更加原生、稳定。

### 3.5 Git Hooks（`.husky/` & `.commitlintrc.cjs`）
- 配置了 `husky` + `lint-staged`（对 `.ts` / `.uts` / `.uvue` / `.scss` 运行 eslint/stylelint）与 `commitlint`（Conventional Commits）。

---

## 4. 基础设施模块能力清单

| 模块 | 当前实现 | 能力评估与 T3 决策方向 |
| :--- | :--- | :--- |
| **路由系统** | `uni_modules/route-bestX` + `src/router/` + `vite-plugin-uni-pages*` | 具备自动路由生成、登录守卫、维护守卫、TabBar 桥接；T3 简化并 TS 化 |
| **网络请求** | `uni_modules/request-bestX` + `src/http/`（default/secondary 双实例、Token 无感刷新、错误映射） | 能力完整，T3 精简内部过度封装并 TS 化 |
| **状态管理** | `src/store/vapor/` (Pinia + persistedstate) + `src/store/vdom/` (`x-pinia-s`) | T2 删除 `vdom/`，保留单一 Pinia Vapor 方案并 TS 化 |
| **TabBar 架构** | `src/tabbar/`（37 个文件，支持 0-4 共 5 种模式 + `tabbarViewsPlugin`） | 架构较重，T3 需评估保留实用模式（如原生/自定义）并简化维护成本 |
| **主题与样式** | `theme.json` + `src/theme/` + `lime-color` + Tailwind CSS v4 + `weapp-tailwindcss` | 支持亮/暗模式与动态主题色；T4 需补充 Wot UI X 主题变量映射 |
| **国际化** | `lime-i18n` + `src/i18n/` (`zh-CN` / `en-US`) | 基础能力完备，T3 评估保留并 TS 化 |
| **API 生成** | `openapi-ts-request` + `scripts/api-generate.mjs` + `openapi-uts-transform.mjs` | T2/T3 需将输出从 `.uts` 调整为 `.ts` |
| **Agent Skill** | `.agents/rules/` (6 个) + `.agents/skills/unibestX-skill/` (1 入口 + 11 分册) | 当前规范完全围绕「UTS 名义强类型 + 双模式」，T2/T3/T6 需同步重构为「Vapor Only + TS 优先」规范 |
