/**
 * Mobile Wallet Adapter Types
 *
 * Solana MWA 相关类型定义
 * 参考: https://github.com/solana-mobile/mobile-wallet-adapter
 */

// ============================================
// MWA Request Types
// ============================================

/**
 * 授权请求
 */
export interface AuthorizeRequest {
  /** 请求来源 dApp 信息 */
  identity: AppIdentity;
  /** 请求的链标识 */
  chain?: string;
  /** 功能列表 */
  features?: string[];
  /** 地址列表（可选，用于重连） */
  addresses?: string[];
}

/**
 * 签名交易请求
 */
export interface SignTransactionsRequest {
  /** 要签名的交易（Base64 编码） */
  payloads: string[];
}

/**
 * 签名消息请求
 */
export interface SignMessagesRequest {
  /** 要签名的消息（Base64 编码） */
  payloads: string[];
  /** 地址列表 */
  addresses: string[];
}

/**
 * 签名并发送交易请求
 */
export interface SignAndSendTransactionsRequest {
  /** 要签名的交易（Base64 编码） */
  payloads: string[];
  /** 最小上下文槽（可选） */
  minContextSlot?: number;
  /** 承诺级别 */
  commitment?: 'processed' | 'confirmed' | 'finalized';
  /** 跳过预检 */
  skipPreflight?: boolean;
  /** 最大重试次数 */
  maxRetries?: number;
  /** 等待确认超时 */
  waitForCommitmentToSendNextTransaction?: boolean;
}

// ============================================
// MWA Response Types
// ============================================

/**
 * 授权响应
 */
export interface AuthorizeResponse {
  /** 授权的账户列表 */
  accounts: AuthorizedAccount[];
  /** 钱包 URI 基础（用于后续请求） */
  walletUriBase?: string;
  /** 授权令牌 */
  authToken?: string;
}

/**
 * 已授权账户
 */
export interface AuthorizedAccount {
  /** 公钥（Base64 编码） */
  address: string;
  /** 显示地址（用户友好格式） */
  displayAddress?: string;
  /** 显示地址格式 */
  displayAddressFormat?: string;
  /** 账户标签 */
  label?: string;
  /** 账户图标（可选） */
  icon?: string;
  /** 账户支持的链 */
  chains?: string[];
  /** 账户支持的功能 */
  features?: string[];
}

/**
 * 签名响应
 */
export interface SignedPayloadsResponse {
  /** 签名后的有效载荷（Base64 编码） */
  signedPayloads: string[];
}

/**
 * 签名并发送响应
 */
export interface SignAndSendTransactionsResponse {
  /** 交易签名（Base64 编码） */
  signatures: string[];
}

// ============================================
// App Identity
// ============================================

/**
 * dApp 身份信息
 */
export interface AppIdentity {
  /** 应用 URI */
  uri?: string;
  /** 应用图标 */
  icon?: string;
  /** 应用名称 */
  name?: string;
}

// ============================================
// MWA Session
// ============================================

/**
 * MWA 会话
 */
export interface MWASession {
  /** 会话 ID */
  id: string;
  /** dApp 信息 */
  appIdentity: AppIdentity;
  /** 已授权账户 */
  accounts: AuthorizedAccount[];
  /** 链标识 */
  chain: string;
  /** 创建时间 */
  createdAt: number;
  /** 最后活跃时间 */
  lastActiveAt: number;
}

// ============================================
// MWA Error Codes
// ============================================

export enum MWAErrorCode {
  /** 用户拒绝 */
  USER_DECLINED = 'USER_DECLINED',
  /** 无效输入 */
  INVALID_INPUT = 'INVALID_INPUT',
  /** 授权未授予 */
  AUTHORIZATION_NOT_GRANTED = 'AUTHORIZATION_NOT_GRANTED',
  /** 钱包内部错误 */
  INTERNAL_ERROR = 'INTERNAL_ERROR',
  /** 方法不支持 */
  METHOD_NOT_SUPPORTED = 'METHOD_NOT_SUPPORTED',
  /** 集群不支持 */
  CLUSTER_NOT_SUPPORTED = 'CLUSTER_NOT_SUPPORTED',
  /** 交易发送失败 */
  ATTEST_ORIGIN_FAILED = 'ATTEST_ORIGIN_FAILED',
  /** 太多有效载荷 */
  TOO_MANY_PAYLOADS = 'TOO_MANY_PAYLOADS',
}

// ============================================
// MWA Pending Request
// ============================================

export type MWARequestType =
  | 'authorize'
  | 'reauthorize'
  | 'deauthorize'
  | 'sign_transactions'
  | 'sign_messages'
  | 'sign_and_send_transactions';

export interface MWAPendingRequest {
  id: string;
  type: MWARequestType;
  appIdentity: AppIdentity;
  request: unknown;
  callbackUrl?: string;
  resolve: (result: unknown) => void;
  reject: (error: Error) => void;
}

