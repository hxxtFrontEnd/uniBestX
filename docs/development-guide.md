# 开发指南（Development Guide）

> 适用工程：`apps/uniBestX`（uni-app X · Vue 3 · Vapor Only · TypeScript）

---

## 1. 环境准备

- **Node.js**：`>=22.22.2`（当前验证版本 `v24.15.0`）
- **pnpm**：`>=10.0.0`（当前验证版本 `12.11.2`）
- **HBuilderX**：本地安装 HBuilderX（支持 uni-app X 4.x/5.x Vapor 编译）
- **本地环境变量**：在 `apps/uniBestX/.env.local`（已被 `.gitignore` 忽略）中按需配置：
  - `VITE_DCLOUD_APPID`：团队自有 DCloud AppID
  - `HBUILDERX_PLUGINS_PATH`：本机 HBuilderX 插件目录路径
  - `VITE_HARMONY_*`：HarmonyOS 签名证书与 `bundleName` 配置

---

## 2. 常用开发与验证命令

```bash
# 安装冻结依赖
pnpm install --frozen-lockfile

# 质量门禁（每次改动后必跑）
pnpm typecheck     # TypeScript 严格类型检查
pnpm lint:all      # ESLint + Stylelint 检查
pnpm lint:fix      # ESLint 自动修复（含换行符与模板空格）
pnpm test          # Vitest 单元测试（20 文件 / 90 用例）

# OpenAPI 代码生成（输出 .ts）
pnpm api:gen

# 多端运行与构建（需本机 HBuilderX CLI 及对应端环境）
pnpm dev:web
pnpm build:h5
pnpm dev:app-android
pnpm dev:app-harmony
```

---

## 3. 新增页面与接口开发流程

1. **新建页面**：在 `src/pages/` 或 `src/sub/<module>/` 下创建 `.uvue` 文件，统一使用 `<script setup lang="ts">`，通过 `definePage({ ... })` 声明布局与导航栏配置（由 `vite-plugin-uni-pages` 自动写入 `pages.json`）。
2. **新增接口与类型**：在 `src/api/<module>/` 下创建 `types.ts` 与 `index.ts`，使用 `type` 定义入参与出参（禁用 `interface` 与 `any`），通过 `@/src/http/index.ts` 导出的 `http` 实例发起请求。
3. **状态管理**：在 `src/store/modules/` 下新增 Pinia 组合式 Store（`.ts`），在 `src/store/types.ts` 定义状态类型，并在 `src/store/index.ts` 统一导出。
4. **UI 组件与反馈**：遵循 [ui-integration-guide.md](file:///f:/project/hxxt-assessment/apps/uniBestX/docs/ui-integration-guide.md)，通过 `src/ui/`、`useToast()` 与标准原生组件构建界面；待负责人导入 **Wot UI X**（`id=31015`）后统一接入 `wd-*` 组件。
