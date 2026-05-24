/**
 * MWA Store
 *
 * Solana Mobile Wallet Adapter 状态管理
 */

import { create } from 'zustand';

import {
  mwaManager,
  MWAErrorCode,
  type MWAPendingRequest,
  type MWASession,
} from '../../core';

// ============================================
// Types
// ============================================
interface MWAState {
  // 状态
  sessions: MWASession[];
  pendingRequest: MWAPendingRequest | null;
  isProcessing: boolean;
  error: string | null;

  // Actions
  initialize: () => void;
  approveAuthorize: () => Promise<void>;
  approveSignTransactions: (privateKey: Uint8Array) => Promise<void>;
  approveSignMessages: (privateKey: Uint8Array) => Promise<void>;
  rejectRequest: (errorCode?: MWAErrorCode) => void;
  removeSession: (sessionId: string) => void;
  clearAllSessions: () => void;
  refreshSessions: () => void;
}

// ============================================
// Store
// ============================================
export const useMWAStore = create<MWAState>((set, get) => ({
  // Initial state
  sessions: [],
  pendingRequest: null,
  isProcessing: false,
  error: null,

  /**
   * 初始化
   */
  initialize: () => {
    // 设置回调
    mwaManager.setCallbacks({
      onAuthorizeRequest: (request) => {
        set({ pendingRequest: request });
      },
      onSignTransactionsRequest: (request) => {
        set({ pendingRequest: request });
      },
      onSignMessagesRequest: (request) => {
        set({ pendingRequest: request });
      },
      onSignAndSendRequest: (request) => {
        set({ pendingRequest: request });
      },
    });

    set({ sessions: mwaManager.getSessions() });
  },

  /**
   * 批准授权
   */
  approveAuthorize: async () => {
    const { pendingRequest } = get();
    if (!pendingRequest || pendingRequest.type !== 'authorize') return;

    try {
      set({ isProcessing: true, error: null });
      await mwaManager.approveAuthorize(pendingRequest.id);
      set({
        pendingRequest: null,
        sessions: mwaManager.getSessions(),
        isProcessing: false,
      });
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : 'Authorize failed',
        isProcessing: false,
      });
      throw error;
    }
  },

  /**
   * 批准签名交易
   */
  approveSignTransactions: async (privateKey: Uint8Array) => {
    const { pendingRequest } = get();
    if (!pendingRequest || pendingRequest.type !== 'sign_transactions') return;

    try {
      set({ isProcessing: true, error: null });
      await mwaManager.approveSignTransactions(pendingRequest.id, privateKey);
      set({ pendingRequest: null, isProcessing: false });
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : 'Sign failed',
        isProcessing: false,
      });
      throw error;
    }
  },

  /**
   * 批准签名消息
   */
  approveSignMessages: async (privateKey: Uint8Array) => {
    const { pendingRequest } = get();
    if (!pendingRequest || pendingRequest.type !== 'sign_messages') return;

    try {
      set({ isProcessing: true, error: null });
      await mwaManager.approveSignMessages(pendingRequest.id, privateKey);
      set({ pendingRequest: null, isProcessing: false });
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : 'Sign failed',
        isProcessing: false,
      });
      throw error;
    }
  },

  /**
   * 拒绝请求
   */
  rejectRequest: (errorCode: MWAErrorCode = MWAErrorCode.USER_DECLINED) => {
    const { pendingRequest } = get();
    if (!pendingRequest) return;

    mwaManager.rejectRequest(pendingRequest.id, errorCode);
    set({ pendingRequest: null });
  },

  /**
   * 删除会话
   */
  removeSession: (sessionId: string) => {
    mwaManager.removeSession(sessionId);
    set({ sessions: mwaManager.getSessions() });
  },

  /**
   * 清除所有会话
   */
  clearAllSessions: () => {
    mwaManager.clearAllSessions();
    set({ sessions: [] });
  },

  /**
   * 刷新会话列表
   */
  refreshSessions: () => {
    set({ sessions: mwaManager.getSessions() });
  },
}));

