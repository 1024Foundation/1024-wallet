/**
 * Token Store
 *
 * 代币状态管理
 */

import { create } from 'zustand';

import {
  tokenManager,
  type TokenInfo,
  type TokenWithBalance,
  type AddTokenRequest,
} from '../../core';

import { useAccountStore } from './accountStore';
import { useNetworkStore } from './networkStore';

// ============================================
// Types
// ============================================
interface TokenState {
  // 状态
  tokens: TokenWithBalance[];
  isLoading: boolean;
  isRefreshing: boolean;
  error: string | null;
  lastUpdated: number | null;

  // Actions
  fetchTokens: () => Promise<void>;
  refreshTokens: () => Promise<void>;
  addCustomToken: (request: AddTokenRequest) => Promise<TokenInfo>;
  removeCustomToken: (tokenId: string) => void;
  hideToken: (tokenId: string) => void;
  showToken: (tokenId: string) => void;
  getTokenById: (tokenId: string) => TokenWithBalance | undefined;
}

// ============================================
// Store
// ============================================
export const useTokenStore = create<TokenState>((set, get) => ({
  // Initial state
  tokens: [],
  isLoading: false,
  isRefreshing: false,
  error: null,
  lastUpdated: null,

  /**
   * 获取当前链和账户的代币列表
   */
  fetchTokens: async () => {
    const activeChain = useNetworkStore.getState().activeChain;
    const { activeEVMAccount, activeSVMAccount } = useAccountStore.getState();
    const activeAccount =
      activeChain?.family === 'EVM' ? activeEVMAccount : activeSVMAccount;

    if (!activeChain || !activeAccount) {
      set({ tokens: [], error: null });
      return;
    }

    set({ isLoading: true, error: null });

    try {
      const tokens = await tokenManager.getAllBalances(
        activeChain.id,
        activeAccount.address
      );

      // 按余额排序（原生代币优先，然后按 USD 价值排序）
      tokens.sort((a, b) => {
        if (a.isNative) return -1;
        if (b.isNative) return 1;

        const aValue = parseFloat(a.balance.formattedBalance) || 0;
        const bValue = parseFloat(b.balance.formattedBalance) || 0;
        return bValue - aValue;
      });

      set({
        tokens,
        isLoading: false,
        lastUpdated: Date.now(),
      });
    } catch (error) {
      console.error('Failed to fetch tokens:', error);
      set({
        error: error instanceof Error ? error.message : '获取代币失败',
        isLoading: false,
      });
    }
  },

  /**
   * 刷新代币列表
   */
  refreshTokens: async () => {
    set({ isRefreshing: true });
    await get().fetchTokens();
    set({ isRefreshing: false });
  },

  /**
   * 添加自定义代币
   */
  addCustomToken: async (request: AddTokenRequest) => {
    try {
      const token = await tokenManager.addCustomToken(request);
      // 刷新列表
      await get().fetchTokens();
      return token;
    } catch (error) {
      console.error('Failed to add custom token:', error);
      throw error;
    }
  },

  /**
   * 删除自定义代币
   */
  removeCustomToken: (tokenId: string) => {
    tokenManager.removeCustomToken(tokenId);
    set(state => ({
      tokens: state.tokens.filter(t => t.id !== tokenId),
    }));
  },

  /**
   * 隐藏代币
   */
  hideToken: (tokenId: string) => {
    tokenManager.hideToken(tokenId);
    set(state => ({
      tokens: state.tokens.filter(t => t.id !== tokenId),
    }));
  },

  /**
   * 显示代币
   */
  showToken: (tokenId: string) => {
    tokenManager.showToken(tokenId);
    get().fetchTokens();
  },

  /**
   * 根据 ID 获取代币
   */
  getTokenById: (tokenId: string) => {
    return get().tokens.find(t => t.id === tokenId);
  },
}));

