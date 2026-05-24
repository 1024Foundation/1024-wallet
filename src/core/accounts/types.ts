/**
 * Account Types
 *
 * 账户相关类型定义
 */

import type { ChainFamily } from '../chains/types';

// ============================================
// Account Types
// ============================================
export interface Account {
  /** 唯一 ID */
  id: string;
  /** 账户名称 */
  name: string;
  /** 账户类型 */
  type: ChainFamily;
  /** HD 派生索引 */
  index: number;
  /** 公钥 (hex) */
  publicKey: string;
  /** 地址 */
  address: string;
  /** 创建时间 */
  createdAt: number;
  /** 是否隐藏 */
  hidden: boolean;
}

// ============================================
// Account with Balance
// ============================================
export interface AccountWithBalance extends Account {
  /** 原生代币余额 */
  balance: string;
  /** 余额 USD 价值 */
  balanceUsd: string;
}

// ============================================
// Account State
// ============================================
export interface AccountState {
  /** 所有账户 */
  accounts: Account[];
  /** 当前活跃账户 ID (EVM) */
  activeEVMAccountId: string | null;
  /** 当前活跃账户 ID (SVM) */
  activeSVMAccountId: string | null;
}

// TokenBalance 已移至 tokens/types.ts

