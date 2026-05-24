/**
 * Browser Types
 *
 * dApp 浏览器相关类型定义
 */

// ============================================
// Provider Message
// ============================================
export interface ProviderMessage {
  id: number;
  method: string;
  params?: unknown[];
}

export interface ProviderResponse {
  id: number;
  result?: unknown;
  error?: {
    code: number;
    message: string;
    data?: unknown;
  };
}

/**
 * Solana RPC payload (sent over the WebView postMessage bridge inside
 * a `SOLANA_RPC_REQUEST` envelope).
 *
 * `params` is an arbitrary JSON object (see `SolanaMethod` for the
 * per-method shape expected by the native router).
 */
export interface SolanaProviderMessage {
  id: number;
  method: string;
  params?: Record<string, unknown>;
}

// ============================================
// RPC Methods
// ============================================
export type EthMethod =
  | 'eth_requestAccounts'
  | 'eth_accounts'
  | 'eth_chainId'
  | 'eth_blockNumber'
  | 'eth_getBalance'
  | 'eth_sendTransaction'
  | 'eth_signTransaction'
  | 'eth_sign'
  | 'personal_sign'
  | 'eth_signTypedData'
  | 'eth_signTypedData_v3'
  | 'eth_signTypedData_v4'
  | 'wallet_switchEthereumChain'
  | 'wallet_addEthereumChain'
  | 'wallet_watchAsset'
  | 'wallet_revokePermissions'
  | 'eth_call'
  | 'eth_estimateGas'
  | 'eth_gasPrice'
  | 'eth_getTransactionReceipt'
  | 'eth_getTransactionByHash'
  | 'net_version';

export type SolanaMethod =
  | 'connect'
  | 'disconnect'
  | 'signMessage'
  | 'signTransaction'
  | 'signAllTransactions'
  | 'signAndSendTransaction';

// ============================================
// Connected Site
// ============================================
export type SiteFamily = 'evm' | 'svm';

export interface ConnectedSite {
  /** 站点 URL (origin) */
  origin: string;
  /** 站点名称 */
  name: string;
  /** 站点图标 */
  iconUrl?: string;
  /** 已授权账户地址列表 (hex for EVM, base58 for SVM) */
  accounts: string[];
  /** 链 ID (EVM: hex chainId; SVM: cluster id like 'solana:mainnet') */
  chainId: string;
  /** 链家族（EVM 或 SVM）。未设置代表旧版仅 EVM 记录。 */
  family?: SiteFamily;
  /** 连接时间 */
  connectedAt: number;
  /** 最后活跃时间 */
  lastActiveAt: number;
}

// ============================================
// Bookmark
// ============================================
export interface Bookmark {
  id: string;
  url: string;
  title: string;
  iconUrl?: string;
  createdAt: number;
}

// ============================================
// Browser History
// ============================================
export interface BrowserHistoryItem {
  id: string;
  url: string;
  title: string;
  iconUrl?: string;
  visitedAt: number;
}

// ============================================
// Pending Request
// ============================================
export interface PendingRequest {
  id: number;
  origin: string;
  method: string;
  params: unknown[];
  resolve: (result: unknown) => void;
  reject: (error: Error) => void;
}

// ============================================
// Transaction Request
// ============================================
export interface TransactionRequest {
  from: string;
  to?: string;
  value?: string;
  data?: string;
  gas?: string;
  gasPrice?: string;
  maxFeePerGas?: string;
  maxPriorityFeePerGas?: string;
  nonce?: string;
}

// ============================================
// Sign Request
// ============================================
export interface SignRequest {
  type: 'personal_sign' | 'eth_sign' | 'eth_signTypedData_v4';
  message: string;
  from: string;
  origin: string;
}

