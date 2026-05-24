/**
 * Remote Feature Flags
 *
 * 远程功能开关：从 Vercel 静态 JSON 拉取，本地缓存
 * 用于控制 Tab 显隐等无需后端的运行时开关
 *
 * 工作原理：
 * - 启动时异步拉取最新配置（不阻塞 UI）
 * - 拉取成功后写入 MMKV 缓存
 * - 拉取失败时使用上次缓存的值
 * - 如果从未拉取过，回退到 DEFAULT_FLAGS
 */

import { AppStorage } from '@core/storage/AppStorage';

import { REMOTE_CONFIG_URL } from './index';

// ============================================
// Types
// ============================================
export interface RemoteFeatureFlags {
  /** 配置版本号，便于以后扩展 */
  version: number;

  /** 最后一次更新时间（仅供调试展示） */
  updatedAt?: string;

  /** Tab 显隐控制 */
  tabs: {
    /** 1024EX 浏览器 Tab */
    ex: boolean;
  };
}

// ============================================
// Constants
// ============================================
const STORAGE_KEY = 'remote_feature_flags:cache';
const TIMESTAMP_KEY = 'remote_feature_flags:fetched_at';
const FETCH_TIMEOUT_MS = 5000;

/**
 * 默认值：网络失败 + 无缓存时使用
 *
 * 一般保守地把可关闭的功能默认设为 false，
 * 这样如果 Vercel 挂了或被墙，用户至少能用核心钱包功能
 */
export const DEFAULT_FLAGS: RemoteFeatureFlags = {
  version: 0,
  tabs: {
    ex: false,
  },
};

// ============================================
// Internal Helpers
// ============================================

/**
 * 合并远程返回的部分 flags 和默认值
 * 防止远程配置缺字段时崩溃
 */
function mergeWithDefaults(remote: Partial<RemoteFeatureFlags>): RemoteFeatureFlags {
  return {
    version: remote.version ?? DEFAULT_FLAGS.version,
    updatedAt: remote.updatedAt,
    tabs: {
      ...DEFAULT_FLAGS.tabs,
      ...(remote.tabs ?? {}),
    },
  };
}

/**
 * 带超时的 fetch
 */
async function fetchWithTimeout(url: string, timeoutMs: number): Promise<Response> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(url, {
      signal: controller.signal,
      cache: 'no-cache',
    });
    return response;
  } finally {
    clearTimeout(timeoutId);
  }
}

// ============================================
// Public API
// ============================================

/**
 * 同步读取缓存的 flags（用于启动时立即渲染）
 *
 * 优先级：MMKV 缓存 > DEFAULT_FLAGS
 */
export function getCachedFlags(): RemoteFeatureFlags {
  const cached = AppStorage.getObject<RemoteFeatureFlags>(STORAGE_KEY);
  if (cached) {
    return mergeWithDefaults(cached);
  }
  return DEFAULT_FLAGS;
}

/**
 * 异步拉取最新 flags 并更新缓存
 *
 * 不抛异常 - 失败时返回缓存值
 */
export async function fetchRemoteFlags(): Promise<RemoteFeatureFlags> {
  try {
    const response = await fetchWithTimeout(REMOTE_CONFIG_URL, FETCH_TIMEOUT_MS);

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    const json = (await response.json()) as Partial<RemoteFeatureFlags>;
    const merged = mergeWithDefaults(json);

    AppStorage.setObject(STORAGE_KEY, merged);
    AppStorage.setNumber(TIMESTAMP_KEY, Date.now());

    return merged;
  } catch (error) {
    if (__DEV__) {
      console.warn('[remoteFeatureFlags] fetch failed, using cache:', error);
    }
    return getCachedFlags();
  }
}

/**
 * 上次成功拉取的时间戳（用于调试展示）
 */
export function getLastFetchedAt(): number | undefined {
  return AppStorage.getNumber(TIMESTAMP_KEY);
}

/**
 * 清除缓存（用于调试 / 设置里的「重置」）
 */
export function clearFlagsCache(): void {
  AppStorage.delete(STORAGE_KEY);
  AppStorage.delete(TIMESTAMP_KEY);
}
