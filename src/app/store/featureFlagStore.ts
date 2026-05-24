/**
 * Feature Flag Store
 *
 * Zustand store 包装远程 feature flags，让 UI 组件可以响应式订阅
 */

import { create } from 'zustand';

import {
  type RemoteFeatureFlags,
  fetchRemoteFlags,
  getCachedFlags,
  getLastFetchedAt,
} from '@core/config/remoteFeatureFlags';

interface FeatureFlagState {
  /** 当前 flags（启动时立即从缓存读取，避免 UI 闪烁）*/
  flags: RemoteFeatureFlags;

  /** 是否正在拉取最新配置 */
  isRefreshing: boolean;

  /** 上次成功拉取时间戳 */
  lastFetchedAt: number | undefined;

  /**
   * 初始化：先用缓存渲染，再异步拉取最新
   * 适合 App 启动时调用一次
   */
  initialize: () => Promise<void>;

  /** 手动刷新（设置页可调用） */
  refresh: () => Promise<void>;
}

export const useFeatureFlagStore = create<FeatureFlagState>((set) => ({
  flags: getCachedFlags(),
  isRefreshing: false,
  lastFetchedAt: getLastFetchedAt(),

  initialize: async () => {
    // 缓存已经在初始 state 里读了，这里只负责异步刷新
    set({ isRefreshing: true });
    try {
      const latest = await fetchRemoteFlags();
      set({
        flags: latest,
        lastFetchedAt: getLastFetchedAt(),
      });
    } finally {
      set({ isRefreshing: false });
    }
  },

  refresh: async () => {
    set({ isRefreshing: true });
    try {
      const latest = await fetchRemoteFlags();
      set({
        flags: latest,
        lastFetchedAt: getLastFetchedAt(),
      });
    } finally {
      set({ isRefreshing: false });
    }
  },
}));
