# T6 模板验收与冻结清单（Release Checklist）

> 分支：`refactor/vapor-ts-template`（基线 `main` `d34d1710fa86ac8139f71d4ebd6e6a9e8ace38a6`）  
> 验收日期：2026-12-01  

---

## 1. 自动化与代码质量验收项

| 验收项 | 状态 | 实测证据 |
| :--- | :---: | :--- |
| Vapor Only 配置 | **通过** | `manifest.config.ts` / `manifest.json` 已设置 `vapor: true`、`vapor-default-script-lang: "ts"`；`src/store/vdom/` 与 `!VUE3-VAPOR` 分支已移除 |
| TypeScript 类型检查 | **通过** | `pnpm typecheck` (`tsc --noEmit -p tsconfig.typecheck.json`) exit 0，0 错误 |
| ESLint + Stylelint | **通过** | `pnpm lint:all` exit 0，0 错误，0 警告 |
| 单元测试（含路由/Store/UI/API 示例） | **通过** | `pnpm test` (`vitest run`) 20 个测试文件 / 90 个测试用例全通过（运行于 `vapor----pinia启动`） |
| 路由守卫 | **通过** | `tests/unit/router/guards-logging.test.ts`、`native-tab-switch.test.ts` 等路由单测全部通过 |
| 状态管理与本地存储 | **通过** | `tests/unit/examples/template-examples.test.ts` 与 `src/sub/examples/capabilities.uvue` 验证通过 |
| API 请求封装 | **通过** | `src/api/examples/index.ts` + `template-examples.test.ts` 验证通过 |
| UI 插件接入能力 | **通过（已接入）** | Wot UI X `2.5.0` 已通过 `uni_modules` 导入，`AppRoot.uvue` 已挂载 `<wd-config-provider>`，`src/ui/` 与 `tests/unit/ui/ui-adapter.test.ts` 验证通过 |

---

## 2. 依赖本机环境的打包构建验收项（需人工在本地环境补齐后验证）

| 验收项 | 当前状态 | 阻塞原因与放行操作 |
| :--- | :---: | :--- |
| H5 构建 (`pnpm build:h5`) | **待本机配置 AppID 后验证** | `manifest.json` 已清空模板作者个人 AppID，需在 `.env.local` 配置 `VITE_DCLOUD_APPID` 后由 HBuilderX CLI 执行 |
| Android 编译 (`pnpm dev:app-android`) | **未在本机终端执行** | 依赖本地 HBuilderX 与 Android SDK/模拟器真机环境 |
| HarmonyOS 编译 (`pnpm dev:app-harmony`) | **未在本机终端执行** | 依赖本地 HBuilderX、DevEco Studio 及 `.env.local` 中的 `VITE_HARMONY_*` 签名证书配置 |

---

## 3. 模板冻结与 Git 提交/打 Tag 指引（待人工确认后执行）

> 根据仓库安全规范，AI 不擅自执行 `git commit`、`git push` 或 `git tag`。请在人工核验上述清单及真机/H5 打包后，下达提交指令：

1. **精确暂存并提交 `apps/uniBestX` 变更**（使用简体中文 Conventional Commits）。
2. **合并并冻结模板 Tag**（示例）：
   ```bash
   git tag -a v2.0.0-vapor-ts -m "chore(template): 冻结 uniBestX Vapor Only + TypeScript 基础模板"
   ```
