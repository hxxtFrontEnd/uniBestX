# UI 规范与 Wot UI X 插件接入指南（T4）

> 适用工程：`apps/uniBestX`（uni-app X · Vue 3 · Vapor Only · TypeScript）  
> 指定 UI 插件：**Wot UI X**（<https://ext.dcloud.net.cn/plugin?id=31015>）  

---

## 1. UI 适配层架构（`src/ui/`）

为避免业务页面与第三方 UI 插件源码强耦合，模板在 [src/ui/](file:///f:/project/hxxt-assessment/apps/uniBestX/src/ui/index.ts) 预留了统一的 UI 适配层：

| 文件 | 职责 |
| :--- | :--- |
| [tokens.ts](file:///f:/project/hxxt-assessment/apps/uniBestX/src/ui/tokens.ts) | 定义品牌色、亮/暗表面色板、圆角/间距标尺，以及 `buildThemeCssVars()` 主题 CSS 变量映射函数 |
| [adapter.ts](file:///f:/project/hxxt-assessment/apps/uniBestX/src/ui/adapter.ts) | 声明 `WOT_UI_X_META` 插件接入状态及统一反馈适配入口（`showUiFeedback`） |
| [index.ts](file:///f:/project/hxxt-assessment/apps/uniBestX/src/ui/index.ts) | UI 适配层唯一导出门面 |

---

## 2. 主题 Token 与变量映射规范

1. **主题单源**：全局主色与亮/暗模式由 `useThemeStore()`（[theme.ts](file:///f:/project/hxxt-assessment/apps/uniBestX/src/store/modules/theme.ts)）与根目录 [theme.json](file:///f:/project/hxxt-assessment/apps/uniBestX/theme.json) 共同管理。
2. **变量映射**：
   - 使用 `buildThemeCssVars(themeStore.state.activeTheme, themeStore.state.isDark)` 生成页面级 CSS 变量。
   - 导入 **Wot UI X** 后，在 `src/ui/tokens.ts` 中依据插件实际文档补充对应的 `--wot-*` 主题变量映射（禁止在插件导入前凭空猜测变量名）。
3. **色彩约束**：业务样式禁止硬编码大量散落色值，优先使用语义化 Token（`--theme-color`、`--ui-bg-page`、`--ui-bg-card`、`--ui-text-primary`、`--ui-border-color`）或十六进制色值。

---

## 3. 全局样式与原生渲染规范

1. **全局样式入口**：[src/style/index.scss](file:///f:/project/hxxt-assessment/apps/uniBestX/src/style/index.scss) 与 [main.css](file:///f:/project/hxxt-assessment/apps/uniBestX/main.css)（Tailwind CSS v4 + `weapp-tailwindcss`）。
2. **uni-app X 原生渲染红线**：
   - **禁止使用 HTML 标签**（`div`、`span`、`p` 等），统一使用 `<view>`、`<text>`、`<image>`、`<scroll-view>`、`<list-view>`。
   - **禁止 `<text>` 嵌套 `<text>`**；多色或不同字重行内文本使用 `<view class="flex flex-row flex-wrap">` 并列放置 `<text>`。
   - **规避不支持的 CSS 特性**：禁用 `grid`、`gap`、`space-x-*` / `space-y-*`、`items-baseline`、`100vh` 固定视口（优先使用 `flex-1` 与安全区类 `p-safe` / `pt-safe` / `pb-safe`）。
   - **样式隔离**：`manifest.config.ts` 已开启 `styleIsolationVersion: "2"`，页面与组件样式默认独立作用域。

---

## 4. 组件命名规范

| 类别 | 命名前缀 / 目录 | 说明 |
| :--- | :--- | :--- |
| 第三方 UI 插件组件 | `wd-*` | 导入 Wot UI X 后由 Easycom 自动引入（以插件实际前缀为准） |
| 模板通用基础组件 | `App*` / `src/components/<Name>/<Name>.uvue` | 如 `AppText`、`AppToast`、`NavBar`、`NestedScroll`、`TabbarMaskModal` |
| 业务领域组件 | `src/pages/<mod>/components/` 或 `src/sub/<mod>/components/` | 采用大驼峰命名（如 `ExamQuestionCard.uvue`），组件脚本统一 `<script setup lang="ts">` |

---

## 5. 页面布局规范

1. **布局容器**：页面通过 `definePage({ layout: 'navbar' | 'default' | 'empty' })` 声明布局，由 `uni-layouts-plugin` 自动包裹 [src/AppRoot.uvue](file:///f:/project/hxxt-assessment/apps/uniBestX/src/AppRoot.uvue)。
   - `navbar`：带自定义导航栏与安全区适配的标准业务页。
   - `default`：无自定义导航栏的标准内容页。
   - `empty`：全屏空白容器（适用于登录页、引导页、沉浸式作答页）。
2. **长列表性能**：数据量较大的列表页优先使用 `<list-view>` 或 `z-paging-x`（底层原生复用池），避免在长列表中使用 `<scroll-view>` 渲染全量节点。
3. **模板编译约束**（兼容 Android / HarmonyOS / H5）：
   - `<template>` 中禁止裸写 prop 名称，统一使用 `props.xxx` 或 `computed`。
   - `v-if` / `v-else-if` / `v-show` 禁止包含 `&&` / `||` 复合表达式，需收敛为单值 `computed`。

---

## 6. 表单、弹窗与反馈组件使用规范

1. **表单**：
   - 表单校验与数据模型统一使用 TypeScript（`src/api/`、`src/types/`），禁止使用 `any` 逃避类型校验。
   - 导入 Wot UI X 后，优先采用其表单与输入组件；未导入前使用原生 `<input>` / `<textarea>` + TS 校验函数。
2. **弹窗与浮层**：
   - 全屏级业务弹窗可参考 [TabbarMaskModal.uvue](file:///f:/project/hxxt-assessment/apps/uniBestX/src/components/TabbarMaskModal/TabbarMaskModal.uvue)（支持 `visible` prop 与 ref 命令式调用）。
   - 系统级确认框统一使用 `uni.showModal`，后续接入 Wot UI X 的弹窗/Dialog 组件时通过 `src/ui/` 适配收敛。
3. **轻提示与反馈**：
   - 全局自定义 Toast 统一使用 `useToast()`（[useToast.ts](file:///f:/project/hxxt-assessment/apps/uniBestX/src/components/AppToast/useToast.ts)）或 `showUiFeedback()`（[adapter.ts](file:///f:/project/hxxt-assessment/apps/uniBestX/src/ui/adapter.ts)）。

---

## 7. Wot UI X 插件导入与接入状态（已完成 `uni_modules` 接入）

> **强制约束**：只允许选择 **一种** 安装方式（`uni_modules` **或** `npm`），**严禁同时安装**。

- **当前安装方式**：`uni_modules`（位于 `apps/uniBestX/uni_modules/wot-ui-x`，版本 `2.5.0`）。
- **Easycom 配置**：`pages.config.json` 已开启 `"autoscan": true`，按 `uni_modules` 目录约定自动识别全部 `wd-*` 组件，无需额外配置 `easycom.custom`。
- **TypeScript 类型**：[tsconfig.typecheck.json](file:///f:/project/hxxt-assessment/apps/uniBestX/tsconfig.typecheck.json) 已包含 `uni_modules/wot-ui-x/global.d.ts`，公开 API（`Locale`、`defineTheme`、`ConfigProviderThemeVars` 等）统一从 `@/uni_modules/wot-ui-x/index.ts` 导入。
- **全局主题注入**：[AppRoot.uvue](file:///f:/project/hxxt-assessment/apps/uniBestX/src/AppRoot.uvue) 已挂载 `<wd-config-provider :theme="wotTheme" :theme-vars="wotThemeVars">`，通过 [tokens.ts](file:///f:/project/hxxt-assessment/apps/uniBestX/src/ui/tokens.ts) 自动同步亮/暗模式与主题主色。
