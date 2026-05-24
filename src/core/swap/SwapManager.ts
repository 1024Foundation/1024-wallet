/**
 * Swap Manager
 *
 * DEX 聚合器管理器
 * 支持 EVM (0x/1inch) 和 Solana (Jupiter)
 */

import { chainManager } from '../chains';
import { AppStorage } from '../storage';
import {
  ZEROX_API_KEY,
  API_ENDPOINTS,
  APP_CONFIG,
} from '../config';

import type {
  SwapQuote,
  SwapQuoteRequest,
  SwapHistoryItem,
} from './types';

// ============================================
// Constants
// ============================================
const STORAGE_KEY = 'swap:history';
const DEFAULT_SLIPPAGE = APP_CONFIG.DEFAULT_SLIPPAGE;

// ============================================
// Swap Manager Class
// ============================================
class SwapManager {
  private static instance: SwapManager;

  private history: SwapHistoryItem[] = [];
  private slippage: number = DEFAULT_SLIPPAGE;

  private constructor() {
    this.loadHistory();
  }

  static getInstance(): SwapManager {
    if (!SwapManager.instance) {
      SwapManager.instance = new SwapManager();
    }
    return SwapManager.instance;
  }

  // ============================================
  // History Management
  // ============================================

  private loadHistory(): void {
    const stored = AppStorage.getObject<SwapHistoryItem[]>(STORAGE_KEY);
    if (stored) {
      this.history = stored;
    }
  }

  private saveHistory(): void {
    AppStorage.setObject(STORAGE_KEY, this.history);
  }

  addHistoryItem(item: SwapHistoryItem): void {
    this.history.unshift(item);
    // 只保留最近 50 条
    if (this.history.length > 50) {
      this.history = this.history.slice(0, 50);
    }
    this.saveHistory();
  }

  getHistory(): SwapHistoryItem[] {
    return [...this.history];
  }

  clearHistory(): void {
    this.history = [];
    this.saveHistory();
  }

  // ============================================
  // Slippage Settings
  // ============================================

  getSlippage(): number {
    return this.slippage;
  }

  setSlippage(slippage: number): void {
    this.slippage = Math.max(0.1, Math.min(50, slippage));
  }

  // ============================================
  // Quote Fetching
  // ============================================

  /**
   * 获取交换报价
   */
  async getQuote(request: SwapQuoteRequest): Promise<SwapQuote> {
    const chain = chainManager.getChain(request.chainId);
    if (!chain) {
      throw new Error(`Chain not found: ${request.chainId}`);
    }

    if (chain.family === 'EVM') {
      return this.getEVMQuote(request);
    } else if (chain.family === 'SVM') {
      return this.getSolanaQuote(request);
    }

    throw new Error(`Unsupported chain family: ${chain.family}`);
  }

  /**
   * EVM 报价 (0x API)
   */
  private async getEVMQuote(request: SwapQuoteRequest): Promise<SwapQuote> {
    const chain = chainManager.getChain(request.chainId);
    if (!chain || chain.family !== 'EVM') {
      throw new Error('Invalid EVM chain');
    }

    // 构建 0x API 请求
    const params = new URLSearchParams({
      sellToken: request.fromToken.address,
      buyToken: request.toToken.address,
      sellAmount: request.amount,
      slippagePercentage: (request.slippagePercent / 100).toString(),
      takerAddress: request.userAddress,
    });

    const chainIdNum = (chain as unknown as { chainId: number }).chainId;
    const apiUrl = chainIdNum === 1
      ? API_ENDPOINTS.ZEROX_API
      : `https://${this.getChainName(chainIdNum)}.api.0x.org`;

    const headers: Record<string, string> = {
      Accept: 'application/json',
    };

    // 如果配置了 API Key 则添加
    if (ZEROX_API_KEY) {
      headers['0x-api-key'] = ZEROX_API_KEY;
    }

    const response = await fetch(`${apiUrl}/swap/v1/quote?${params}`, {
      headers,
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.reason || 'Failed to fetch quote');
    }

    const data = await response.json();

    // 计算格式化金额
    const fromAmountFormatted = (
      Number(BigInt(request.amount)) / 10 ** request.fromToken.decimals
    ).toFixed(6);
    const toAmountFormatted = (
      Number(BigInt(data.buyAmount)) / 10 ** request.toToken.decimals
    ).toFixed(6);

    // 计算汇率
    const exchangeRate = (
      Number(toAmountFormatted) / Number(fromAmountFormatted)
    ).toFixed(6);

    // 计算最小接收量
    const minReceived = (
      Number(BigInt(data.buyAmount)) *
      (1 - request.slippagePercent / 100) /
      10 ** request.toToken.decimals
    ).toFixed(6);

    return {
      id: `quote-${Date.now()}`,
      fromToken: request.fromToken,
      toToken: request.toToken,
      fromAmount: request.amount,
      toAmount: data.buyAmount,
      fromAmountFormatted,
      toAmountFormatted,
      exchangeRate,
      priceImpact: data.estimatedPriceImpact || '0',
      minimumReceived: minReceived,
      estimatedGas: data.estimatedGas || '0',
      route: data.sources?.map((s: { name: string; proportion: string }) => ({
        protocol: s.name,
        fromToken: request.fromToken,
        toToken: request.toToken,
        percent: parseFloat(s.proportion) * 100,
      })) || [],
      aggregator: '0x',
      expiresAt: Date.now() + 30000, // 30 秒有效
      txData: {
        to: data.to,
        data: data.data,
        value: data.value,
        gasLimit: data.gas,
      },
    };
  }

  /**
   * Solana 报价 (Jupiter API)
   */
  private async getSolanaQuote(request: SwapQuoteRequest): Promise<SwapQuote> {
    // 构建 Jupiter API 请求
    const params = new URLSearchParams({
      inputMint: request.fromToken.address,
      outputMint: request.toToken.address,
      amount: request.amount,
      slippageBps: (request.slippagePercent * 100).toString(), // 转为 bps
    });

    const response = await fetch(`${API_ENDPOINTS.JUPITER_API}/quote?${params}`);

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to fetch quote');
    }

    const data = await response.json();

    // 计算格式化金额
    const fromAmountFormatted = (
      Number(BigInt(data.inAmount)) / 10 ** request.fromToken.decimals
    ).toFixed(6);
    const toAmountFormatted = (
      Number(BigInt(data.outAmount)) / 10 ** request.toToken.decimals
    ).toFixed(6);

    // 计算汇率
    const exchangeRate = (
      Number(toAmountFormatted) / Number(fromAmountFormatted)
    ).toFixed(6);

    // 计算最小接收量
    const minReceived = (
      Number(BigInt(data.otherAmountThreshold || data.outAmount)) /
      10 ** request.toToken.decimals
    ).toFixed(6);

    // 解析路由
    const routes = data.routePlan?.map((r: { swapInfo: { ammKey: string; label: string }; percent: number }) => ({
      protocol: r.swapInfo.label || r.swapInfo.ammKey,
      fromToken: request.fromToken,
      toToken: request.toToken,
      percent: r.percent,
    })) || [];

    return {
      id: `quote-${Date.now()}`,
      fromToken: request.fromToken,
      toToken: request.toToken,
      fromAmount: data.inAmount,
      toAmount: data.outAmount,
      fromAmountFormatted,
      toAmountFormatted,
      exchangeRate,
      priceImpact: data.priceImpactPct || '0',
      minimumReceived: minReceived,
      estimatedGas: '5000', // Solana 固定费用
      route: routes,
      aggregator: 'jupiter',
      expiresAt: Date.now() + 30000,
      // Jupiter swap 需要单独调用 swap API 获取交易数据
    };
  }

  /**
   * 获取 Solana 交换交易数据
   */
  async getSolanaSwapTransaction(
    quote: SwapQuote,
    userAddress: string
  ): Promise<string> {
    const response = await fetch(`${API_ENDPOINTS.JUPITER_API}/swap`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        quoteResponse: {
          inputMint: quote.fromToken.address,
          outputMint: quote.toToken.address,
          inAmount: quote.fromAmount,
          outAmount: quote.toAmount,
        },
        userPublicKey: userAddress,
        wrapAndUnwrapSol: true,
      }),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to get swap transaction');
    }

    const data = await response.json();
    return data.swapTransaction; // Base64 编码的交易
  }

  // ============================================
  // Helpers
  // ============================================

  private getChainName(chainId: number): string {
    switch (chainId) {
      case 1:
        return 'api';
      case 137:
        return 'polygon';
      case 56:
        return 'bsc';
      case 42161:
        return 'arbitrum';
      case 10:
        return 'optimism';
      case 8453:
        return 'base';
      case 43114:
        return 'avalanche';
      default:
        return 'api';
    }
  }
}

// ============================================
// Export Singleton
// ============================================
export const swapManager = SwapManager.getInstance();

