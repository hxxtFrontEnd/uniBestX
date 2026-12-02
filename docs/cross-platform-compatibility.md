# 跨端兼容性规范（Cross-Platform Compatibility）

> 目标平台：**Android** · **HarmonyOS** · **H5 (Web)**  
> 渲染模式：**Vapor Only**  

---

## 1. 跨端判断规范

- **编译期平台常量**：统一从 `@/src/config/env/platform.uts` 导入 `isH5`、`isApp`、`isAppAndroid`、`isAppHarmony`、`isMpWeixin` 等常量，**禁止在业务 Service 中直接散落 `process.env.UNI_PLATFORM` 或浏览器宿主判断**。
- **端专属全局对象**：调用 `window`、`document` 等端专属对象时，必须使用 `// #ifdef H5 || WEB` 条件编译物理隔离，禁止在非 Web 端直接引用。

---

## 2. Android / HarmonyOS / H5 核心兼容红线

1. **模板标签与结构**：
   - 严禁手写 `div`、`span`、`p` 等 HTML 标签，统一使用 `<view>`、`<text>`、`<image>`、`<list-view>`。
   - 严禁 `<text>` 嵌套 `<text>`。
   - 长列表优先使用 `<list-view>` 或 `z-paging-x`，避免 `<scroll-view>` 渲染大量节点。
2. **HarmonyOS (ArkTS) 模板编译约束**（ESLint 已内置静态规则拦截）：
   - `<template>` 中禁止裸写 prop 名，必须使用 `props.xxx` 或 `computed`（`uts/uvue-template-no-naked-prop`）。
   - `v-if` / `v-else-if` / `v-show` 禁止包含 `&&` / `||` 复合表达式，必须收敛为单值 `computed`（`uts/uvue-template-simple-condition`）。
3. **Tailwind CSS 原生渲染约束**：
   - 禁用 `grid`、`gap`、`space-x-*` / `space-y-*`、`items-baseline`、`100vh`。
   - 安全区统一使用 `p-safe`、`pt-safe`、`pb-safe` 或 `env(safe-area-inset-*)`。
4. **CSS 条件编译**：
   - `<style>` 块内的条件编译禁止写 `||` 或 `&&`，仅允许单平台宏（如 `/* #ifdef H5 */`）。
5. **Android / HarmonyOS 应用退出**：
   - Vapor Only 模式下统一使用 [useBackPressExit.ts](file:///f:/project/hxxt-assessment/apps/uniBestX/src/hooks/useBackPressExit.ts) 中的 `uni.exit()`，不再依赖 VDOM 专有的 `UTSAndroid.getUniActivity().finishAffinity()`。
