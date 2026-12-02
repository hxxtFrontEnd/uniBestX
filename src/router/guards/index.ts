/**
 * 业务守卫规则编排中心 (src/router/guards)
 *
 * 聚合所有业务守卫规则（停服维护、登录鉴权等），通过流水线责任链统一挂载至 router.beforeEach。
 */
import type {
  NextFunction,
  Router,
  RouteTarget
} from '@/uni_modules/route-bestX/index.uts';
import { buildGuardContext } from '@/uni_modules/route-bestX/index.uts';
import { maskSensitive } from '@/src/utils/report/error.ts';
import { hideToast } from '@/src/components/AppToast/toastService.ts';
import { guardMaintenance } from './guardMaintenance.ts';
import { guardLogin } from './guardLogin.ts';

/**
 * 对路由 URL 或合成值进行敏感信息脱敏（包括 query 中的 token/password/secret 等和手机号）
 */
function sanitizeUrl(rawUrl: string): string {
  if (rawUrl == '') {
    return '';
  }
  return maskSensitive(rawUrl);
}

/**
 * 对 query Map 严格按照白名单脱敏处理（抹除敏感 key 的具体值）
 */
function sanitizeQuery(query: Map<string, string>): Map<string, string> {
  const sanitized = new Map<string, string>();
  query.forEach((val, key) => {
    const k = key.toLowerCase();
    if (
      k.includes('token')
      || k.includes('password')
      || k.includes('pwd')
      || k.includes('secret')
      || k.includes('auth')
      || k.includes('ticket')
      || k.includes('credential')
    ) {
      sanitized.set(key, '****');
    }
    else {
      sanitized.set(key, maskSensitive(val));
    }
  });
  return sanitized;
}

/**
 * ## 业务前置守卫规则队列（责任链流水线模式）
 *
 * 核心执行机制：
 * 1. 数组内的规则按**自上而下**的顺序依次执行；
 * 2. 遇到任一未放行规则（`decision.pass == false`）立即改跳并短路中断，后续规则不再跑；
 * 3. 全部规则通过后，自动调用 `next()` 放行本次路由。
 *
 * ---
 *
 * 执行优先级排序：
 * 1. guardMaintenance: 系统维护公告拦截（最高优先级，停服维护时所有业务页面全部拦下跳转维护页）
 * 2. guardLogin: 登录认证与黑白名单策略拦截（基础身份校验）
 */
/**
 * 守卫责任链流水线执行函数
 */
function runGuardsPipeline(to: RouteTarget, from: RouteTarget, next: NextFunction, api?: string): void {
  // 统一装配中立的上下文事实
  const ctx = buildGuardContext(to, from, api ?? 'navigateTo');

  // 1. 系统维护公告拦截（最高优先级）
  const r1 = guardMaintenance(ctx);
  if (!r1.pass) {
    next(r1.redirect);
    return;
  }

  // 2. 登录认证拦截
  const r2 = guardLogin(ctx);
  if (!r2.pass) {
    next(r2.redirect);
    return;
  }

  // 全部规则放行
  next();
}

/**
 * 安装业务全局路由守卫与生命周期钩子（挂载至路由实例，幂等防重由 route-bestX 插件底层保障）
 */
export function setupRouteGuards(router: Router): void {
  // 1. 注册全局前置守卫（责任链流水线）
  router.beforeEach((to: RouteTarget, from: RouteTarget, next: NextFunction, api?: string): any | null => {
    const sanitizedTo = sanitizeUrl(to.fullPath != '' ? to.fullPath : to.path);
    const sanitizedFrom = sanitizeUrl(from.fullPath != '' ? from.fullPath : from.path);
    const sanitizedQuery = sanitizeQuery(to.query);
    // #ifdef H5 || WEB
    console.log(
      `%c[Router beforeEach]%c 路由跳转 %c to: %c${sanitizedTo} %c from: %c${sanitizedFrom} %c api: %c${api != null ? api : ''} %c name: %c${to.name != null ? to.name : ''}\n%c query: %o`,
      'background: #2563eb; color: #ffffff; padding: 2px 6px; border-radius: 3px; font-weight: bold;',
      'color: #2563eb; font-weight: bold;',
      'color: #64748b; font-weight: bold;',
      'color: #10b981; font-weight: bold;',
      'color: #64748b; font-weight: bold;',
      'color: #ea580c; font-weight: bold;',
      'color: #64748b; font-weight: bold;',
      'color: #8b5cf6; font-weight: bold;',
      'color: #64748b; font-weight: bold;',
      'color: #06b6d4; font-weight: bold;',
      'color: #f59e0b; font-weight: bold;',
      sanitizedQuery
    );
    // #endif
    // #ifndef H5 || WEB
    console.log(
      `\x1B[34m[Router beforeEach]\x1B[0m 路由跳转 to: \x1B[32m${sanitizedTo}\x1B[0m from: \x1B[33m${sanitizedFrom}\x1B[0m api: \x1B[35m${api != null ? api : ''}\x1B[0m name: \x1B[36m${to.name != null ? to.name : ''}\x1B[0m\n  \x1B[33mquery:\x1B[0m`,
      sanitizedQuery
    );
    // #endif
    if (sanitizedTo !== sanitizedFrom) {
      // 页面跳转时立即隐藏当前全局 Toast（无跨页面动画残留）
      hideToast(true);
    }
    runGuardsPipeline(to, from, next, api);
    return null;
  });

  // 2. 注册全局后置钩子（页面跳转完成、数据统计与埋点上报）
  router.afterEach((to: RouteTarget, from: RouteTarget, failure?: any | null) => {
    if (failure != null) {
      console.warn('[Router afterEach] 导航中断/异常:', failure);
      return;
    }
    const sanitizedTo = sanitizeUrl(to.fullPath != '' ? to.fullPath : to.path);
    const sanitizedFrom = sanitizeUrl(from.fullPath != '' ? from.fullPath : from.path);
    // #ifdef H5 || WEB
    console.log(
      `%c[Router afterEach]%c 路由完成 %c to: %c${sanitizedTo} %c from: %c${sanitizedFrom}`,
      'background: #10b981; color: #ffffff; padding: 2px 6px; border-radius: 3px; font-weight: bold;',
      'color: #10b981; font-weight: bold;',
      'color: #64748b; font-weight: bold;',
      'color: #10b981; font-weight: bold;',
      'color: #64748b; font-weight: bold;',
      'color: #ea580c; font-weight: bold;'
    );
    // #endif
    // #ifndef H5 || WEB
    console.log(
      `\x1B[32m[Router afterEach]\x1B[0m 路由完成 to: \x1B[32m${sanitizedTo}\x1B[0m from: \x1B[33m${sanitizedFrom}\x1B[0m`
    );
    // #endif
  });

  // 3. 注册全局路由错误捕获回调
  router.onError((error: any, to?: RouteTarget | null, from?: RouteTarget | null) => {
    console.error('[Router onError] 路由异常:', error, 'to:', to?.path, 'from:', from?.path);
  });
}
