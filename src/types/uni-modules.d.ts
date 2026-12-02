// ==========================================
// uni_modules 裸模块导入的 TS 侧 ambient 声明（非模块作用域文件）
//
// 【为什么需要这个文件】
// 这些 uni_modules 的入口是 `index.uts`（TS 不认识的扩展名），且其 package.json
// 未声明 types / main，于是下列写法在 VSCode / tsc 下报 TS2307「找不到模块」：
//     import { SomeModule } from '@/uni_modules/some-module'
// 项目原靠每个 .uts 配套的 `<name>.d.uts.ts` 间接解决（allowArbitraryExtensions），
// 该机制已按决策整体移除，故在此补回等价声明。
//
// 【为什么不能写进 src/types/uni.d.ts】
// 该文件末尾有 `export {}`，属「模块作用域」，其中的 `declare module` 会被 TS
// 当作「模块增强」而非「环境声明」，对**不存在的模块**完全无效。实测：uni.d.ts
// 里既有的 `declare module '@/src/router'`、`declare module '*.uvue'` 均已失效
// （`@/src/router` 与 `*.uvue` 导入仍报 TS2307）。故 ambient 声明必须落在本文件
// 这类「非模块作用域」的 .d.ts 中。
//
// 【代价（已知并接受）】
// 声明为 any 的成员在 VSCode / tsc 下无类型与补全；HBuilderX 真机编译不受影响
// （走其自带的 uni-app x 解析，不读本文件）。
//
// ⚠️ 本文件必须保持「非模块作用域」（禁止出现顶层 import / export），
// 否则 `declare module` 会被当作模块增强而失效。
// ==========================================

// ---------- .uvue 单文件组件通配 ----------
// uni.d.ts 中的同名声明因模块作用域而失效（见上），此处补齐。
declare module '*.uvue' {
  const component: any;
  export default component;
}

declare module '*.vue' {
  const component: any;
  export default component;
}

// ---------- lime-i18n ----------
// 真源：uni_modules/lime-i18n/common/index.uts
declare module '@/uni_modules/lime-i18n' {
  export function createI18n(options?: any): any;
  export function useI18n(options?: any): any;
}

// ---------- lime-dayuts ----------
// 真源：uni_modules/lime-dayuts/index.ts
declare module '@/uni_modules/lime-dayuts' {
  export function dayuts(...args: any[]): any;
}

// ---------- z-paging-x 组件实例类型（<z-paging-x ref="pagingX"> 中 ref 的类型） ----------
// 真源：uni_modules/z-paging-x/components/z-paging-x/types/index.uts 的 ZPagingXInstance
type ZPagingXComponentPublicInstance = import('vue').ComponentPublicInstance & {
  reload: () => void;
  refresh: () => void;
  complete: (data: any[] | null) => void;
  completeByTotal: (data: any[] | null, total: number) => void;
  completeByNoMore: (data: any[] | null, nomore: boolean) => void;
  completeByError: () => void;
  endRefresh: () => void;
  clear: () => void;
  scrollToTop: (animate: boolean) => void;
  scrollToBottom: (animate: boolean) => void;
  scrollToY: (y: number, animate: boolean) => void;
};

// ---------- platform.uts（编译期 #ifdef 平台常量叶子模块） ----------
declare module '@/src/config/env/platform.uts' {
  export const platform: string;
  export const appPlatform: string;
  export const uvueTargetLanguage: string;
  export const utsPlatform: string;
  export const isH5: boolean;
  export const isWeb: boolean;
  export const isAppAndroid: boolean;
  export const isAppIOS: boolean;
  export const isAppHarmony: boolean;
  export const isApp: boolean;
  export const isAppPlus: boolean;
  export const isMp: boolean;
  export const isMpWeixin: boolean;
  export const isMpAlipay: boolean;
  export const isMpBaidu: boolean;
  export const isMpToutiao: boolean;
  export const isMpKuaishou: boolean;
  export const isMpQQ: boolean;
  export const isMpLark: boolean;
  export const isMpJD: boolean;
  export const isMpXHS: boolean;
  export const isMp360: boolean;
  export const isMpHarmony: boolean;
  export const isAppX: boolean;
  export const isUVue: boolean;
  export const isAppXVapor: boolean;
  export const isH5Weixin: boolean;
  export const isH5Weibo: boolean;
  export const isH5Alipay: boolean;
}

// ---------- request-bestX ----------
declare module '@/uni_modules/request-bestX/index.uts' {
  const anyExport: any;
  export type HttpRequestConfig = Record<string, any>;
  export type HttpClientOptions = Record<string, any>;
  export type RespondedOptions = Record<string, any>;
  export type DownloadResult = Record<string, any>;
  export type RequestConfig = Record<string, any>;
  export type RequestResponse<T = any> = Record<string, any> & { data?: T };
  export type RequestClient = any;
  export type RequestInterceptor = any;
  export type ResponseInterceptor = any;
  export class HttpError extends Error {
    statusCode?: number;
    code?: number | string;
    data?: any;
    constructor(message?: string, code?: number | string, data?: any);
  }
  export class HttpClient {
    constructor(options?: HttpClientOptions);
    request<T = any>(config: HttpRequestConfig): Promise<T>;
    get<T = any>(url: string, params?: any, config?: HttpRequestConfig): Promise<T>;
    post<T = any>(url: string, data?: any, config?: HttpRequestConfig): Promise<T>;
    put<T = any>(url: string, data?: any, config?: HttpRequestConfig): Promise<T>;
    delete<T = any>(url: string, params?: any, config?: HttpRequestConfig): Promise<T>;
    upload<T = any>(urlOrConfig: string | HttpRequestConfig, config?: HttpRequestConfig): Promise<T>;
    download(urlOrConfig: string | HttpRequestConfig, config?: HttpRequestConfig): Promise<DownloadResult>;
    [key: string]: any;
  }
  export const ContentTypeEnum: Record<string, string>;
  export const defaultLifecycle: Record<string, any>;
  export const cloneConfig: (...args: any[]) => HttpRequestConfig;
  export const createHttpClient: (...args: any[]) => HttpClient;
  export const extractErrorMessage: (...args: any[]) => string;
  export const extractStatusCode: (...args: any[]) => number;
  export const createRequest: (...args: any[]) => any;
  export const RequestClientError: any;
  export const request: any;
  export const createHttp: (...args: any[]) => any;
  export default anyExport;
}

// ---------- route-bestX ----------
declare module '@/uni_modules/route-bestX/index.uts' {
  export type RouteLocationNormalized = Record<string, any>;
  export type RouteGuardContext = Record<string, any>;
  export type RouteTarget = Record<string, any>;
  export type GuardResult = {
    pass: boolean;
    redirect?: string;
    replace?: boolean;
    [key: string]: any;
  };
  export type NextFunction = (nextTarget?: any) => void;
  export type RouteBeforeGuard = (to: any, from: any, next?: any) => any;
  export type RouteAfterHook = (to: any, from: any) => void;
  export type RouteErrorHook = (err: any) => void;
  export type RouterOptions = Record<string, any>;
  export type Router = any;
  export const createRouter: (options?: RouterOptions) => any;
  export const setPageMetaJson: (json: string | Record<string, any>) => void;
  export const useRoute: () => any;
  export const useRouter: () => any;
  export const checkDirectEntry: (options?: any) => void;
  export const interceptNativeBack: () => boolean;
  export const interceptNativeTabSwitch: (...args: any[]) => any;
  export const getCurrentPath: () => string;
  export const getRouteMeta: (path: string) => Record<string, any> | null;
  export const isSamePath: (a: string, b: string) => boolean;
  export const isBypassInterceptorOnce: () => boolean;
  export const setBypassInterceptorOnce: (val: boolean) => void;
  export const setBeforeSyncRouteHook: (hook: (...args: any[]) => void) => void;
  export const markSilentNavigateBack: (delta?: number | string) => void;
  export const applyRouteFromUrl: (url: string) => void;
  export const cleanPath: (path: string) => string;
  export const parseUrlToObj: (url: string) => { path: string; query: Map<string, string> };
  export const buildGuardContext: (...args: any[]) => RouteGuardContext;
  export const runRouterGuard: (...args: any[]) => GuardResult;
  export const runAfterEachHooks: (...args: any[]) => void;
  export const syncRouteState: () => void;
  export const routeState: Record<string, any>;
  export const normalizePath: (path: string) => string;
  export const parseQuery: (url: string) => Record<string, any>;
}
