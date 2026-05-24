/**
 * DApp Request Store
 *
 * 单一来源的待审批请求总线。dApp WebView 桥接 (`useDappWebViewBridge`)
 * 把需要用户确认的请求入队到 `pendingRequest`，根级 `<DappRequestModal />`
 * 监听并渲染对应的确认 UI。审批/拒绝后通过 `resolve` / `reject` 直接回到
 * 桥接层，由桥接层再 `injectJavaScript` 把结果送回 dApp。
 *
 * 并发策略：同一时刻最多一个 pending request。如果旧的还没完成，新的会被
 * 直接以 4001 拒绝（"User rejected"）—— 这与 MetaMask 行为一致，防止
 * 恶意 dApp 用多个并发请求 spam 用户。
 */

import { create } from 'zustand';

// ============================================
// Types
// ============================================

export type DappRequestKind =
  | 'connect-evm'
  | 'connect-svm'
  | 'switch-evm-chain'
  | 'sign-message-evm'
  | 'sign-message-svm'
  | 'sign-typed-data'
  | 'send-evm-tx'
  | 'sign-svm-tx'
  | 'sign-all-svm-tx'
  | 'sign-and-send-svm-tx';

export type DappRequestResolver = (value: unknown) => void;
export type DappRequestRejecter = (error: { code: number; message: string }) => void;

export interface DappRequest {
  /** Internal id (used for de-dup + cancellation). */
  id: string;
  kind: DappRequestKind;
  /** dApp origin, e.g. `https://1024ex.com`. */
  origin: string;
  /** dApp document title. */
  title?: string;
  /** dApp favicon URL. */
  favicon?: string;
  /** Chain id this request targets (CAIP-2 for EVM, custom for SVM). */
  chainId?: string;
  /**
   * Solana cluster id for SVM requests (e.g. `solana:mainnet`, `1024:testnet`).
   */
  svmChainId?: string;
  /** Raw method-specific payload (see request router for shapes). */
  params: unknown;
  resolve: DappRequestResolver;
  reject: DappRequestRejecter;
  /** Created timestamp (used for diagnostics + auto-timeout if needed). */
  createdAt: number;
}

interface DappRequestState {
  pendingRequest: DappRequest | null;
  enqueue: (req: Omit<DappRequest, 'createdAt'>) => void;
  /** Approve the current request with a result. */
  approve: (id: string, result: unknown) => void;
  /** Reject the current request. */
  reject: (id: string, error?: { code?: number; message?: string }) => void;
  /** Force-clear without responding (used on WebView teardown). */
  clear: () => void;
}

// ============================================
// Store
// ============================================

export const useDappRequestStore = create<DappRequestState>((set, get) => ({
  pendingRequest: null,

  enqueue: (req) => {
    const current = get().pendingRequest;
    if (current) {
      // A modal is already on screen; reject the newcomer per MetaMask-style
      // single-request semantics so dApps don't pile up confirmations.
      req.reject({ code: 4001, message: 'Another request is already pending' });
      return;
    }
    set({
      pendingRequest: {
        ...req,
        createdAt: Date.now(),
      },
    });
  },

  approve: (id, result) => {
    const current = get().pendingRequest;
    if (!current || current.id !== id) return;
    try {
      current.resolve(result);
    } finally {
      set({ pendingRequest: null });
    }
  },

  reject: (id, error) => {
    const current = get().pendingRequest;
    if (!current || current.id !== id) return;
    try {
      current.reject({
        code: error?.code ?? 4001,
        message: error?.message ?? 'User rejected the request',
      });
    } finally {
      set({ pendingRequest: null });
    }
  },

  clear: () => {
    const current = get().pendingRequest;
    if (current) {
      try {
        current.reject({ code: 4900, message: 'Disconnected' });
      } catch {
        // swallow — best-effort cleanup
      }
    }
    set({ pendingRequest: null });
  },
}));
