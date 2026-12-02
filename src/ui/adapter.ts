/**
 * UI 插件适配层（已接入 Wot UI X · uni_modules 模式）
 *
 * 约定：
 * - 指定 UI 插件：Wot UI X（https://ext.dcloud.net.cn/plugin?id=31015），版本 2.5.0
 * - 安装方式：uni_modules（apps/uniBestX/uni_modules/wot-ui-x），禁止同时使用 npm 安装。
 * - 组件标签：通过 pages.config.json easycom.autoscan 自动识别 `wd-*` 组件，无需额外 easycom.custom。
 * - 公开 API 入口：`@/uni_modules/wot-ui-x/index.ts`（Locale、defineTheme、ConfigProviderThemeVars 等）。
 */

export type UiPluginStatus = {
  /** 指定插件名称 */
  pluginName: string;
  /** DCloud 插件市场 ID */
  pluginId: string;
  /** 插件版本号 */
  version: string;
  /** 是否已完成接入 */
  installed: boolean;
  /** 安装方式约束（仅允许 uni_modules 或 npm 其一） */
  installMode: 'pending' | 'uni_modules' | 'npm';
};

export const WOT_UI_X_META: UiPluginStatus = {
  pluginName: 'Wot UI X',
  pluginId: '31015',
  version: '2.5.0',
  installed: true,
  installMode: 'uni_modules'
};

export type FeedbackKind = 'info' | 'success' | 'warning' | 'error';

/**
 * 统一轻提示适配入口（桥接至跨端原生 uni.showToast）
 */
export function showUiFeedback(message: string, kind: FeedbackKind = 'info'): void {
  const icon = kind === 'success' ? 'success' : (kind === 'error' ? 'error' : 'none');
  uni.showToast({
    title: message,
    icon
  });
}
