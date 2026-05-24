/**
 * Swap Types
 *
 * DEX 交换相关类型定义
 */

// ============================================
// Token for Swap
// ============================================
export interface SwapToken {
  /** 代币地址 */
  address: string;
  /** 代币符号 */
  symbol: string;
  /** 代币名称 */
  name: string;
  /** 小数位 */
  decimals: number;
  /** 图标 URL */
  logoUrl?: string;
  /** 链 ID */
  chainId: string;
}

// ============================================
// Quote Request
// ============================================
export interface SwapQuoteRequest {
  /** 来源链 */
  chainId: string;
  /** 来源代币 */
  fromToken: SwapToken;
  /** 目标代币 */
  toToken: SwapToken;
  /** 输入金额（原始值） */
  amount: string;
  /** 滑点百分比（如 0.5 表示 0.5%） */
  slippagePercent: number;
  /** 用户地址 */
  userAddress: string;
}

// ============================================
// Quote Response
// ============================================
export interface SwapQuote {
  /** 请求 ID */
  id: string;
  /** 来源代币 */
  fromToken: SwapToken;
  /** 目标代币 */
  toToken: SwapToken;
  /** 输入金额 */
  fromAmount: string;
  /** 输出金额（预估） */
  toAmount: string;
  /** 格式化输入金额 */
  fromAmountFormatted: string;
  /** 格式化输出金额 */
  toAmountFormatted: string;
  /** 汇率 */
  exchangeRate: string;
  /** 价格影响百分比 */
  priceImpact: string;
  /** 最小接收量 */
  minimumReceived: string;
  /** 预估 Gas 费用 */
  estimatedGas: string;
  /** 路由信息 */
  route: SwapRoute[];
  /** 聚合器来源 */
  aggregator: SwapAggregator;
  /** 报价有效期（Unix 时间戳） */
  expiresAt: number;
  /** 交易数据（用于执行） */
  txData?: SwapTxData;
}

// ============================================
// Swap Route
// ============================================
export interface SwapRoute {
  /** 协议名称 */
  protocol: string;
  /** 协议图标 */
  protocolLogo?: string;
  /** 输入代币 */
  fromToken: SwapToken;
  /** 输出代币 */
  toToken: SwapToken;
  /** 百分比 */
  percent: number;
}

// ============================================
// Swap Transaction Data
// ============================================
export interface SwapTxData {
  /** 目标合约地址 */
  to: string;
  /** 调用数据 */
  data: string;
  /** 发送的原生代币数量 */
  value: string;
  /** Gas 限制 */
  gasLimit?: string;
}

// ============================================
// Aggregator
// ============================================
export type SwapAggregator = '0x' | '1inch' | 'paraswap' | 'jupiter' | 'raydium';

// ============================================
// Swap Status
// ============================================
export type SwapStatus = 'pending' | 'confirming' | 'success' | 'failed';

// ============================================
// Swap History Item
// ============================================
export interface SwapHistoryItem {
  id: string;
  chainId: string;
  fromToken: SwapToken;
  toToken: SwapToken;
  fromAmount: string;
  toAmount: string;
  txHash: string;
  status: SwapStatus;
  timestamp: number;
  aggregator: SwapAggregator;
}

// ============================================
// Popular Tokens
// ============================================
export const POPULAR_EVM_TOKENS: SwapToken[] = [
  {
    address: '0xEeeeeEeeeEeEeeEeEeEeeEEEeeeeEeeeeeeeEEeE',
    symbol: 'ETH',
    name: 'Ethereum',
    decimals: 18,
    chainId: 'eip155:1',
    logoUrl: 'https://assets.coingecko.com/coins/images/279/small/ethereum.png',
  },
  {
    address: '0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48',
    symbol: 'USDC',
    name: 'USD Coin',
    decimals: 6,
    chainId: 'eip155:1',
    logoUrl: 'https://assets.coingecko.com/coins/images/6319/small/USD_Coin_icon.png',
  },
  {
    address: '0xdAC17F958D2ee523a2206206994597C13D831ec7',
    symbol: 'USDT',
    name: 'Tether USD',
    decimals: 6,
    chainId: 'eip155:1',
    logoUrl: 'https://assets.coingecko.com/coins/images/325/small/Tether-logo.png',
  },
  {
    address: '0x2260FAC5E5542a773Aa44fBCfeDf7C193bc2C599',
    symbol: 'WBTC',
    name: 'Wrapped BTC',
    decimals: 8,
    chainId: 'eip155:1',
    logoUrl: 'https://assets.coingecko.com/coins/images/7598/small/wrapped_bitcoin_wbtc.png',
  },
];

export const POPULAR_SOL_TOKENS: SwapToken[] = [
  {
    address: 'So11111111111111111111111111111111111111112',
    symbol: 'SOL',
    name: 'Solana',
    decimals: 9,
    chainId: 'solana:101',
    logoUrl: 'https://assets.coingecko.com/coins/images/4128/small/solana.png',
  },
  {
    address: 'EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v',
    symbol: 'USDC',
    name: 'USD Coin',
    decimals: 6,
    chainId: 'solana:101',
    logoUrl: 'https://assets.coingecko.com/coins/images/6319/small/USD_Coin_icon.png',
  },
  {
    address: 'Es9vMFrzaCERmJfrF4H2cpdqkBNt7enHAaduxv8FLCjS',
    symbol: 'USDT',
    name: 'Tether USD',
    decimals: 6,
    chainId: 'solana:101',
    logoUrl: 'https://assets.coingecko.com/coins/images/325/small/Tether-logo.png',
  },
];

