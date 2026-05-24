/**
 * Price Service
 *
 * 代币价格服务 - 使用 CoinGecko API
 */

import { AppStorage, StorageKeys } from '../storage';

// ============================================
// Types
// ============================================
export interface TokenPrice {
  usd: number;
  usd_24h_change: number;
}

export interface PriceCache {
  prices: Record<string, TokenPrice>;
  lastUpdated: number;
}

// ============================================
// Constants
// ============================================
const COINGECKO_API_BASE = 'https://api.coingecko.com/api/v3';
const CACHE_DURATION = 60 * 1000; // 1 minute cache
const MAX_IDS_PER_REQUEST = 50;

// 原生代币的 CoinGecko ID 映射
const NATIVE_TOKEN_COINGECKO_IDS: Record<string, string> = {
  'eip155:1': 'ethereum',
  'eip155:11155111': 'ethereum', // Sepolia testnet
  'eip155:137': 'matic-network',
  'eip155:42161': 'ethereum', // Arbitrum uses ETH
  'eip155:10': 'ethereum', // Optimism uses ETH
  'eip155:8453': 'ethereum', // Base uses ETH
  'eip155:56': 'binancecoin',
  'solana:101': 'solana',
  'solana:103': 'solana', // Devnet
  '1024:testnet': 'solana', // 1024 Chain testnet - placeholder
  '1024:mainnet': 'solana', // 1024 Chain mainnet - placeholder
};

// ============================================
// Price Service Class
// ============================================
class PriceService {
  private static instance: PriceService;
  private cache: PriceCache = {
    prices: {},
    lastUpdated: 0,
  };
  private pendingRequests: Map<string, Promise<TokenPrice | null>> = new Map();

  private constructor() {
    this.loadCache();
  }

  static getInstance(): PriceService {
    if (!PriceService.instance) {
      PriceService.instance = new PriceService();
    }
    return PriceService.instance;
  }

  // ============================================
  // Cache Management
  // ============================================

  private loadCache(): void {
    const cached = AppStorage.getObject<PriceCache>(StorageKeys.PRICE_CACHE);
    if (cached) {
      this.cache = cached;
    }
  }

  private saveCache(): void {
    AppStorage.setObject(StorageKeys.PRICE_CACHE, this.cache);
  }

  private isCacheValid(coingeckoId: string): boolean {
    const price = this.cache.prices[coingeckoId];
    if (!price) return false;
    return Date.now() - this.cache.lastUpdated < CACHE_DURATION;
  }

  // ============================================
  // Price Fetching
  // ============================================

  /**
   * 获取单个代币价格
   */
  async getPrice(coingeckoId: string): Promise<TokenPrice | null> {
    if (!coingeckoId) return null;

    // 检查缓存
    if (this.isCacheValid(coingeckoId)) {
      return this.cache.prices[coingeckoId];
    }

    // 检查是否已有相同请求在进行中
    const pendingKey = coingeckoId;
    if (this.pendingRequests.has(pendingKey)) {
      return this.pendingRequests.get(pendingKey)!;
    }

    // 创建新请求
    const request = this.fetchPrice(coingeckoId);
    this.pendingRequests.set(pendingKey, request);

    try {
      const result = await request;
      return result;
    } finally {
      this.pendingRequests.delete(pendingKey);
    }
  }

  private async fetchPrice(coingeckoId: string): Promise<TokenPrice | null> {
    try {
      const url = `${COINGECKO_API_BASE}/simple/price?ids=${coingeckoId}&vs_currencies=usd&include_24hr_change=true`;

      const response = await fetch(url, {
        headers: {
          Accept: 'application/json',
        },
      });

      if (!response.ok) {
        console.warn(`Price API error: ${response.status}`);
        return null;
      }

      const data = await response.json();
      const priceData = data[coingeckoId];

      if (!priceData) {
        return null;
      }

      const tokenPrice: TokenPrice = {
        usd: priceData.usd || 0,
        usd_24h_change: priceData.usd_24h_change || 0,
      };

      // 更新缓存
      this.cache.prices[coingeckoId] = tokenPrice;
      this.cache.lastUpdated = Date.now();
      this.saveCache();

      return tokenPrice;
    } catch (error) {
      console.error('Failed to fetch price:', error);
      return null;
    }
  }

  /**
   * 批量获取代币价格
   */
  async getPrices(coingeckoIds: string[]): Promise<Record<string, TokenPrice>> {
    const uniqueIds = [...new Set(coingeckoIds.filter(Boolean))];
    const results: Record<string, TokenPrice> = {};

    // 从缓存获取有效价格
    const idsToFetch: string[] = [];
    for (const id of uniqueIds) {
      if (this.isCacheValid(id)) {
        results[id] = this.cache.prices[id];
      } else {
        idsToFetch.push(id);
      }
    }

    // 批量获取缺失的价格
    if (idsToFetch.length > 0) {
      const fetched = await this.fetchPrices(idsToFetch);
      Object.assign(results, fetched);
    }

    return results;
  }

  private async fetchPrices(coingeckoIds: string[]): Promise<Record<string, TokenPrice>> {
    const results: Record<string, TokenPrice> = {};

    // 分批请求
    for (let i = 0; i < coingeckoIds.length; i += MAX_IDS_PER_REQUEST) {
      const batch = coingeckoIds.slice(i, i + MAX_IDS_PER_REQUEST);
      const batchResults = await this.fetchPriceBatch(batch);
      Object.assign(results, batchResults);
    }

    return results;
  }

  private async fetchPriceBatch(coingeckoIds: string[]): Promise<Record<string, TokenPrice>> {
    const results: Record<string, TokenPrice> = {};

    try {
      const idsParam = coingeckoIds.join(',');
      const url = `${COINGECKO_API_BASE}/simple/price?ids=${idsParam}&vs_currencies=usd&include_24hr_change=true`;

      const response = await fetch(url, {
        headers: {
          Accept: 'application/json',
        },
      });

      if (!response.ok) {
        console.warn(`Batch price API error: ${response.status}`);
        return results;
      }

      const data = await response.json();

      for (const id of coingeckoIds) {
        const priceData = data[id];
        if (priceData) {
          const tokenPrice: TokenPrice = {
            usd: priceData.usd || 0,
            usd_24h_change: priceData.usd_24h_change || 0,
          };
          results[id] = tokenPrice;

          // 更新缓存
          this.cache.prices[id] = tokenPrice;
        }
      }

      this.cache.lastUpdated = Date.now();
      this.saveCache();
    } catch (error) {
      console.error('Failed to fetch batch prices:', error);
    }

    return results;
  }

  // ============================================
  // Utility Methods
  // ============================================

  /**
   * 获取原生代币的 CoinGecko ID
   */
  getNativeTokenCoingeckoId(chainId: string): string | undefined {
    return NATIVE_TOKEN_COINGECKO_IDS[chainId];
  }

  /**
   * 格式化 USD 价值
   */
  formatUsdValue(value: number): string {
    if (value === 0) return '$0.00';
    if (value < 0.01) return '<$0.01';
    if (value < 1) return `$${value.toFixed(4)}`;
    if (value < 1000) return `$${value.toFixed(2)}`;
    if (value < 1000000) return `$${(value / 1000).toFixed(2)}K`;
    return `$${(value / 1000000).toFixed(2)}M`;
  }

  /**
   * 格式化价格
   */
  formatPrice(price: number): string {
    if (price === 0) return '$0.00';
    if (price < 0.0001) return `$${price.toExponential(2)}`;
    if (price < 1) return `$${price.toFixed(6)}`;
    if (price < 1000) return `$${price.toFixed(2)}`;
    return `$${price.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  }

  /**
   * 格式化24小时涨跌幅
   */
  formatPriceChange(change: number): string {
    if (change === 0) return '0.00%';
    const sign = change > 0 ? '+' : '';
    return `${sign}${change.toFixed(2)}%`;
  }

  /**
   * 清除缓存
   */
  clearCache(): void {
    this.cache = { prices: {}, lastUpdated: 0 };
    AppStorage.remove(StorageKeys.PRICE_CACHE);
  }

  /**
   * 获取缓存的价格
   */
  getCachedPrice(coingeckoId: string): TokenPrice | null {
    return this.cache.prices[coingeckoId] || null;
  }
}

// ============================================
// Export Singleton
// ============================================
export const priceService = PriceService.getInstance();
