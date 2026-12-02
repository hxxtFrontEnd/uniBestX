# uniBestX Vapor + TypeScript 模板架构说明（Template Architecture）

> 模板版本：基于 `main` (`d34d1710fa86ac8139f71d4ebd6e6a9e8ace38a6`) 重构，分支 `refactor/vapor-ts-template`  
> 技术基线：uni-app X · Vue 3 · Vapor Only · TypeScript 优先  

---

## 1. 核心架构原则

1. **单一 Vapor 运行模式（Vapor Only）**：
   - `manifest.config.ts` 中 `uni-app-x.vapor` 固定为 `true`，`vapor-default-script-lang` 设为 `ts`。
   - 已彻底移除 `src/store/vdom/`、`x-pinia-s` 及 `!VUE3-VAPOR` 条件编译分支，所有平台统一运行在官方 Pinia + Vapor 模式。
2. **TypeScript 优先，UTS 边界清晰**：
   - 业务层（API、Models、Types、Services、Stores、Composables、Utils、路由、请求、UI 适配层）与 `.uvue` 页面/组件脚本（`<script setup lang="ts">`）统一使用 TypeScript，接受 `tsc --strict` 端到端类型校验。
   - UTS 仅保留于 uni-app X 必需入口（[main.uts](file:///f:/project/hxxt-assessment/apps/uniBestX/main.uts)）、零依赖编译期平台常量（[platform.uts](file:///f:/project/hxxt-assessment/apps/uniBestX/src/config/env/platform.uts)）与 `uni_modules/` 原生插件边界。

---

## 2. 目录结构总览

```text
apps/uniBestX/
├── App.uvue                   # 应用根组件（<script setup lang="ts">）
├── main.uts                   # uni-app X 应用入口（唯一根入口 .uts）
├── manifest.config.ts         # manifest.json 唯一真源
├── pages.config.json          # pages.json 静态配置基准
├── theme.json                 # 亮/暗模式原生导航栏与 TabBar 色板
├── vite.config.ts             # Vite + uni-app X + Tailwind + 自研插件流水线
├── src/
│   ├── api/                   # 接口定义与强类型模型（.ts）
│   ├── components/            # 通用基础组件（AppText / AppToast / NavBar / NestedScroll / TabbarMaskModal）
│   ├── config/                # 环境变量、字体、隐私配置（.ts）+ 编译期平台常量（platform.uts）
│   ├── hooks/                 # 组合式 Hooks（useAppRoot.ts / useBackPressExit.ts）
│   ├── http/                  # 请求实例、拦截器、Token 刷新与错误处理（.ts）
│   ├── i18n/                  # 国际化配置与语言包（.ts + .json）
│   ├── layouts/               # 页面布局容器（default / empty / navbar）
│   ├── pages/                 # 主包 Tab 页面（index / basic / function / me / ai）
│   ├── router/                # 路由实例与全局守卫（.ts）
│   ├── store/                 # 单一 Vapor Pinia Store（index.ts / pinia.ts / types.ts / modules/*.ts）
│   ├── style/                 # 全局样式入口
│   ├── sub/                   # 分包页面（auth / privacy / webview / examples）
│   ├── tabbar/                # TabBar 状态机、策略与 UI
│   ├── theme/                 # 主题计算与状态管理（.ts）
│   ├── types/                 # 全局 TypeScript 声明（uni.d.ts / uni-modules.d.ts 等）
│   ├── ui/                    # UI 插件适配层与主题 Token 映射（预留 Wot UI X 接入）
│   └── utils/                 # 系统信息、权限、跳转登录、日志上报与 Toast 工具（.ts）
├── plugins/                   # 自研 Vite 插件（自动路由、分包、布局、TabBar、HBuilderX 兼容）
├── scripts/                   # 工程化脚本（api-generate.mjs 已改造为输出 .ts）
├── uni_modules/               # 精简后的跨端原生/JS 插件（14 个）
└── tests/                     # Vitest 单元测试（20 文件 / 90 用例）
```
