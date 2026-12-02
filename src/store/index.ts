/**
 * Pinia 状态管理统一入口（Vapor Only + TypeScript）
 *
 * 统一使用官方 Pinia + pinia-plugin-persistedstate，支持 App (Vapor)、Web、小程序、HarmonyOS。
 */
import pinia from './pinia.ts';

export * from './modules/app.ts';

export default pinia;

export * from './modules/font.ts';
export * from './modules/i18n.ts';
export * from './modules/modal.ts';
export * from './modules/theme.ts';
export * from './modules/token.ts';
export * from './modules/user.ts';
export * from './types.ts';
