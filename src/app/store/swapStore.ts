/**
 * Swap Store
 *
 * DEX 交换状态管理
 */

import { create } from 'zustand';

import {
  swapManager,
  type SwapQuote,
  type SwapToken,
  type SwapHistoryItem,
  POPULAR_EVM_TOKENS,
  POPULAR_SOL_TOKENS,
} from '../../core';

// ============================================
// Types
// ============================================
interface SwapState {
  // 状态
  fromToken: SwapToken | null;
  toToken: SwapToken | null;
  fromAmount: string;
  toAmount: string;
  quote: SwapQuote | null;
  isLoading: boolean;
  error: string | null;
  slippage: number;
  history: SwapHistoryItem[];

  // Actions
  setFromToken: (token: SwapToken) => void;
  setToToken: (token: SwapToken) => void;
  setFromAmount: (amount: string) => void;
  swapTokens: () => void;
  fetchQuote: (chainId: string, userAddress: string) => Promise<void>;
  setSlippage: (slippage: number) => void;
  loadHistory: () => void;
  clearQuote: () => void;
  getPopularTokens: (chainFamily: 'EVM' | 'SVM') => SwapToken[];
}

// ============================================
// Store
// ============================================
export const useSwapStore = create<SwapState>((set, get) => ({
  // Initial state
  fromToken: null,
  toToken: null,
  fromAmount: '',
  toAmount: '',
  quote: null,
  isLoading: false,
  error: null,
  slippage: 0.5,
  history: [],

  /**
   * 设置来源代币
   */
  setFromToken: (token: SwapToken) => {
    set({ fromToken: token, quote: null, toAmount: '' });
  },

  /**
   * 设置目标代币
   */
  setToToken: (token: SwapToken) => {
    set({ toToken: token, quote: null, toAmount: '' });
  },

  /**
   * 设置输入金额
   */
  setFromAmount: (amount: string) => {
    set({ fromAmount: amount, quote: null, toAmount: '' });
  },

  /**
   * 交换代币位置
   */
  swapTokens: () => {
    const { fromToken, toToken, toAmount } = get();
    set({
      fromToken: toToken,
      toToken: fromToken,
      fromAmount: toAmount,
      toAmount: '',
      quote: null,
    });
  },

  /**
   * 获取报价
   */
  fetchQuote: async (chainId: string, userAddress: string) => {
    const { fromToken, toToken, fromAmount, slippage } = get();

    if (!fromToken || !toToken || !fromAmount || parseFloat(fromAmount) <= 0) {
      return;
    }

    set({ isLoading: true, error: null });

    try {
      // 转换金额为原始值
      const rawAmount = (
        parseFloat(fromAmount) * 10 ** fromToken.decimals
      ).toFixed(0);

      const quote = await swapManager.getQuote({
        chainId,
        fromToken,
        toToken,
        amount: rawAmount,
        slippagePercent: slippage,
        userAddress,
      });

      set({
        quote,
        toAmount: quote.toAmountFormatted,
        isLoading: false,
      });
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : '获取报价失败',
        isLoading: false,
      });
    }
  },

  /**
   * 设置滑点
   */
  setSlippage: (slippage: number) => {
    swapManager.setSlippage(slippage);
    set({ slippage });
  },

  /**
   * 加载历史记录
   */
  loadHistory: () => {
    set({ history: swapManager.getHistory() });
  },

  /**
   * 清除报价
   */
  clearQuote: () => {
    set({ quote: null, toAmount: '' });
  },

  /**
   * 获取热门代币
   */
  getPopularTokens: (chainFamily: 'EVM' | 'SVM') => {
    return chainFamily === 'EVM' ? POPULAR_EVM_TOKENS : POPULAR_SOL_TOKENS;
  },
}));

