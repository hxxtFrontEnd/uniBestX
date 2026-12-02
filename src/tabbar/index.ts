/**
 * TabBar 业务门面
 *
 * 同时导出底层兼容 API 与推荐使用的 hooks：
 * - 新代码优先使用 useTabbar / useTabbarPage 等组合式入口；
 * - 旧代码继续使用具名函数导出，保持向后兼容。
 */
export * from './adapters/i18n.ts';
export * from './adapters/tab-navigation.ts';
export * from './adapters/theme.ts';
export * from './config.ts';
export * from './core/lifecycle.ts';
export * from './core/metrics.ts';
export * from './core/native.ts';
export * from './core/navigate.ts';
export * from './core/state.ts';
export * from './core/strategy.ts';
export * from './core/tab-key.ts';
export * from './core/tab-navigation.ts';
export * from './core/tab-page.ts';
export * from './core/types.ts';
export * from './hooks/index.ts';
