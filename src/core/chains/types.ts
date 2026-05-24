/**
 * Chain Types
 *
 * 链配置类型定义
 */

// ============================================
// Chain Family
// ============================================
export type ChainFamily = 'EVM' | 'SVM';

// ============================================
// Chain Configuration
// ============================================
export interface ChainConfig {
  /** 链 ID (CAIP-2 格式: eip155:1, solana:mainnet) */
  id: string;
  /** 链名称 */
  name: string;
  /** 短名称 */
  shortName: string;
  /** 链家族 */
  family: ChainFamily;
  /** 原生代币 */
  nativeCurrency: NativeCurrency;
  /** RPC URLs */
  rpcUrls: string[];
  /** 区块浏览器 */
  blockExplorers: BlockExplorer[];
  /** 是否测试网 */
  testnet: boolean;
  /** 是否启用 */
  enabled: boolean;
  /** 链图标 (可选) */
  iconUrl?: string;
  /** 链颜色 */
  color: string;
}

export interface NativeCurrency {
  name: string;
  symbol: string;
  decimals: number;
}

export interface BlockExplorer {
  name: string;
  url: string;
}

// ============================================
// EVM Chain Config
// ============================================
export interface EVMChainConfig extends ChainConfig {
  family: 'EVM';
  /** EVM Chain ID (数字) */
  chainId: number;
}

// ============================================
// SVM Chain Config (Solana / 1024Chain)
// ============================================
export interface SVMChainConfig extends ChainConfig {
  family: 'SVM';
  /** Cluster 类型 */
  cluster: 'mainnet-beta' | 'testnet' | 'devnet' | 'custom';
  /** WebSocket URL */
  wsUrl?: string;
}

// ============================================
// Network State
// ============================================
export interface NetworkState {
  /** 当前选中的链 ID */
  activeChainId: string;
  /** 所有链配置 */
  chains: ChainConfig[];
  /** 自定义链 */
  customChains: ChainConfig[];
}

