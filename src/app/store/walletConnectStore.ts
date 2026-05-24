/**
 * WalletConnect Store
 *
 * WalletConnect 状态管理
 */

import { create } from 'zustand';

import {
  walletConnectManager,
  type SessionProposal,
  type SessionRequest,
  type WCSession,
} from '../../core';

// ============================================
// Types
// ============================================
interface WalletConnectState {
  // 状态
  isInitialized: boolean;
  isConnecting: boolean;
  sessions: WCSession[];
  pendingProposal: SessionProposal | null;
  pendingRequest: SessionRequest | null;
  error: string | null;

  // Actions
  initialize: () => Promise<void>;
  pair: (uri: string) => Promise<void>;
  approveProposal: () => Promise<void>;
  rejectProposal: () => void;
  approveRequest: (result: unknown) => Promise<void>;
  rejectRequest: () => Promise<void>;
  disconnectSession: (topic: string) => Promise<void>;
  disconnectAllSessions: () => Promise<void>;
  refreshSessions: () => void;
  clearPendingProposal: () => void;
  clearPendingRequest: () => void;
}

// ============================================
// Store
// ============================================
export const useWalletConnectStore = create<WalletConnectState>((set, get) => ({
  // Initial state
  isInitialized: false,
  isConnecting: false,
  sessions: [],
  pendingProposal: null,
  pendingRequest: null,
  error: null,

  /**
   * 初始化 WalletConnect
   */
  initialize: async () => {
    if (get().isInitialized) return;

    try {
      set({ isConnecting: true, error: null });

      // 设置回调
      walletConnectManager.setCallbacks({
        onSessionProposal: (proposal) => {
          set({ pendingProposal: proposal });
        },
        onSessionRequest: (request) => {
          set({ pendingRequest: request });
        },
        onSessionDelete: (_topic) => {
          get().refreshSessions();
        },
      });

      await walletConnectManager.initialize();

      set({
        isInitialized: true,
        isConnecting: false,
        sessions: walletConnectManager.getActiveSessions(),
      });
    } catch (error) {
      console.error('WalletConnect initialization failed:', error);
      set({
        error: error instanceof Error ? error.message : 'Initialization failed',
        isConnecting: false,
      });
    }
  },

  /**
   * 配对（扫码连接）
   */
  pair: async (uri: string) => {
    try {
      set({ isConnecting: true, error: null });
      await walletConnectManager.pair(uri);
      set({ isConnecting: false });
    } catch (error) {
      console.error('WalletConnect pairing failed:', error);
      set({
        error: error instanceof Error ? error.message : 'Pairing failed',
        isConnecting: false,
      });
      throw error;
    }
  },

  /**
   * 批准会话提案
   */
  approveProposal: async () => {
    const { pendingProposal } = get();
    if (!pendingProposal) return;

    try {
      await walletConnectManager.approveSession(pendingProposal);
      set({
        pendingProposal: null,
        sessions: walletConnectManager.getActiveSessions(),
      });
    } catch (error) {
      console.error('Approve proposal failed:', error);
      set({ error: error instanceof Error ? error.message : 'Approval failed' });
      throw error;
    }
  },

  /**
   * 拒绝会话提案
   */
  rejectProposal: async () => {
    const { pendingProposal } = get();
    if (!pendingProposal) return;

    try {
      await walletConnectManager.rejectSession(pendingProposal);
      set({ pendingProposal: null });
    } catch (error) {
      console.error('Reject proposal failed:', error);
    }
  },

  /**
   * 批准请求
   */
  approveRequest: async (result: unknown) => {
    const { pendingRequest } = get();
    if (!pendingRequest) return;

    try {
      await walletConnectManager.approveRequest(pendingRequest, result);
      set({ pendingRequest: null });
    } catch (error) {
      console.error('Approve request failed:', error);
      throw error;
    }
  },

  /**
   * 拒绝请求
   */
  rejectRequest: async () => {
    const { pendingRequest } = get();
    if (!pendingRequest) return;

    try {
      await walletConnectManager.rejectRequest(pendingRequest);
      set({ pendingRequest: null });
    } catch (error) {
      console.error('Reject request failed:', error);
    }
  },

  /**
   * 断开会话
   */
  disconnectSession: async (topic: string) => {
    try {
      await walletConnectManager.disconnectSession(topic);
      get().refreshSessions();
    } catch (error) {
      console.error('Disconnect session failed:', error);
      throw error;
    }
  },

  /**
   * 断开所有会话
   */
  disconnectAllSessions: async () => {
    try {
      await walletConnectManager.disconnectAllSessions();
      set({ sessions: [] });
    } catch (error) {
      console.error('Disconnect all sessions failed:', error);
      throw error;
    }
  },

  /**
   * 刷新会话列表
   */
  refreshSessions: () => {
    set({ sessions: walletConnectManager.getActiveSessions() });
  },

  /**
   * 清除待处理提案
   */
  clearPendingProposal: () => {
    set({ pendingProposal: null });
  },

  /**
   * 清除待处理请求
   */
  clearPendingRequest: () => {
    set({ pendingRequest: null });
  },
}));

