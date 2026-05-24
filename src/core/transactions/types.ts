/**
 * Transaction Types
 *
 * 交易相关类型定义
 */

// ============================================
// EVM Transaction
// ============================================
export interface EVMTransaction {
  /** 发送方地址 */
  from: string;
  /** 接收方地址 */
  to: string;
  /** 转账金额 (wei, hex) */
  value: string;
  /** 合约调用数据 */
  data?: string;
  /** Nonce */
  nonce: number;
  /** Gas Limit */
  gasLimit: string;
  /** Gas Price (Legacy, wei) */
  gasPrice?: string;
  /** Max Fee Per Gas (EIP-1559) */
  maxFeePerGas?: string;
  /** Max Priority Fee Per Gas (EIP-1559) */
  maxPriorityFeePerGas?: string;
  /** Chain ID */
  chainId: number;
}

export interface EVMTransactionRequest {
  /** 接收方地址 */
  to: string;
  /** 转账金额 (ETH) */
  value: string;
  /** 合约调用数据 */
  data?: string;
  /** Gas Limit (可选，自动估算) */
  gasLimit?: string;
}

export interface SignedEVMTransaction {
  /** 签名后的交易 (hex) */
  rawTransaction: string;
  /** 交易哈希 */
  hash: string;
}

// ============================================
// SVM Transaction (Solana/1024)
// ============================================
// SVMTransferRequest 定义在 SVMTransactionBuilder.ts 中

// ============================================
// Transaction History
// ============================================
export type TransactionStatus = 'pending' | 'confirmed' | 'failed';
export type TransactionType = 'send' | 'receive' | 'swap' | 'approve' | 'contract';

export interface TransactionRecord {
  /** 交易 ID */
  id: string;
  /** 链 ID */
  chainId: string;
  /** 交易哈希 */
  hash: string;
  /** 交易类型 */
  type: TransactionType;
  /** 状态 */
  status: TransactionStatus;
  /** 发送方 */
  from: string;
  /** 接收方 */
  to: string;
  /** 金额 */
  value: string;
  /** 代币符号 */
  symbol: string;
  /** Gas 费用 */
  fee: string;
  /** 时间戳 */
  timestamp: number;
  /** 区块号 */
  blockNumber?: number;
  /** 确认数 */
  confirmations?: number;
}

// ============================================
// Gas Estimation
// ============================================
export interface GasEstimate {
  /** Gas Limit */
  gasLimit: string;
  /** Gas Price (Legacy) */
  gasPrice: string;
  /** Base Fee */
  baseFee?: string;
  /** Priority Fee */
  priorityFee?: string;
  /** Max Fee */
  maxFee?: string;
  /** 预估费用 (ETH) */
  estimatedFee: string;
  /** 预估费用 (USD) */
  estimatedFeeUsd: string;
}

export type GasSpeed = 'slow' | 'standard' | 'fast';

export interface GasSettings {
  speed: GasSpeed;
  gasLimit: string;
  gasPrice?: string;
  maxFeePerGas?: string;
  maxPriorityFeePerGas?: string;
}

