/**
 * 跨端「再按一次退出应用」组合式 hook
 *
 * 页面 `<script setup>` 中调用一次即可，内部注册页面级 `onBackPress`：
 * - 首次触发：弹「再按一次退出应用」并拦截本次返回；
 * - 时间窗内再次触发：退出应用。
 *
 * Android 端先 `finishAffinity()` 播放退出动画，延迟后 `System.exit(0)` 彻底杀进程，
 * 确保下次启动是干净冷启动，避免 re-entry 时 setupRenderEffect NPE。
 *
 * ⚠️ `onBackPress` 是**页面级**生命周期，只能在页面 setup 的同步调用栈中注册，
 *    请勿在子组件里调用本 hook。
 * ⚠️ 每调用一次都会注册一个处理器；同一个页面只调用一次。
 */

import { onBackPress } from '@dcloudio/uni-app';
import { isApp } from '@/src/config/env/platform.uts';
import { setNavbarRuntimeActive } from '@/src/layouts/navbar/utils/index.ts';

/**
 * 注册「双击返回键退出应用」的页面返回拦截
 * @param duration 双击判定时间窗（毫秒），默认 2000ms
 */
export function useBackPressExit(duration: number = 2000): void {
  // 每个页面一份状态：同一时刻只有栈顶页面会收到 onBackPress，互不干扰
  let firstBackTime = 0;

  onBackPress((options: OnBackPressOptions): boolean => {
    // 非 App 端或非物理返回键（如 navigateBack API）不拦截
    if (!isApp || options.from != 'backbutton') {
      return false;
    }

    // 非根页返回由全局路由返回守卫处理；这里只负责根页退出应用，
    // 避免守卫放行后又被「再按一次退出」吞掉本次返回。
    if (getCurrentPages().length > 1) {
      return false;
    }

    const now = Date.now();
    if (firstBackTime == 0 || now - firstBackTime > duration) {
      firstBackTime = now;
      uni.showToast({
        title: '再按一次退出应用',
        position: 'bottom'
      });
      setTimeout(() => {
        // 时间窗内没有第二次触发则复位，避免过期时间窗被误判
        if (firstBackTime == now) {
          firstBackTime = 0;
        }
      }, duration);
      return true;
    }

    // 时间窗内再次触发，退出应用
    exitApplication();
    // 退出 API 已接管本次返回；再交回宿主默认返回会把应用移到后台而不是真正退出
    return true;
  });
}

/**
 * 退出应用（仅 App 端会走到这里）
 */
function exitApplication(): void {
  // 必须在关闭应用之前同步置为不可用，避免退出时页面 onHide 触发宿主 querySelector 错误
  setNavbarRuntimeActive(false);
  uni.exit();
}
