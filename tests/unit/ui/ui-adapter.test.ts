import { describe, expect, it, vi } from 'vitest';
import {
  buildThemeCssVars,
  buildWotThemeVars,
  DARK_SURFACE_TOKENS,
  DEFAULT_UI_PALETTE,
  LIGHT_SURFACE_TOKENS,
  resolveWotTheme,
  showUiFeedback,
  WOT_UI_X_META
} from '@/src/ui/index.ts';

describe('uI 适配层与 Wot UI X 配置', () => {
  it('wot UI X 已通过 uni_modules 单一方式完成接入', () => {
    expect(WOT_UI_X_META.pluginId).toBe('31015');
    expect(WOT_UI_X_META.version).toBe('2.5.0');
    expect(WOT_UI_X_META.installed).toBe(true);
    expect(WOT_UI_X_META.installMode).toBe('uni_modules');
  });

  it('resolveWotTheme 与 buildWotThemeVars 正确映射主题参数', () => {
    expect(resolveWotTheme(false)).toBe('light');
    expect(resolveWotTheme(true)).toBe('dark');
    expect(buildWotThemeVars('#37c2bc')).toEqual({ primary6: '#37c2bc' });
  });

  it('buildThemeCssVars 在浅色与深色模式下正确映射 CSS 变量', () => {
    const lightVars = buildThemeCssVars(DEFAULT_UI_PALETTE.primary, false);
    expect(lightVars['--theme-color']).toBe(DEFAULT_UI_PALETTE.primary);
    expect(lightVars['--ui-bg-page']).toBe(LIGHT_SURFACE_TOKENS.bgPage);
    expect(lightVars['--ui-bg-card']).toBe(LIGHT_SURFACE_TOKENS.bgCard);

    const darkVars = buildThemeCssVars(DEFAULT_UI_PALETTE.primaryDark, true);
    expect(darkVars['--theme-color']).toBe(DEFAULT_UI_PALETTE.primaryDark);
    expect(darkVars['--ui-bg-page']).toBe(DARK_SURFACE_TOKENS.bgPage);
    expect(darkVars['--ui-text-primary']).toBe(DARK_SURFACE_TOKENS.textPrimary);
  });

  it('showUiFeedback 调用原生 uni.showToast 并映射 icon', () => {
    const spy = vi.spyOn(uni, 'showToast');
    showUiFeedback('操作成功', 'success');
    expect(spy).toHaveBeenCalledWith({
      title: '操作成功',
      icon: 'success'
    });
    spy.mockRestore();
  });
});
