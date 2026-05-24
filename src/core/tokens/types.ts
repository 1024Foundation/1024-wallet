/**
 * Token Types
 *
 * 代币相关类型定义
 */

// ============================================
// Token Standard
// ============================================
export type TokenStandard = 'native' | 'ERC20' | 'SPL';

// ============================================
// Token Info
// ============================================
export interface TokenInfo {
  /** 代币唯一 ID (chainId:address) */
  id: string;
  /** 链 ID */
  chainId: string;
  /** 合约地址 (原生代币为空) */
  address: string;
  /** 代币名称 */
  name: string;
  /** 代币符号 */
  symbol: string;
  /** 小数位数 */
  decimals: number;
  /** 代币标准 */
  standard: TokenStandard;
  /** 图标 URL */
  logoUrl?: string;
  /** 是否原生代币 */
  isNative: boolean;
  /** 是否用户自定义添加 */
  isCustom: boolean;
  /** 是否隐藏 */
  isHidden: boolean;
  /** Coingecko ID (用于价格查询) */
  coingeckoId?: string;
}

// ============================================
// Token Balance
// ============================================
export interface TokenBalance {
  /** Token ID */
  tokenId: string;
  /** 原始余额 (最小单位) */
  rawBalance: string;
  /** 格式化余额 */
  formattedBalance: string;
  /** USD 价值 */
  usdValue: string;
  /** 价格 */
  price: string;
  /** 24h 价格变化 */
  priceChange24h: string;
  /** 上次更新时间 */
  lastUpdated: number;
}

// ============================================
// Token with Balance
// ============================================
export interface TokenWithBalance extends TokenInfo {
  balance: TokenBalance;
}

// ============================================
// Add Token Request
// ============================================
export interface AddTokenRequest {
  chainId: string;
  address: string;
  name?: string;
  symbol?: string;
  decimals?: number;
  logoUrl?: string;
}

// ============================================
// Default Tokens
// ============================================
export const DEFAULT_EVM_TOKENS: TokenInfo[] = [
  // USDT on Ethereum
  {
    id: 'eip155:1:0xdac17f958d2ee523a2206206994597c13d831ec7',
    chainId: 'eip155:1',
    address: '0xdac17f958d2ee523a2206206994597c13d831ec7',
    name: 'Tether USD',
    symbol: 'USDT',
    decimals: 6,
    standard: 'ERC20',
    isNative: false,
    isCustom: false,
    isHidden: false,
    coingeckoId: 'tether',
  },
  // USDC on Ethereum
  {
    id: 'eip155:1:0xa0b86991c6218b36c1d19d4a2e9eb0ce3606eb48',
    chainId: 'eip155:1',
    address: '0xa0b86991c6218b36c1d19d4a2e9eb0ce3606eb48',
    name: 'USD Coin',
    symbol: 'USDC',
    decimals: 6,
    standard: 'ERC20',
    isNative: false,
    isCustom: false,
    isHidden: false,
    coingeckoId: 'usd-coin',
  },
  // DAI on Ethereum
  {
    id: 'eip155:1:0x6b175474e89094c44da98b954eedeac495271d0f',
    chainId: 'eip155:1',
    address: '0x6b175474e89094c44da98b954eedeac495271d0f',
    name: 'Dai Stablecoin',
    symbol: 'DAI',
    decimals: 18,
    standard: 'ERC20',
    isNative: false,
    isCustom: false,
    isHidden: false,
    coingeckoId: 'dai',
  },
];

export const DEFAULT_SPL_TOKENS: TokenInfo[] = [
  // USDC on Solana
  {
    id: 'solana:101:EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v',
    chainId: 'solana:101',
    address: 'EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v',
    name: 'USD Coin',
    symbol: 'USDC',
    decimals: 6,
    standard: 'SPL',
    isNative: false,
    isCustom: false,
    isHidden: false,
    coingeckoId: 'usd-coin',
  },
  // USDT on Solana
  {
    id: 'solana:101:Es9vMFrzaCERmJfrF4H2FYD4KCoNkY11McCe8BenwNYB',
    chainId: 'solana:101',
    address: 'Es9vMFrzaCERmJfrF4H2FYD4KCoNkY11McCe8BenwNYB',
    name: 'Tether USD',
    symbol: 'USDT',
    decimals: 6,
    standard: 'SPL',
    isNative: false,
    isCustom: false,
    isHidden: false,
    coingeckoId: 'tether',
  },
];

