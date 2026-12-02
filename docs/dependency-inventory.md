# T0 依赖与插件清单（Dependency Inventory）

> 审计对象：`apps/uniBestX/package.json`、`apps/uniBestX/uni_modules/`、`apps/uniBestX/plugins/`  
> 审计时间：2026-12-01  

---

## 1. 运行环境与包管理器约束

| 字段 | 配置值 |
| :--- | :--- |
| `packageManager` | `pnpm@10.6.1`（当前系统实测 `pnpm 12.11.2`） |
| `engines.node` | `>=22.22.2`（当前系统实测 `v24.15.0`） |
| `engines.pnpm` | `>=10.0.0` |
| `node_modules` 状态 | **未安装**（`apps/uniBestX/node_modules` 不存在） |

---

## 2. NPM `dependencies`（11 项）

| 包名 | 版本 | 用途分类 | T1/T3 初步评估 |
| :--- | :--- | :--- | :--- |
| `@dcloudio/uni-app` | `3.0.0-5030420261029002` | uni-app X 核心运行时 | 保留（随 HBuilderX 对齐） |
| `@dcloudio/uni-cli-shared` | `3.0.0-5030420261029002` | uni-app X 编译共享库 | 保留 |
| `@dcloudio/uni-components` | `3.0.0-5030420261029002` | uni-app X 内置组件 | 保留 |
| `@dcloudio/vite-plugin-uni` | `3.0.0-5030420261029002` | Vite 官方编译插件 | 保留 |
| `vue` | `^3.5.13` | Vue 3 运行时（含 pnpm overrides 锁版本） | 保留 |
| `vite` | `5.2.8` | 构建工具 | 保留 |
| `pinia` | `^3.0.4` | Vapor 模式状态管理 | 保留 |
| `pinia-plugin-persistedstate` | `^4.7.1` | Pinia 持久化插件 | 保留 |
| `crypto-js` | `^4.2.0` | `crypto-bestX` 加密依赖 | 评估是否按需保留 |
| `json5` | `^2.2.3` | 解析带注释 JSON（如 `pages.json` / `manifest.json`） | 保留（供插件/脚本使用） |
| `minimatch` | `^10.2.5` | Glob 路径匹配（供 `vite-plugin-uni-pages` 使用） | 保留 |

---

## 3. NPM `devDependencies`（44 项）

### 3.1 构建与 uni-app X 生态插件
- `@dcloudio/hbuilderx-cli` (`^1.2.0`)
- `@dcloudio/types` (`^3.4.31`)
- `@uni-helper/uni-app-types` (`^1.4.0`)
- `@uni-helper/uni-manifest-types` (`^0.6.0`)
- `@uni-helper/vite-plugin-uni-manifest` (`^0.6.0`)
- `@meng-xi/vite-plugin` (`^1.4.1`)
- `comment-json` (`^5.0.0`)

### 3.2 样式与 Tailwind CSS
- `tailwindcss` (`^4.3.3`)
- `@tailwindcss/postcss` (`^4.3.3`)
- `weapp-tailwindcss` (`5.7.4`)
- `sass` (`^1.63.2`)、`sass-loader` (`10.4.1`)

### 3.3 TypeScript、代码规范与测试
- `typescript` (`~5.8.3`)
- `vue-tsc` (`^3.3.11`)、`@vue/typescript-plugin` (`3.3.11`)
- `eslint` (`^9.39.4`)、`@uni-helper/eslint-config` (`0.7.5`)、`eslint-plugin-format` (`^1.5.0`)
- `stylelint` (`^17.15.0`)、`stylelint-config-standard-scss` (`^17.0.0`)、`stylelint-config-standard-vue` (`^2.0.0`)、`stylelint-order` (`^8.1.1`)、`postcss-html` (`^2.0.0`)
- `vitest` (`^2.1.9`)、`@vue/test-utils` (`^2.5.1`)、`happy-dom` (`^20.14.5`)

### 3.4 API 生成、Mock、调试与发布辅助
- `openapi-ts-request` (`^1.12.8`)
- `mockjs` (`^1.1.0`)、`@types/mockjs` (`^1.0.10`)、`vite-plugin-mock` (`^3.0.2`)
- `vconsole` (`^3.15.1`)、`vite-plugin-vconsole` (`^2.1.1`)
- `vite-plugin-build-info` (`^0.1.2`)、`vite-plugin-image-optimizer` (`^2.0.3`)、`rollup-plugin-visualizer` (`^5.14.0`)
- `sharp` (`^0.35.5`)、`svgo` (`^4.1.0`)
- `husky` (`^9.1.7`)、`lint-staged` (`^15.5.2`)、`@commitlint/cli` (`^19.8.1`)、`@commitlint/config-conventional` (`^19.8.1`)
- `bumpp` (`^12.3.0`)、`conventional-changelog-cli` (`^5.0.0`)、`depcheck` (`^1.4.7`)、`gh-pages` (`^6.3.0`)、`plop` (`^4.0.5`)、`vitepress` (`^1.6.4`)、`@types/crypto-js` (`^4.2.2`)

---

## 4. `uni_modules/` 清单（21 个）

| 模块名 | 版本 | 类型 | 标记 Vapor | 说明 | T1/T3 初步评估 |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `request-bestX` | `1.0.0` | `sdk-js` | `√` | 核心 HTTP 请求与状态机引擎 | 保留（评估 TS 化） |
| `route-bestX` | `1.0.0` | `-` | `-` | 核心路由引擎与守卫 | 保留（评估 TS 化） |
| `x-pinia-s` | `1.0.0` | `uts` | `-` | VDOM 模式 Pinia UTS 实现 | **建议删除**（Vapor Only 不需要） |
| `uni-icons` | `2.0.12` | `component-vue` | `-` | 官方图标组件 | 保留或待 Wot UI X 接入后评估 |
| `uni-scss` | `1.0.3` | `-` | `-` | 官方辅助样式 | 评估保留 |
| `lime-i18n` | `0.1.6` | `uts` | `-` | 国际化引擎 | 评估保留或简化 |
| `lime-color` | `2.0.0` | `uts` | `-` | 主题色阶计算工具 | 保留（供 `src/theme` 使用） |
| `lime-shared` | `0.4.8` | `sdk-js` | `-` | lime 系列公共工具 | 随 lime 组件评估 |
| `lime-style` | `0.2.5` | `sdk-js` | `-` | lime 系列样式工具 | 随 lime 组件评估 |
| `lime-icon` | `0.5.0` | `component-vue` | `-` | Iconify 图标组件 | 评估是否保留（Demo 使用较多） |
| `lime-dayuts` | `0.1.7` | `uts` | `-` | 日期处理库 | 评估保留 |
| `lime-use` | `0.0.1` | `sdk-js` | `-` | Vue Composables（Demo 用） | 评估是否清理 |
| `lime-signature` | `1.6.1` | `component-vue` | `-` | 手写签名组件（Demo 用） | **建议清理**（模板非必需） |
| `bignumber-bestX` | `1.0.0` | `uts` | `-` | 大数/高精度运算库（Demo 用） | **建议清理或按需保留** |
| `crypto-bestX` | `1.0.0` | `sdk-js` | `√` | 加解密工具库（Demo 用） | 评估保留 |
| `rxjs-bestX` | `1.0.0` | `sdk-js` | `√` | 响应式流库（SSE 流式 Demo 用） | 评估保留 |
| `z-paging-x` | `1.0.1` | `component-uts` | `-` | 下拉刷新/上拉加载列表组件 | 评估保留（列表页常用） |
| `e-chart` | `1.4.1` | `component-vue` | `-` | ECharts 图表组件（Demo 用） | **建议清理**（测评 V2 按需引入） |
| `xtf-charts` | 无 `package.json` | `-` | `-` | 图表组件（Demo 用） | **建议清理** |
| `mp-html` | `v2.5.2` | `component-vue` | `-` | 富文本组件（支持 LaTeX 等） | 评估保留（测评题干/解析可能需要） |
| `kux-marked` | `1.0.7` | `uts` | `-` | Markdown 解析 | 评估清理或按需保留 |

> 注：**Wot UI X**（插件 ID `31015`）尚未导入，当前 `uni_modules/` 中不存在任何 Wot UI 组件。

---

## 5. 自研 Vite 插件清单（`plugins/`）

- `vite-plugin-uni-pages.ts`（核心路由扫描与 `pages.json` 生成）
- `vite-plugin-uni-pages-sandbox.ts`（单页/模块沙盒调试）
- `vite-plugin-uni-pages-tabbar.ts`（TabBar 策略同步）
- `vite-plugin-uni-pages-route-table.ts`（`virtual:uni-pages-route-table` 虚拟模块）
- `vite-plugin-tabbar-views.ts`（模式 4 单页 TabViews 自动补齐）
- `vite-plugin-alipay-tabbar.ts`（支付宝小程序 TabBar 补丁）
- `uni-layouts-plugin.ts`（布局系统注入）
- `root-plugin.ts`（`src/AppRoot` 根节点注入）
- `vite-plugin-hbuilderx-easycom.ts`（HBuilderX 发行期 easycom 同步）
- `vite-plugin-h5-optimize-deps.ts`（H5 依赖预构建优化）
- `vite-plugin-html-to-uni.ts`（HTML 标签自动转 uni 标签）
- `vite-plugin-clean-logger.ts`（编译日志净化）
- `vite-plugin-editor-version.ts`（编辑器与依赖版本对齐提示）
