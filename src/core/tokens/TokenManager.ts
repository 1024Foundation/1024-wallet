/**
 * Token Manager
 *
 * 代币管理：余额查询、自定义代币、代币列表
 */

import { chainManager } from '../chains';
import { EVMProvider } from '../rpc/EVMProvider';
import { SVMProvider } from '../rpc/SVMProvider';
import { AppStorage, StorageKeys } from '../storage';

import type {
  TokenInfo,
  TokenBalance,
  TokenWithBalance,
  AddTokenRequest,
} from './types';
import { DEFAULT_EVM_TOKENS, DEFAULT_SPL_TOKENS } from './types';
import { priceService } from './PriceService';

// ============================================
// Token Manager Class
// ============================================
class TokenManager {
  private static instance: TokenManager;

  private customTokens: TokenInfo[] = [];
  private hiddenTokens: Set<string> = new Set();
  private balanceCache: Map<string, TokenBalance> = new Map();

  private constructor() {
    this.loadFromStorage();
  }

  static getInstance(): TokenManager {
    if (!TokenManager.instance) {
      TokenManager.instance = new TokenManager();
    }
    return TokenManager.instance;
  }

  // ============================================
  // Initialization
  // ============================================

  private loadFromStorage(): void {
    // 加载自定义代币
    const customTokens = AppStorage.getObject<TokenInfo[]>(StorageKeys.CUSTOM_TOKENS);
    if (customTokens) {
      this.customTokens = customTokens;
    }

    // 加载隐藏的代币
    const hiddenTokens = AppStorage.getObject<string[]>(StorageKeys.HIDDEN_TOKENS);
    if (hiddenTokens) {
      this.hiddenTokens = new Set(hiddenTokens);
    }
  }

  private saveCustomTokens(): void {
    AppStorage.setObject(StorageKeys.CUSTOM_TOKENS, this.customTokens);
  }

  private saveHiddenTokens(): void {
    AppStorage.setObject(StorageKeys.HIDDEN_TOKENS, Array.from(this.hiddenTokens));
  }

  // ============================================
  // Token List
  // ============================================

  /**
   * 获取链的原生代币
   */
  getNativeToken(chainId: string): TokenInfo | undefined {
    const chain = chainManager.getChain(chainId);
    if (!chain) return undefined;

    return {
      id: `${chainId}:native`,
      chainId,
      address: '',
      name: chain.nativeCurrency.name,
      symbol: chain.nativeCurrency.symbol,
      decimals: chain.nativeCurrency.decimals,
      standard: 'native',
      isNative: true,
      isCustom: false,
      isHidden: false,
    };
  }

  /**
   * 获取链的所有代币（包括原生代币）
   */
  getTokensForChain(chainId: string): TokenInfo[] {
    const tokens: TokenInfo[] = [];

    // 添加原生代币
    const nativeToken = this.getNativeToken(chainId);
    if (nativeToken) {
      tokens.push(nativeToken);
    }

    // 添加默认代币
    const chain = chainManager.getChain(chainId);
    if (chain?.family === 'EVM') {
      tokens.push(...DEFAULT_EVM_TOKENS.filter(t => t.chainId === chainId));
    } else if (chain?.family === 'SVM') {
      tokens.push(...DEFAULT_SPL_TOKENS.filter(t => t.chainId === chainId));
    }

    // 添加自定义代币
    tokens.push(...this.customTokens.filter(t => t.chainId === chainId));

    // 过滤隐藏的代币
    return tokens.filter(t => !this.hiddenTokens.has(t.id));
  }

  /**
   * 获取代币信息
   */
  getToken(tokenId: string): TokenInfo | undefined {
    // 检查是否是原生代币
    if (tokenId.endsWith(':native')) {
      const chainId = tokenId.replace(':native', '');
      return this.getNativeToken(chainId);
    }

    // 检查默认代币
    const defaultToken =
      DEFAULT_EVM_TOKENS.find(t => t.id === tokenId) ||
      DEFAULT_SPL_TOKENS.find(t => t.id === tokenId);
    if (defaultToken) return defaultToken;

    // 检查自定义代币
    return this.customTokens.find(t => t.id === tokenId);
  }

  // ============================================
  // Balance Queries
  // ============================================

  /**
   * 获取原生代币余额
   */
  async getNativeBalance(chainId: string, address: string): Promise<TokenBalance> {
    const chain = chainManager.getChain(chainId);
    if (!chain) {
      throw new Error('Chain not found');
    }

    let formattedBalance = '0';

    if (chain.family === 'EVM') {
      const provider = new EVMProvider(chainId);
      formattedBalance = await provider.getBalanceFormatted(address);
    } else {
      const provider = new SVMProvider(chainId);
      formattedBalance = await provider.getBalanceFormatted(address);
    }

    const tokenId = `${chainId}:native`;

    // 获取价格
    const coingeckoId = priceService.getNativeTokenCoingeckoId(chainId);
    let usdValue = '$0.00';
    let price = '$0.00';
    let priceChange24h = '0.00%';

    if (coingeckoId) {
      const tokenPrice = await priceService.getPrice(coingeckoId);
      if (tokenPrice) {
        const balanceNum = parseFloat(formattedBalance) || 0;
        const value = balanceNum * tokenPrice.usd;
        usdValue = priceService.formatUsdValue(value);
        price = priceService.formatPrice(tokenPrice.usd);
        priceChange24h = priceService.formatPriceChange(tokenPrice.usd_24h_change);
      }
    }

    const balance: TokenBalance = {
      tokenId,
      rawBalance: formattedBalance,
      formattedBalance,
      usdValue,
      price,
      priceChange24h,
      lastUpdated: Date.now(),
    };

    this.balanceCache.set(`${tokenId}:${address}`, balance);
    return balance;
  }

  /**
   * 获取 ERC-20 代币余额
   */
  async getERC20Balance(
    chainId: string,
    tokenAddress: string,
    walletAddress: string,
    decimals: number,
    coingeckoId?: string
  ): Promise<TokenBalance> {
    const provider = new EVMProvider(chainId);
    const rawBalance = await provider.getTokenBalance(tokenAddress, walletAddress);

    // 格式化余额
    const formattedBalance = this.formatBalance(rawBalance, decimals);

    const tokenId = `${chainId}:${tokenAddress}`;

    // 获取价格
    let usdValue = '$0.00';
    let price = '$0.00';
    let priceChange24h = '0.00%';

    if (coingeckoId) {
      const tokenPrice = await priceService.getPrice(coingeckoId);
      if (tokenPrice) {
        const balanceNum = parseFloat(formattedBalance) || 0;
        const value = balanceNum * tokenPrice.usd;
        usdValue = priceService.formatUsdValue(value);
        price = priceService.formatPrice(tokenPrice.usd);
        priceChange24h = priceService.formatPriceChange(tokenPrice.usd_24h_change);
      }
    }

    const balance: TokenBalance = {
      tokenId,
      rawBalance,
      formattedBalance,
      usdValue,
      price,
      priceChange24h,
      lastUpdated: Date.now(),
    };

    this.balanceCache.set(`${tokenId}:${walletAddress}`, balance);
    return balance;
  }

  /**
   * 获取 SPL Token 余额
   */
  async getSPLBalance(
    chainId: string,
    walletAddress: string,
    tokenCoingeckoIds?: Map<string, string>
  ): Promise<Map<string, TokenBalance>> {
    const provider = new SVMProvider(chainId);
    const tokenAccounts = await provider.getTokenAccountsByOwner(walletAddress);
    const balances = new Map<string, TokenBalance>();

    // 收集所有需要查询价格的代币
    const coingeckoIds: string[] = [];
    if (tokenCoingeckoIds) {
      tokenCoingeckoIds.forEach(id => {
        if (id) coingeckoIds.push(id);
      });
    }

    // 批量获取价格
    const prices = coingeckoIds.length > 0
      ? await priceService.getPrices(coingeckoIds)
      : {};

    for (const account of tokenAccounts) {
      try {
        const parsed = account.account.data.parsed as {
          info: {
            mint: string;
            tokenAmount: {
              amount: string;
              decimals: number;
              uiAmountString: string;
            };
          };
        };

        const mint = parsed.info.mint;
        const tokenId = `${chainId}:${mint}`;
        const tokenAmount = parsed.info.tokenAmount;

        // 获取价格
        let usdValue = '$0.00';
        let price = '$0.00';
        let priceChange24h = '0.00%';

        const coingeckoId = tokenCoingeckoIds?.get(mint);
        if (coingeckoId && prices[coingeckoId]) {
          const tokenPrice = prices[coingeckoId];
          const balanceNum = parseFloat(tokenAmount.uiAmountString) || 0;
          const value = balanceNum * tokenPrice.usd;
          usdValue = priceService.formatUsdValue(value);
          price = priceService.formatPrice(tokenPrice.usd);
          priceChange24h = priceService.formatPriceChange(tokenPrice.usd_24h_change);
        }

        const balance: TokenBalance = {
          tokenId,
          rawBalance: tokenAmount.amount,
          formattedBalance: tokenAmount.uiAmountString,
          usdValue,
          price,
          priceChange24h,
          lastUpdated: Date.now(),
        };

        balances.set(tokenId, balance);
        this.balanceCache.set(`${tokenId}:${walletAddress}`, balance);
      } catch (error) {
        console.error('Failed to parse SPL token account:', error);
      }
    }

    return balances;
  }

  /**
   * 获取账户的所有代币余额
   */
  async getAllBalances(
    chainId: string,
    walletAddress: string
  ): Promise<TokenWithBalance[]> {
    const tokens = this.getTokensForChain(chainId);
    const chain = chainManager.getChain(chainId);
    const results: TokenWithBalance[] = [];

    // 获取原生代币余额
    const nativeToken = tokens.find(t => t.isNative);
    if (nativeToken) {
      try {
        const balance = await this.getNativeBalance(chainId, walletAddress);
        results.push({ ...nativeToken, balance });
      } catch (error) {
        console.error('Failed to get native balance:', error);
        results.push({
          ...nativeToken,
          balance: this.createEmptyBalance(nativeToken.id),
        });
      }
    }

    // 获取代币余额
    if (chain?.family === 'EVM') {
      // EVM: 逐个查询 ERC-20 余额
      const erc20Tokens = tokens.filter(t => t.standard === 'ERC20');
      for (const token of erc20Tokens) {
        try {
          const balance = await this.getERC20Balance(
            chainId,
            token.address,
            walletAddress,
            token.decimals,
            token.coingeckoId
          );
          results.push({ ...token, balance });
        } catch (error) {
          console.error(`Failed to get balance for ${token.symbol}:`, error);
          results.push({
            ...token,
            balance: this.createEmptyBalance(token.id),
          });
        }
      }
    } else if (chain?.family === 'SVM') {
      // SVM: 批量获取 SPL Token 余额
      try {
        const splTokens = tokens.filter(t => t.standard === 'SPL');

        // 构建 mint -> coingeckoId 映射
        const tokenCoingeckoIds = new Map<string, string>();
        for (const token of splTokens) {
          if (token.coingeckoId) {
            tokenCoingeckoIds.set(token.address, token.coingeckoId);
          }
        }

        const splBalances = await this.getSPLBalance(chainId, walletAddress, tokenCoingeckoIds);

        for (const token of splTokens) {
          const balance = splBalances.get(token.id);
          if (balance) {
            results.push({ ...token, balance });
          } else {
            results.push({
              ...token,
              balance: this.createEmptyBalance(token.id),
            });
          }
        }
      } catch (error) {
        console.error('Failed to get SPL balances:', error);
      }
    }

    return results;
  }

  /**
   * 获取缓存的余额
   */
  getCachedBalance(tokenId: string, walletAddress: string): TokenBalance | undefined {
    return this.balanceCache.get(`${tokenId}:${walletAddress}`);
  }

  // ============================================
  // Custom Token Management
  // ============================================

  /**
   * 添加自定义代币
   */
  async addCustomToken(request: AddTokenRequest): Promise<TokenInfo> {
    const { chainId, address } = request;
    const chain = chainManager.getChain(chainId);

    if (!chain) {
      throw new Error('Chain not found');
    }

    // 检查是否已存在
    const existingId = `${chainId}:${address}`;
    if (this.getToken(existingId)) {
      throw new Error('Token already exists');
    }

    let tokenInfo: TokenInfo;

    if (chain.family === 'EVM') {
      // 从链上获取代币信息
      const provider = new EVMProvider(chainId);
      const info = await provider.getTokenInfo(address);

      tokenInfo = {
        id: existingId,
        chainId,
        address,
        name: request.name || info.name,
        symbol: request.symbol || info.symbol,
        decimals: request.decimals ?? info.decimals,
        standard: 'ERC20',
        logoUrl: request.logoUrl,
        isNative: false,
        isCustom: true,
        isHidden: false,
      };
    } else {
      // SPL Token - 需要手动提供信息
      if (!request.name || !request.symbol || request.decimals === undefined) {
        throw new Error('SPL tokens require name, symbol, and decimals');
      }

      tokenInfo = {
        id: existingId,
        chainId,
        address,
        name: request.name,
        symbol: request.symbol,
        decimals: request.decimals,
        standard: 'SPL',
        logoUrl: request.logoUrl,
        isNative: false,
        isCustom: true,
        isHidden: false,
      };
    }

    this.customTokens.push(tokenInfo);
    this.saveCustomTokens();

    return tokenInfo;
  }

  /**
   * 删除自定义代币
   */
  removeCustomToken(tokenId: string): void {
    const index = this.customTokens.findIndex(t => t.id === tokenId);
    if (index >= 0) {
      this.customTokens.splice(index, 1);
      this.saveCustomTokens();
    }
  }

  /**
   * 隐藏代币
   */
  hideToken(tokenId: string): void {
    this.hiddenTokens.add(tokenId);
    this.saveHiddenTokens();
  }

  /**
   * 显示代币
   */
  showToken(tokenId: string): void {
    this.hiddenTokens.delete(tokenId);
    this.saveHiddenTokens();
  }

  /**
   * 获取所有自定义代币
   */
  getCustomTokens(): TokenInfo[] {
    return [...this.customTokens];
  }

  // ============================================
  // Utilities
  // ============================================

  private formatBalance(rawBalance: string, decimals: number): string {
    // 处理 hex 格式
    let value: bigint;
    if (rawBalance.startsWith('0x')) {
      value = BigInt(rawBalance);
    } else {
      value = BigInt(rawBalance);
    }

    if (value === 0n) return '0';

    const divisor = 10n ** BigInt(decimals);
    const intPart = value / divisor;
    const decPart = value % divisor;

    if (decPart === 0n) {
      return intPart.toString();
    }

    const decStr = decPart.toString().padStart(decimals, '0');
    const trimmedDec = decStr.replace(/0+$/, '');

    return `${intPart}.${trimmedDec}`;
  }

  private createEmptyBalance(tokenId: string): TokenBalance {
    return {
      tokenId,
      rawBalance: '0',
      formattedBalance: '0',
      usdValue: '$0.00',
      price: '$0.00',
      priceChange24h: '0%',
      lastUpdated: Date.now(),
    };
  }
}

// ============================================
// Export Singleton
// ============================================
export const tokenManager = TokenManager.getInstance();

