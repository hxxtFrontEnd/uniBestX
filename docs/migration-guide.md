# 重构迁移指南（Migration Guide: 原始 uniBestX → Vapor Only + TS）

> 记录本次模板从原始 `main` (`d34d1710fa86ac8139f71d4ebd6e6a9e8ace38a6`) 重构至 `refactor/vapor-ts-template` 的核心变更与后续业务迁移建议。

---

## 1. 核心变更对照

| 维度 | 重构前（`main` 基线） | 重构后（`refactor/vapor-ts-template`） |
| :--- | :--- | :--- |
| 默认脚本语言 | `vapor-default-script-lang: "uts"` | `vapor-default-script-lang: "ts"` |
| 页面/组件脚本 | 73 个 `.uvue` 全部为 `lang="uts"` | 全量迁为 `<script setup lang="ts">` |
| 状态管理 | `vapor/` + `vdom/` (`x-pinia-s`) 双分支 + `@ts-nocheck` | 单一 Vapor 官方 Pinia + `.ts` 模块化 Store |
| 业务模块语言 | 101 个 `.uts`（`tsc` 几乎未覆盖） | 业务全量 `.ts`（`tsc --strict` 0 错误），仅保留 `main.uts` 与 `platform.uts` |
| API 代码生成 | `api-generate.mjs` 强转为 `.uts` | `postProcessTsFiles` 直接生成 `.ts` |
| 示例与插件 | 含 27 个 `*Demo` 分包与 7 个冗余插件 | 精简为 `examples` 最小闭环示例 + 14 个核心 `uni_modules` |
| UI 适配层 | 无统一适配层 | 新增 `src/ui/` 适配层与 Wot UI X 接入规范 |

---

## 2. 基于本模板创建测评系统 V2 的迁移建议

1. **新建独立业务工程**：以冻结后的本模板为基础创建 `apps/exam-mobile`，不耦合旧版 V1 代码依赖。
2. **导入 Wot UI X**：由项目负责人通过 HBuilderX 手动导入插件 `31015` 至 `uni_modules/`，再更新 `src/ui/adapter.ts` 与 `src/ui/tokens.ts` 完成真实组件接入。
3. **接口契约生成**：在 `openapi-ts-request.config.ts` 中配置后端 OpenAPI/Apifox 地址，运行 `pnpm api:gen` 直接生成强类型 `.ts` 接口与模型。
