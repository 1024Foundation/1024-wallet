/**
 * Browser Module
 *
 * dApp 浏览器核心模块
 */

export * from './types';
export { browserManager } from './BrowserManager';
export {
  getInjectedScript,
  getInjectedScriptLegacy,
  type InjectedInitState,
  type SvmClusterId,
} from './injected';

