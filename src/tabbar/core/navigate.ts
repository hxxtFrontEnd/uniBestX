import { curIdx, getTabbarHostPage, isPageTabbar, setCurIdx, setCurIdxByPath, tabbarList } from './state.ts';
import { readTabPageFullPath, setTabPageUrl, syncTabPageHostUrl } from './tab-page.ts';
import { isNativeTabbar, isSinglePageTabbar, needHideNativeTabbar, selectedTabbarStrategy, TABBAR_STRATEGY_MAP } from './strategy.ts';
import { customTabbarConfig } from '../adapters/config.ts';
import {
  applyRouteFromUrl,
  isSamePath,
  markSilentNavigateBack,
  parseUrlToObj,
  routeState,
  setBypassInterceptorOnce,
  useRouter
} from '@/uni_modules/route-bestX/index.uts';
import { runTabNavigationGuard } from './tab-navigation.ts';
import { safeHideNativeTabBar } from './native.ts';

/** 中间鼓包 tabbarItem 点击事件（核心导航行为） */
function handleClickBulge(url: string = '/src/pages/ai/ai'): void {
  useRouter().push(url);
}

/** 读取当前页面或虚拟 Tab 的完整 URL，作为下一次切换的来源。 */
function readCurrentTabFullPath(): string {
  try {
    const pages = getCurrentPages();
    if (pages.length > 0) {
      const topRoute = pages[pages.length - 1].route ?? '';
      const hostPage = getTabbarHostPage();
      if (topRoute != '' && !isSamePath(topRoute, hostPage)) {
        if (routeState.fullPath != '' && !isSamePath(routeState.path, hostPage)) {
          return routeState.fullPath;
        }
        return topRoute.startsWith('/') ? topRoute : `/${topRoute}`;
      }
    }
  }
  catch { }

  const index = curIdx.value;
  if (index < 0 || index >= tabbarList.length) {
    return '';
  }
  return readTabPageFullPath(tabbarList[index].pagePath);
}

/**
 * 模式 4 的 Tab 切换前置钩子入口。
 *
 * 同步或异步完成前置操作后调用 next(true) 才会真正切换；next(false) 保持当前 Tab。
 * 非模式 4 继续走原生 Tab 切换，不受该钩子影响。
 *
 * @param url 目标 Tab 页面地址
 * @param api 触发来源：tabClick / router / hostQuery / switchTabbar
 */
export function switchTabbar(url: string, api: string = 'switchTabbar'): void {
  if (!isSinglePageTabbar) {
    performSwitchTabbar(url, api);
    return;
  }
  // 模式 4 经 Router.switchTab() 进入时，路由层已用 api: switchTab 执行过守卫；
  // 这里只落地虚拟 Tab，避免同一次导航再以 api: router 重复执行一次 beforeEach。
  if (api == 'router') {
    performSwitchTabbar(url, api);
    return;
  }
  const fromUrl = readCurrentTabFullPath();
  runTabNavigationGuard(fromUrl, url, api, (allowed: boolean): void => {
    if (allowed) {
      performSwitchTabbar(url, api);
    }
  });
}

/**
 * 模式 4 返回目标修正。
 *
 * 从子页面返回时，物理页面栈的上一页只会是宿主页；若直接交给守卫，
 * `to` 会错误地变成宿主首页。这里按当前激活索引还原成对应的虚拟 Tab 路径及 query。
 * 非模式 4、或返回目标本就不是 TabBar 页面时，原样返回，不影响普通页面返回。
 */
export function resolveTabbarBackTarget(url: string): string {
  if (!isSinglePageTabbar) {
    return url;
  }
  const targetPath = parseUrlToObj(url).path;
  if (!isPageTabbar(targetPath)) {
    return url;
  }
  const index = curIdx.value;
  if (index < 0 || index >= tabbarList.length) {
    return url;
  }
  return readTabPageFullPath(tabbarList[index].pagePath);
}

// #ifdef H5 || WEB
/**
 * H5 的 switchTab 协议会把 URL 截成 path（见 uni-h5 createNormalizeUrl），
 * 导航成功后在地址栏补回 query，避免 router.push({ path, query }) 的地址栏丢参。
 */
function restoreSwitchTabQueryOnH5(url: string): void {
  if (typeof window == 'undefined') {
    return;
  }
  const queryIndex = url.indexOf('?');
  if (queryIndex < 0) {
    return;
  }
  const path = url.slice(0, queryIndex);
  const query = url.slice(queryIndex);
  // switchTab 成功时，同路径旧 Tab 的 onPageShow 可能已用缓存的旧 options
  // 覆盖了 routeState 与 useRoute 快照；这里按地址栏真实目标再落盘一次。
  applyRouteFromUrl(url);
  const nextUrl = window.location.hash.startsWith('#/')
    ? `#${path}${query}`
    : `${window.location.pathname}${query}`;
  const replaceHistoryUrl: () => void = (): void => {
    try {
      window.history.replaceState(window.history.state, '', nextUrl);
    }
    catch { }
  };
  try {
    const app: any = getApp();
    const appVm: any = app.vm;
    if (appVm == null) {
      replaceHistoryUrl();
      return;
    }
    const vueRouter: any = appVm.$router;
    if (vueRouter == null || typeof vueRouter.replace != 'function') {
      replaceHistoryUrl();
      return;
    }
    // 同时更新 Vue Router 的内部历史；否则进入二级页返回时，
    // popstate 会按旧的无参路径还原，地址栏 query 再次丢失。
    vueRouter.replace(url).then(
      (): void => {},
      (_err: any): void => {
        replaceHistoryUrl();
      }
    );
  }
  catch {
    replaceHistoryUrl();
  }
}
// #endif

/**
 * 根据当前 TabBar 模式安全跳转到指定的 Tabbar 页面
 * - 模式 1 / 模式 2 (具备原生底座配置)：调用 uni.switchTab，保留页面缓存
 * - 模式 0 / 模式 3 (无原生配置)：调用 uni.redirectTo
 * 内部自动同步激活索引
 * @param url 目标 tabbar 页面地址，**必须带前导斜杠**且已在 pages.json 的 tabBar 中声明；
 *            单一 tabbar（单页仿真）模式下用于定位虚拟 Tab，并同步该 Tab 的 query；
 *            沙盒调试时目标页未编译，会退化为 toast 提示而非崩溃
 */
function performSwitchTabbar(url: string, api: string = 'switchTabbar'): void {
  const normalizedUrl = url.startsWith('/') ? url : `/${url}`;
  if (isSinglePageTabbar) {
    const hostPage = getTabbarHostPage();
    let isAtHost = false;
    let hostDelta = -1;
    try {
      const pages = getCurrentPages();
      if (pages.length > 0) {
        const currentRoute = pages[pages.length - 1].route ?? '';
        isAtHost = isSamePath(currentRoute, hostPage);
        if (!isAtHost) {
          let hostIndex = -1;
          for (let i = 0; i < pages.length; i++) {
            const r = pages[i].route as string;
            if (isSamePath(r, hostPage)) {
              hostIndex = i;
              break;
            }
          }
          if (hostIndex >= 0) {
            hostDelta = pages.length - 1 - hostIndex;
          }
        }
      }
      else {
        isAtHost = true;
      }
    }
    catch {
      isAtHost = true;
    }

    // 已经在宿主页内（无真实页面切换）：直接同步虚拟路由和激活索引
    if (isAtHost) {
      setTabPageUrl(normalizedUrl);
      applyRouteFromUrl(normalizedUrl);
      setCurIdxByPath(normalizedUrl);
      syncTabPageHostUrl(url);
      return;
    }

    // 当前在子页面：需退回宿主页。为了防止返回失败导致状态不一致，不可提前修改激活项/query/fullPath
    const prevCurIdx = curIdx.value;
    const prevFullPath = routeState.fullPath;
    const prevTabPageUrl = (curIdx.value >= 0 && curIdx.value < tabbarList.length) ? readTabPageFullPath(tabbarList[curIdx.value].pagePath) : '';

    const applyState = () => {
      setTabPageUrl(normalizedUrl);
      applyRouteFromUrl(normalizedUrl);
      setCurIdxByPath(normalizedUrl);
      syncTabPageHostUrl(url);
    };

    const rollbackState = () => {
      setCurIdx(prevCurIdx);
      if (prevFullPath != '') {
        applyRouteFromUrl(prevFullPath);
      }
      if (prevTabPageUrl != '') {
        setTabPageUrl(prevTabPageUrl);
      }
    };

    if (hostDelta > 0) {
      markSilentNavigateBack(1);
      uni.navigateBack({
        delta: hostDelta,
        success: () => {
          applyState();
        },
        fail: (_err: any) => {
          rollbackState();
        }
      });
      return;
    }

    uni.reLaunch({
      url: hostPage,
      success: (_res: any) => {
        applyState();
      },
      fail: (_err: any) => {
        rollbackState();
      }
    });
    return;
  }
  setCurIdxByPath(normalizedUrl);
  if (selectedTabbarStrategy == TABBAR_STRATEGY_MAP.CUSTOM_TABBAR_WITHOUT_NATIVE || selectedTabbarStrategy == TABBAR_STRATEGY_MAP.NO_TABBAR) {
    // 模式 0/3 通过 router 进入时，Router.switchTab() 已执行过本次守卫；
    // redirectTo 的底层拦截器只需放行，避免同一次导航重复触发 beforeEach。
    // 仅限定 router 来源，TabBar 点击等入口仍由 redirectTo 拦截器正常执行守卫。
    if (api == 'router') {
      setBypassInterceptorOnce(true);
    }
    uni.redirectTo({
      url: normalizedUrl,
      fail: (_err: any) => {
        uni.navigateTo({
          url: normalizedUrl,
          fail: () => {
            uni.showToast({
              title: '沙盒调试中：目标页面未编译',
              icon: 'none'
            });
          }
        });
      }
    });
  }
  else {
    if (needHideNativeTabbar) {
      safeHideNativeTabBar();
    }
    uni.switchTab({
      url: normalizedUrl,
      // #ifdef H5 || WEB
      success: (_res: any) => {
        restoreSwitchTabQueryOnH5(normalizedUrl);
      },
      // #endif
      fail: (_err: any) => {
        uni.redirectTo({
          url: normalizedUrl,
          fail: () => {
            uni.showToast({
              title: '沙盒调试中：目标页面未编译',
              icon: 'none'
            });
          }
        });
      }
    });
  }
}

/** 路由切换节流锁，防止快速连击导致原生视图切换重叠错乱 */
let isSwitchingTab = false;
let switchTabTimer: number | null = null;

/**
 * 重置路由切换节流锁，清理未完成的异步定时器
 */
export function resetTabSwitchThrottle(): void {
  if (switchTabTimer != null) {
    clearTimeout(switchTabTimer as number);
    switchTabTimer = null;
  }
  isSwitchingTab = false;
}

/**
 * 点击 tab 切换路由跳转逻辑
 * @param index 被点击的 tab 下标，**从 0 开始、对应 tabbarList 的顺序**（不是页面栈下标）；
 *              以下情况会被静默忽略：与当前激活项相同、下标越界、或落在 250ms 防连击锁内
 */
export function handleTabbarClick(index: number): void {
  if (index == curIdx.value || isSwitchingTab) {
    return;
  }
  const list = tabbarList;
  if (list.length <= index) {
    return;
  }
  if (isSinglePageTabbar) {
    // 模式 4 点击与 switchTabbar() 共用同一条带守卫的虚拟导航链路
    switchTabbar(list[index].pagePath, 'tabClick');
    return;
  }
  if (list[index].isBulge) {
    handleClickBulge(list[index].pagePath.length > 0 ? list[index].pagePath : '/src/pages/ai/ai');
    return;
  }
  isSwitchingTab = true;
  const url = list[index].pagePath;
  setCurIdx(index);
  switchTabbar(url);
  if (switchTabTimer != null) {
    clearTimeout(switchTabTimer as number);
  }
  switchTabTimer = (setTimeout((): void => {
    isSwitchingTab = false;
    switchTabTimer = null;
  }, 250) as any) as number;
}

/**
 * 初始化原生 TabBar 中间按钮 (midButton) 点击监听
 * 仅在原生 TabBar 模式 (模式 1) 且配置了 midButton 时自动注册
 */
export function initNativeMidButtonTap(): void {
  if (!isNativeTabbar || customTabbarConfig.midButton == null) {
    return;
  }
  // #ifndef MP
  try {
    const mid = customTabbarConfig.midButton;
    const targetUrl = (mid != null && mid.pagePath != null && mid.pagePath!.length > 0)
      ? mid.pagePath!
      : '/src/pages/ai/ai';
    // 显式标注回调类型，规避 UTS 无法推断匿名函数参数类型（error23）
    const onMidButtonTap: () => void = (): void => {
      handleClickBulge(targetUrl);
    };
    uni.onTabBarMidButtonTap(onMidButtonTap);
  }
  catch (e) {
    console.warn('onTabBarMidButtonTap registration error', e);
  }
  // #endif
}
