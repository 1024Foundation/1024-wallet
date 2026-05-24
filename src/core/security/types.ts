/**
 * Security Types
 *
 * 安全中心相关类型定义
 */

// ============================================
// Phishing Detection
// ============================================

/**
 * 钓鱼站点记录
 */
export interface PhishingSite {
  /** 域名或 URL pattern */
  pattern: string;
  /** 匹配类型 */
  type: 'domain' | 'url' | 'regex';
  /** 风险等级 */
  severity: 'low' | 'medium' | 'high' | 'critical';
  /** 描述 */
  description?: string;
  /** 添加时间 */
  addedAt: number;
}

/**
 * 钓鱼检测结果
 */
export interface PhishingCheckResult {
  /** 是否是钓鱼站点 */
  isPhishing: boolean;
  /** 匹配的规则 */
  matchedRule?: PhishingSite;
  /** 风险等级 */
  severity?: 'low' | 'medium' | 'high' | 'critical';
  /** 警告消息 */
  message?: string;
}

// ============================================
// Risk Detection
// ============================================

/**
 * 风险类型
 */
export type RiskType =
  | 'unlimited_approval'      // 无限授权
  | 'suspicious_contract'     // 可疑合约
  | 'known_scam_address'      // 已知诈骗地址
  | 'high_gas_price'          // 异常高 Gas
  | 'unusual_token_transfer'  // 异常代币转移
  | 'first_interaction'       // 首次交互
  | 'unverified_contract'     // 未验证合约
  | 'honeypot_token'          // 蜜罐代币
  | 'drain_transaction';      // 清空交易

/**
 * 风险级别
 */
export type RiskLevel = 'info' | 'warning' | 'danger' | 'critical';

/**
 * 风险检测结果
 */
export interface RiskResult {
  /** 风险类型 */
  type: RiskType;
  /** 风险级别 */
  level: RiskLevel;
  /** 风险标题 */
  title: string;
  /** 风险描述 */
  description: string;
  /** 建议操作 */
  recommendation?: string;
}

/**
 * 交易风险分析结果
 */
export interface TransactionRiskAnalysis {
  /** 总体风险级别 */
  overallRisk: RiskLevel;
  /** 检测到的风险列表 */
  risks: RiskResult[];
  /** 是否建议继续 */
  shouldProceed: boolean;
  /** 分析时间 */
  analyzedAt: number;
}

// ============================================
// Blacklist
// ============================================

/**
 * 黑名单地址
 */
export interface BlacklistAddress {
  /** 地址 */
  address: string;
  /** 链 ID */
  chainId: string;
  /** 原因 */
  reason: string;
  /** 风险类型 */
  riskType: RiskType;
  /** 添加时间 */
  addedAt: number;
}

/**
 * 黑名单合约
 */
export interface BlacklistContract {
  /** 合约地址 */
  address: string;
  /** 链 ID */
  chainId: string;
  /** 合约名称 */
  name?: string;
  /** 原因 */
  reason: string;
  /** 风险类型 */
  riskType: RiskType;
  /** 添加时间 */
  addedAt: number;
}

// ============================================
// Approval Detection (EVM)
// ============================================

/**
 * ERC-20 Approve 检测结果
 */
export interface ApproveAnalysis {
  /** 是否是授权交易 */
  isApproval: boolean;
  /** 被授权的 spender 地址 */
  spender?: string;
  /** 授权金额 */
  amount?: string;
  /** 是否是无限授权 */
  isUnlimited?: boolean;
  /** 代币地址 */
  tokenAddress?: string;
  /** 代币符号 */
  tokenSymbol?: string;
}

// ============================================
// Security Settings
// ============================================

/**
 * 安全设置
 */
export interface SecuritySettings {
  /** 启用钓鱼检测 */
  phishingDetection: boolean;
  /** 启用交易风险分析 */
  transactionRiskAnalysis: boolean;
  /** 高风险交易需要确认 */
  requireConfirmForHighRisk: boolean;
  /** 自动更新黑名单 */
  autoUpdateBlacklist: boolean;
  /** 黑名单更新间隔（小时） */
  blacklistUpdateInterval: number;
}

export const DEFAULT_SECURITY_SETTINGS: SecuritySettings = {
  phishingDetection: true,
  transactionRiskAnalysis: true,
  requireConfirmForHighRisk: true,
  autoUpdateBlacklist: true,
  blacklistUpdateInterval: 24,
};

