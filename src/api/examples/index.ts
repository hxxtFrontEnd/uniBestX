import { http } from '@/src/http/index.ts';
import type { ExampleFormPayload, ExampleFormResult, ExampleListItem } from './types.ts';

export type { ExampleFormPayload, ExampleFormResult, ExampleListItem };

/**
 * 通过统一 HTTP 客户端请求示例列表（演示真实请求封装能力）
 */
export function fetchExampleList(): Promise<ExampleListItem[]> {
  return http.get<ExampleListItem[]>('/template/examples/list');
}

/**
 * 通过统一 HTTP 客户端提交表单（演示真实 POST 请求与强类型入参出参）
 */
export function submitExampleForm(payload: ExampleFormPayload): Promise<ExampleFormResult> {
  return http.post<ExampleFormResult>('/template/examples/submit', payload);
}

/**
 * 本地离线示例数据集（用于无后端环境下的列表/详情演示兜底，非伪造组件 API）
 */
export const LOCAL_EXAMPLE_ITEMS: ExampleListItem[] = [
  {
    id: 'vapor-ts-01',
    title: 'Vapor Only + TypeScript 架构',
    category: '核心基座',
    summary: '统一采用 <script setup lang="ts"> 与官方 Pinia Vapor 模式，消除 VDOM 双分支。',
    updatedAt: '2026-12-01'
  },
  {
    id: 'router-guard-02',
    title: '路由守卫与参数传递',
    category: '导航能力',
    summary: '基于 route-bestX 实现强类型页面跳转、登录守卫与 query 参数解析。',
    updatedAt: '2026-12-01'
  },
  {
    id: 'ui-adapter-03',
    title: 'UI 适配层与主题 Token',
    category: '样式规范',
    summary: '通过 src/ui 隔离主题变量与反馈能力，预留 Wot UI X 接入边界。',
    updatedAt: '2026-12-01'
  }
];
