# T0 UTS 使用分布清单（UTS Usage Inventory）

> 审计对象：`apps/uniBestX` 根目录入口、`src/`、`uni_modules/`  
> 审计时间：2026-12-01  

---

## 1. 总体统计

| 目录范围 | `.uts` 文件数 | `.ts` 文件数 | `.uvue` 文件数 | 说明 |
| :--- | :---: | :---: | :---: | :--- |
| 根目录 | 1 (`main.uts`) | 4 (`*.config.ts`) | 1 (`App.uvue`) | `App.uvue` 使用 `<script setup lang="uts">` |
| `src/` | **101** | **7**（全部为 `src/types/*.d.ts`） | **73** | 72 个 `.uvue` 使用 `lang="uts"`，1 个无 script，0 个 `lang="ts"` |
| `uni_modules/` | **143** | **185** | **20** | 含大量第三方跨端插件与 `.d.ts` |

---

## 2. `src/` 各子目录 `.uts` 分布与重构去向预判

| 目录 | `.uts` | `.ts` | `.uvue` | 主要内容与职责 | T2/T3 迁移方向 |
| :--- | :---: | :---: | :---: | :--- | :--- |
| `src/api` | 12 | 0 | 0 | `auth`、`privacy`、`example` 及 `generated/*` 接口与类型 | **全部迁为 `.ts`**（纯业务 API 与类型定义） |
| `src/components` | 4 | 0 | 5 | `AppToast` 服务/hooks/types + 5 个通用 `.uvue` 组件 | 逻辑/类型迁为 `.ts`，`.uvue` 改为 `lang="ts"` |
| `src/config` | 5 | 0 | 0 | `env.uts`、`platform.uts`、`font.uts`、`privacy.uts` | `env/font/privacy` 迁为 `.ts`；`platform.uts` 依赖编译期 `#ifdef`，保留边界 |
| `src/hooks` | 2 | 0 | 0 | `useAppRoot.uts`、`useBackPressExit.uts` | `useAppRoot` 迁 `.ts`；`useBackPressExit` 含 Android 原生退出逻辑（`UTSAndroid`），保留 UTS 边界或条件编译适配器 |
| `src/http` | 10 | 0 | 0 | 请求实例、拦截器、Token 刷新、错误解析、OpenAPI 适配 | **核心逻辑迁为 `.ts`**，底层 `uni.request` 适配通过 `request-bestX` 隔离 |
| `src/i18n` | 2 | 0 | 0 | `lime-i18n` 初始化与切换工具 | 迁为 `.ts` |
| `src/layouts` | 3 | 0 | 3 | `default`、`empty`、`navbar` 布局及 navbar 工具 | `.uvue` 改为 `lang="ts"`，工具函数迁为 `.ts` |
| `src/pages` | 0 | 0 | 15 | 5 个 Tab 模块页面与子视图 | `.uvue` 改为 `<script setup lang="ts">` |
| `src/router` | 5 | 0 | 0 | 路由配置、登录守卫、维护守卫 | **全部迁为 `.ts`**（基于 `route-bestX`） |
| `src/store` | 18 | 0 | 0 | `vapor/*` (8)、`vdom/*` (8)、`index.uts`、`types.uts` | **删除 `vdom/*`**，移除 `@ts-nocheck` 门面，**`vapor/*` 与 `types` 迁为 `.ts`** |
| `src/sub` | 2 | 0 | 40 | 30 个分包（绝大多数为 Demo） | Demo 分包在 T1/T3 清理；保留的通用页（如 `auth`/`privacy`/`webview`）改为 `lang="ts"` |
| `src/tabbar` | 28 | 0 | 9 | TabBar 核心状态机、策略、hooks、adapters、UI | 评估精简策略后，业务逻辑与类型迁为 `.ts`，`.uvue` 改为 `lang="ts"` |
| `src/theme` | 2 | 0 | 0 | 主题色计算与全局主题状态 | 迁为 `.ts` |
| `src/types` | 0 | 7 | 0 | 全局类型声明（含 `uts-shim.d.ts`） | 保留 `.d.ts`，逐步消除 `declare module '*.uts'` 兜底 |
| `src/utils` | 8 | 0 | 0 | 跳转登录、权限、错误上报、埋点、系统信息、Toast | 业务工具迁为 `.ts`；涉及原生 API 的平台差异保留清晰适配边界 |

---

## 3. 原生 UTS 必须保留的边界清单

根据 uni-app X 运行规范，以下位置必须保留 `.uts` 或严格隔离原生边界：

1. **应用入口**：`main.uts`（uni-app X 规定入口文件为 `main.uts`）。
2. **原生插件与底层适配器**：`uni_modules/` 中面向 Android (Kotlin) / iOS (Swift) / HarmonyOS (ArkTS) 的原生能力封装（如 `route-bestX`、`request-bestX` 底层适配）。
3. **强原生平台 API 调用点**：
   - `UTSAndroid.getUniActivity()` 等原生宿主对象调用（如 `src/hooks/useBackPressExit.uts`）。
   - 编译期条件编译常量门面（如 `src/config/env/platform.uts`）。
4. **OpenAPI 生成器转换脚本**：`scripts/openapi-uts-transform.mjs` 当前将生成代码强转为 UTS 语法并输出 `.uts`；T2/T3 需将其调整为直接输出规范的 TypeScript (`.ts`)。
