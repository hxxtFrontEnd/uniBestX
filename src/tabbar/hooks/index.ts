/**
 * TabBar 组合式 API 统一出口
 *
 * 业务侧统一从 `@/src/tabbar/index.uts` 导入使用；
 * 该文件只负责汇总，不承载具体状态与业务逻辑。
 */
export * from './useTabbar.ts';
export * from './useTabbarI18n.ts';
export * from './useTabbarMetrics.ts';
export * from './useTabbarPage.ts';
export * from './useTabbarTheme.ts';
export * from './useTabPage.ts';
export * from './useTabPageShell.ts';
