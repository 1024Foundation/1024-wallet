/**
 * App Configuration
 *
 * 集中管理 API Keys 和配置项
 * 生产环境应通过环境变量或安全存储获取
 */

// ============================================
// API Keys
// ============================================

/**
 * 0x API Key
 * 获取方式: https://dashboard.0x.org/
 * 免费层支持每月 200k 请求
 */
export const ZEROX_API_KEY = process.env.ZEROX_API_KEY || '';

/**
 * CoinGecko API Key (可选)
 * 获取方式: https://www.coingecko.com/en/api
 * 免费层不需要 API Key，但有限流
 */
export const COINGECKO_API_KEY = process.env.COINGECKO_API_KEY || '';

/**
 * WalletConnect Project ID
 * 获取方式: https://cloud.walletconnect.com/
 */
export const WALLETCONNECT_PROJECT_ID =
  process.env.WALLETCONNECT_PROJECT_ID || '1024wallet-demo-project-id';

// ============================================
// API Endpoints
// ============================================

export const API_ENDPOINTS = {
  // Swap Aggregators
  ZEROX_API: 'https://api.0x.org',
  JUPITER_API: 'https://quote-api.jup.ag/v6',

  // Price APIs
  COINGECKO_API: 'https://api.coingecko.com/api/v3',

  // Default RPC Endpoints (fallbacks)
  ETHEREUM_RPC: 'https://eth.llamarpc.com',
  SOLANA_RPC: 'https://api.mainnet-beta.solana.com',
} as const;

/**
 * 远程配置 URL
 * 用于动态控制 Tab 显隐等运行时开关
 * 部署在 Vercel 静态文件托管，无需后端
 *
 * 通过环境变量 REMOTE_CONFIG_URL 可在打包时覆盖（如指定预览环境的 URL）
 */
export const REMOTE_CONFIG_URL =
  process.env.REMOTE_CONFIG_URL || 'https://wallet.1024ex.com/config/features.json';

// ============================================
// Feature Flags
// ============================================

export const FEATURES = {
  /** 启用 Swap 功能 */
  SWAP_ENABLED: true,

  /** 启用 NFT 功能 */
  NFT_ENABLED: false,

  /** 启用 Bridge 功能 */
  BRIDGE_ENABLED: false,

  /** 启用 Staking 功能 */
  STAKING_ENABLED: false,

  /** 启用 WalletConnect */
  WALLETCONNECT_ENABLED: true,

  /** 启用 MWA */
  MWA_ENABLED: true,

  /** 启用价格服务 */
  PRICE_SERVICE_ENABLED: true,
} as const;

// ============================================
// App Constants
// ============================================

export const APP_CONFIG = {
  /** 应用名称 */
  APP_NAME: 'Wallet1024',

  /** 应用版本 */
  APP_VERSION: '1.0.0',

  /** 最大账户数量 */
  MAX_ACCOUNTS: 10,

  /** 默认滑点 (%) */
  DEFAULT_SLIPPAGE: 0.5,

  /** 价格缓存时间 (ms) */
  PRICE_CACHE_DURATION: 60 * 1000,

  /** 自动锁定超时 (ms) */
  AUTO_LOCK_TIMEOUT: 5 * 60 * 1000,

  /** 浏览器历史记录限制 */
  BROWSER_HISTORY_LIMIT: 100,

  /** 交易历史记录限制 */
  TX_HISTORY_LIMIT: 100,
} as const;

// ============================================
// Type Exports
// ============================================

export type ApiEndpoints = typeof API_ENDPOINTS;
export type Features = typeof FEATURES;
export type AppConfig = typeof APP_CONFIG;
