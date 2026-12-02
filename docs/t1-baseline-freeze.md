# T1 模板基线冻结与重构处置清单（Baseline Freeze & Disposition Plan）

> 所属阶段：**T1：模板基线冻结**（本阶段不删除任何现有源码）  
> 冻结时间：2026-12-01  

---

## 1. Git 基线与分支冻结

| 项目 | 冻结记录 |
| :--- | :--- |
| 源分支 | `main` |
| 基线 Commit SHA | `d34d1710fa86ac8139f71d4ebd6e6a9e8ace38a6` |
| 远端仓库 (`origin`) | `https://github.com/hxxtFrontEnd/uniBestX` |
| 重构工作分支 | `refactor/vapor-ts-template`（已从基线 SHA 切出） |
| 本地未提交修改保护 | 切分支前工作区完全干净；T0 产出的 4 份审计文档保留于 `docs/` 未强行提交 |
| 锁文件状态 | `pnpm-lock.yaml` 保持原样未修改（通过 `pnpm install --frozen-lockfile` 恢复 1580 个依赖包） |

---

## 2. 原始构建命令与 T1 基线实测结果

| 命令 | 用途 | T1 基线实测结果 | 备注 |
| :--- | :--- | :--- | :--- |
| `pnpm install --frozen-lockfile` | 安装冻结依赖 | **通过** (exit 0) | 1580 包就绪，`pnpm-lock.yaml` 未变动 |
| `pnpm typecheck` | TypeScript 类型检查 | **通过** (exit 0) | 当前因 `uts-shim.d.ts` 通配 `*.uts` 存在类型盲区 |
| `pnpm test` (`vitest run`) | 单元测试 | **通过** (18 文件 / 84 用例) | 实测日志显示当前单测实际走 `vdom` (`x-pinia-s`) 分支 |
| `pnpm lint` (`eslint .`) | 代码规范检查 | **失败** (exit 1, 1438 问题) | 1417 errors / 21 warnings（1416 项可 `--fix`，含 Windows CRLF 与模板空格等） |
| `pnpm lint:style` | 样式规范检查 | **通过** (exit 0) | Stylelint 检查无报错 |
| `pnpm dev` / `pnpm build:h5` | H5 开发/构建 | 待 T2 验证 | 前置执行 `scripts/sync-hbuilderx.mjs --ensure` |
| `pnpm dev:app-android` / `dev:app-harmony` | 原生端启动 | 未验证 | 依赖本机 HBuilderX CLI 与原生 SDK 环境 |

---

## 3. 保留、简化、删除和重写清单（T2 ~ T4 执行蓝图）

> 说明：T1 仅制定清单并冻结基线，**不直接删除代码**；实际变更将在 T2、T3、T4 分步实施并逐项验证。

### 3.1 保留清单（Keep）

| 模块 / 文件 | 保留理由 |
| :--- | :--- |
| `App.uvue`、`main.uts`、`index.html`、`pages.config.json`、`manifest.config.ts`、`theme.json` | uni-app X 工程核心入口与配置真源 |
| `src/config/env/platform.uts` | 零依赖编译期 `#ifdef` 平台常量叶子模块（原生端不可用 `process.env` 替代） |
| `src/hooks/useBackPressExit.uts`（原生退出边界） | 含 `UTSAndroid.getUniActivity()` 原生宿主调用 |
| `uni_modules/request-bestX`、`uni_modules/route-bestX` | 模板核心 HTTP 与路由底层引擎 |
| `uni_modules/lime-color`、`uni_modules/uni-icons`、`uni_modules/z-paging-x`、`uni_modules/mp-html`、`uni_modules/lime-dayuts` | 主题色阶、基础图标、原生列表复用、富文本/公式渲染与日期工具（测评系统 V2 高频依赖） |
| `src/components/AppToast`、`src/components/NavBar`、`src/components/AppText`、`src/components/NestedScroll` | 模板通用基础组件（待 T4 与 Wot UI X 对齐边界） |
| `src/layouts/`（`default`、`empty`、`navbar`） | 页面布局骨架 |
| `plugins/` 核心 Vite 插件（`uni-pages*`、`uni-layouts`、`root-plugin`、`hbuilderx-easycom`、`h5-optimize-deps`、`html-to-uni`、`editor-version`、`clean-logger`） | 保障自动路由、布局注入、分包切分与 HBuilderX 兼容 |
| `tests/`、`vitest.config.ts`、`eslint.config.mjs`、`stylelint.config.mjs`、`tsconfig.json` | 工程质量门禁与自动化测试体系 |

### 3.2 简化清单（Simplify）

| 模块 / 文件 | 简化目标与方向 |
| :--- | :--- |
| `src/tabbar/`（当前 37 个文件，5 种模式） | 评估收敛为常用模式（原生 TabBar + 自定义 TabBar），减少多层 adapter/strategy 冗余抽象 |
| `src/http/`（当前 10 个文件，含 `instances/internal/` 多层工厂） | 精简内部过度抽象，保留主/副实例、Token 注入与刷新、统一错误处理 |
| `src/router/` 与 `src/router/guards/` | 简化守卫注册链路，保持登录守卫与维护守卫清晰可读 |
| `src/config/env/env.uts` | 移除模板演示专用配置项（如 `VITE_STREAM_URL` 等演示字段），保留通用环境读取 |
| `manifest.config.ts` 与 `.env` | 移除开发者个人 macOS 硬编码证书/HBuilderX 路径兜底，改为环境变量/本地 `.env.local` 注入 |
| `scripts/` 与 `package.json` scripts | 保留高频开发/构建/检查/API 生成脚本，清理与模板发布/演示强绑定的冗余脚本 |

### 3.3 删除清单（Delete — 将在 T2/T3 分步执行）

| 模块 / 文件 | 删除理由 | 计划执行阶段 |
| :--- | :--- | :---: |
| `src/store/vdom/`（8 个 `.uts` 文件） | VDOM 专属 Store 实现，Vapor Only 模式下废弃 | **T2** |
| `uni_modules/x-pinia-s` | 仅服务于 VDOM 模式的 Pinia UTS 适配库 | **T2 / T3** |
| `main.uts`、`useBackPressExit.uts` 中 `!VUE3-VAPOR` 分支 | VDOM 专属条件编译分支 | **T2** |
| `src/sub/` 下纯演示分包（27 个 `*Demo` 分包） | 仅保留 `auth`、`privacy`、`webview`（或精简后示例），删除纯组件演示分包 | **T3** |
| `src/api/example.uts`、`src/api/generated/*`（食安示例接口） | 第三方示例业务接口，替换为通用/占位结构 | **T3** |
| 冗余 `uni_modules` Demo 插件（`xtf-charts`、`e-chart`、`lime-signature`、`lime-use`、`kux-marked` 等非基础模板插件） | 减小模板体积，后续由业务按需引入 | **T3** |
| `src/types/uts-shim.d.ts` 中的全局 `declare module '*.uts'` | 业务代码迁为 `.ts` 后消除 `any` 类型逃逸兜底 | **T2 / T3** |

### 3.4 重写 / 迁移清单（Rewrite / Migrate to Vapor + TS）

| 模块 / 文件 | 重写与迁移内容 | 计划执行阶段 |
| :--- | :--- | :---: |
| `manifest.config.ts` & `manifest.json` | 将 `uni-app-x.vapor-default-script-lang` 从 `"uts"` 改为 `"ts"` | **T2** |
| `src/store/` | 移除 `index.uts` 的 `@ts-nocheck` 与双模式门面，将 `vapor/*` 与 `types` 统一重构为单一 `.ts` Pinia Store | **T2** |
| 全部 `.uvue` 页面与组件（73 个） | 将 `<script setup lang="uts">` 统一迁移为 `<script setup lang="ts">`，清理 UTS 专有语法写法 | **T2** |
| `src/api`、`src/http`、`src/router`、`src/i18n`、`src/theme`、`src/utils`、`src/config`（除 `platform.uts`）、`src/hooks`（除原生边界） | 从 `.uts` 迁移为严格 TypeScript (`.ts`)，禁止 `any` 逃逸 | **T2 / T3** |
| `scripts/api-generate.mjs` & `scripts/openapi-uts-transform.mjs` | 改造 API 代码生成器，直接输出 `.ts` 接口与类型 | **T3** |
| `src/theme/` & UI 适配层预留 | 预留 Wot UI X（`31015`）适配目录、主题 Token 映射与接入规范（不安装其他 UI 库） | **T4** |
| `.agents/rules/` & `.agents/skills/unibestX-skill/` | 将 Agent 规范从「UTS 名义强类型 + 双模式」重写为「Vapor Only + TypeScript 优先」规范 | **T3 / T6** |
