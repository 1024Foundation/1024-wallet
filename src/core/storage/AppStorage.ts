/**
 * App Storage
 *
 * 使用 MMKV 进行快速本地存储
 * 用于存储非敏感的应用数据
 */

import { createMMKV, type MMKV } from 'react-native-mmkv';

// ============================================
// Storage Instance
// ============================================
let storage: MMKV | null = null;

function getStorage(): MMKV {
  if (!storage) {
    storage = createMMKV({ id: 'wallet1024-app-storage' });
  }
  return storage;
}

// ============================================
// Storage Keys
// ============================================
export const StorageKeys = {
  // 钱包状态
  WALLET_INITIALIZED: 'wallet:initialized',
  BACKUP_COMPLETED: 'wallet:backup_completed',
  BACKUP_REMINDER_DISMISSED: 'wallet:backup_reminder_dismissed',

  // 账户
  ACCOUNTS: 'accounts:list',
  ACTIVE_ACCOUNT_ID: 'accounts:active_id',

  // 网络
  NETWORKS: 'networks:list',
  ACTIVE_NETWORK_ID: 'networks:active_id',
  LAST_EVM_CHAIN_ID: 'networks:last_evm_chain_id',
  LAST_SVM_CHAIN_ID: 'networks:last_svm_chain_id',

  // 设置
  BIOMETRICS_ENABLED: 'settings:biometrics_enabled',
  AUTO_LOCK_TIMEOUT: 'settings:auto_lock_timeout',
  LANGUAGE: 'settings:language',
  CURRENCY: 'settings:currency',
  THEME: 'settings:theme',

  // 浏览器
  BOOKMARKS: 'browser:bookmarks',
  HISTORY: 'browser:history',
  CONNECTED_SITES: 'browser:connected_sites',

  // 代币
  CUSTOM_TOKENS: 'tokens:custom',
  HIDDEN_TOKENS: 'tokens:hidden',
  PRICE_CACHE: 'tokens:price_cache',

  // 联系人
  CONTACTS: 'contacts:list',

  // 安全
  PHISHING_BLACKLIST: 'security:phishing_blacklist',
  ADDRESS_BLACKLIST: 'security:address_blacklist',
  CONTRACT_BLACKLIST: 'security:contract_blacklist',
} as const;

// ============================================
// App Storage Class
// ============================================
export class AppStorage {
  /**
   * 存储字符串
   */
  static setString(key: string, value: string): void {
    getStorage().set(key, value);
  }

  /**
   * 获取字符串
   */
  static getString(key: string): string | undefined {
    return getStorage().getString(key);
  }

  /**
   * 存储数字
   */
  static setNumber(key: string, value: number): void {
    getStorage().set(key, value);
  }

  /**
   * 获取数字
   */
  static getNumber(key: string): number | undefined {
    return getStorage().getNumber(key);
  }

  /**
   * 存储布尔值
   */
  static setBoolean(key: string, value: boolean): void {
    getStorage().set(key, value);
  }

  /**
   * 获取布尔值
   */
  static getBoolean(key: string): boolean | undefined {
    return getStorage().getBoolean(key);
  }

  /**
   * 存储 JSON 对象
   */
  static setObject<T>(key: string, value: T): void {
    getStorage().set(key, JSON.stringify(value));
  }

  /**
   * 获取 JSON 对象
   */
  static getObject<T>(key: string): T | undefined {
    const value = getStorage().getString(key);
    if (value) {
      try {
        return JSON.parse(value) as T;
      } catch {
        return undefined;
      }
    }
    return undefined;
  }

  /**
   * 删除键
   */
  static delete(key: string): void {
    getStorage().remove(key);
  }

  /**
   * 删除键 (别名)
   */
  static remove(key: string): void {
    getStorage().remove(key);
  }

  /**
   * 检查键是否存在
   */
  static contains(key: string): boolean {
    return getStorage().contains(key);
  }

  /**
   * 获取所有键
   */
  static getAllKeys(): string[] {
    return getStorage().getAllKeys();
  }

  /**
   * 清除所有数据
   */
  static clearAll(): void {
    getStorage().clearAll();
  }
}
