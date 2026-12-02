/**
 * UI 设计 Token 与主题变量映射规范（已接入 Wot UI X）
 *
 * 说明：
 * 1. 定义模板自身的语义化 Token 与 CSS 变量映射契约；
 * 2. 提供 `resolveWotTheme()` 与 `buildWotThemeVars()`，将全局主题状态同步注入
 *    Wot UI X 的 `<wd-config-provider>`（camelCase `theme-vars`，如 `primary6`）。
 */
import type { ConfigProviderThemeVars, Theme } from '@/uni_modules/wot-ui-x/index.ts';

export type UiThemePalette = {
  /** 主品牌色 */
  primary: string;
  /** 深色模式主品牌色 */
  primaryDark: string;
  /** 成功态 */
  success: string;
  /** 警告态 */
  warning: string;
  /** 危险/错误态 */
  danger: string;
  /** 信息态 */
  info: string;
};

export type UiSurfaceTokens = {
  /** 页面底色 */
  bgPage: string;
  /** 卡片/容器底色 */
  bgCard: string;
  /** 次级容器底色 */
  bgSubtle: string;
  /** 主文本色 */
  textPrimary: string;
  /** 次级文本色 */
  textSecondary: string;
  /** 弱化/占位文本色 */
  textMuted: string;
  /** 细边框色 */
  borderColor: string;
};

export type UiScaleTokens = {
  /** 标准圆角（px） */
  radiusSm: string;
  radiusMd: string;
  radiusLg: string;
  /** 标准间距（px） */
  spaceXs: string;
  spaceSm: string;
  spaceMd: string;
  spaceLg: string;
};

export const DEFAULT_UI_PALETTE: UiThemePalette = {
  primary: '#37c2bc',
  primaryDark: '#2ba8a2',
  success: '#10b981',
  warning: '#f59e0b',
  danger: '#ef4444',
  info: '#3b82f6'
};

export const LIGHT_SURFACE_TOKENS: UiSurfaceTokens = {
  bgPage: '#f8fafc',
  bgCard: '#ffffff',
  bgSubtle: '#f1f5f9',
  textPrimary: '#0f172a',
  textSecondary: '#475569',
  textMuted: '#94a3b8',
  borderColor: '#e2e8f0'
};

export const DARK_SURFACE_TOKENS: UiSurfaceTokens = {
  bgPage: '#0f172a',
  bgCard: '#1e293b',
  bgSubtle: '#334155',
  textPrimary: '#f8fafc',
  textSecondary: '#cbd5e1',
  textMuted: '#64748b',
  borderColor: '#334155'
};

export const DEFAULT_UI_SCALE: UiScaleTokens = {
  radiusSm: '4px',
  radiusMd: '8px',
  radiusLg: '12px',
  spaceXs: '4px',
  spaceSm: '8px',
  spaceMd: '16px',
  spaceLg: '24px'
};

/**
 * 将当前主题主色与亮/暗模式映射为通用 CSS 变量字典，供根容器 `:style` 或主题适配层消费。
 */
export function buildThemeCssVars(primaryColor: string, isDark: boolean): Record<string, string> {
  const surface = isDark ? DARK_SURFACE_TOKENS : LIGHT_SURFACE_TOKENS;
  return {
    '--theme-color': primaryColor,
    '--ui-bg-page': surface.bgPage,
    '--ui-bg-card': surface.bgCard,
    '--ui-bg-subtle': surface.bgSubtle,
    '--ui-text-primary': surface.textPrimary,
    '--ui-text-secondary': surface.textSecondary,
    '--ui-text-muted': surface.textMuted,
    '--ui-border-color': surface.borderColor
  };
}

/**
 * 将模板暗黑模式布尔值映射为 Wot UI X ConfigProvider 的 `theme` 属性
 */
export function resolveWotTheme(isDark: boolean): Theme {
  return isDark ? 'dark' : 'light';
}

/**
 * 将模板主题主色映射为 Wot UI X ConfigProvider 的 `theme-vars` 对象
 */
export function buildWotThemeVars(primaryColor: string): ConfigProviderThemeVars {
  return {
    primary6: primaryColor
  };
}
