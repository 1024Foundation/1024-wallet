/**
 * Risk Analyzer
 *
 * 交易风险分析
 */

import { AppStorage } from '../storage';

import type {
  ApproveAnalysis,
  BlacklistAddress,
  BlacklistContract,
  RiskLevel,
  RiskResult,
  TransactionRiskAnalysis,
} from './types';

// ============================================
// Constants
// ============================================
const ADDRESS_BLACKLIST_KEY = 'security:address_blacklist';
const CONTRACT_BLACKLIST_KEY = 'security:contract_blacklist';

// ERC-20 Approve function selector
const APPROVE_SELECTOR = '0x095ea7b3';
// Unlimited approval amount
const UNLIMITED_AMOUNT = 'ffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff';

// 内置可疑合约黑名单
const BUILTIN_CONTRACT_BLACKLIST: BlacklistContract[] = [
  // 可以添加已知恶意合约
];

// 内置可疑地址黑名单
const BUILTIN_ADDRESS_BLACKLIST: BlacklistAddress[] = [
  // 可以添加已知诈骗地址
];

// ============================================
// Risk Analyzer Class
// ============================================
class RiskAnalyzer {
  private static instance: RiskAnalyzer;

  private addressBlacklist: BlacklistAddress[] = [];
  private contractBlacklist: BlacklistContract[] = [];

  private constructor() {
    this.loadFromStorage();
  }

  static getInstance(): RiskAnalyzer {
    if (!RiskAnalyzer.instance) {
      RiskAnalyzer.instance = new RiskAnalyzer();
    }
    return RiskAnalyzer.instance;
  }

  // ============================================
  // Storage
  // ============================================

  private loadFromStorage(): void {
    const addresses = AppStorage.getObject<BlacklistAddress[]>(ADDRESS_BLACKLIST_KEY);
    this.addressBlacklist = addresses || BUILTIN_ADDRESS_BLACKLIST;

    const contracts = AppStorage.getObject<BlacklistContract[]>(CONTRACT_BLACKLIST_KEY);
    this.contractBlacklist = contracts || BUILTIN_CONTRACT_BLACKLIST;
  }

  private saveToStorage(): void {
    AppStorage.setObject(ADDRESS_BLACKLIST_KEY, this.addressBlacklist);
    AppStorage.setObject(CONTRACT_BLACKLIST_KEY, this.contractBlacklist);
  }

  // ============================================
  // EVM Transaction Analysis
  // ============================================

  /**
   * 分析 EVM 交易风险
   */
  analyzeEVMTransaction(params: {
    to: string;
    value: string;
    data?: string;
    chainId: string;
    fromBalance?: string;
  }): TransactionRiskAnalysis {
    const risks: RiskResult[] = [];

    // 1. 检查目标地址是否在黑名单
    const addressRisk = this.checkAddressBlacklist(params.to, params.chainId);
    if (addressRisk) {
      risks.push(addressRisk);
    }

    // 2. 检查合约是否在黑名单
    const contractRisk = this.checkContractBlacklist(params.to, params.chainId);
    if (contractRisk) {
      risks.push(contractRisk);
    }

    // 3. 分析交易数据
    if (params.data && params.data.length > 2) {
      const dataRisks = this.analyzeCallData(params.data, params.to);
      risks.push(...dataRisks);
    }

    // 4. 检查是否是大额转账
    if (params.fromBalance) {
      const valueRisk = this.checkLargeTransfer(params.value, params.fromBalance);
      if (valueRisk) {
        risks.push(valueRisk);
      }
    }

    // 5. 检查首次交互
    // TODO: 实现首次交互检测

    // 计算总体风险
    const overallRisk = this.calculateOverallRisk(risks);
    const shouldProceed = overallRisk !== 'critical' && overallRisk !== 'danger';

    return {
      overallRisk,
      risks,
      shouldProceed,
      analyzedAt: Date.now(),
    };
  }

  /**
   * 分析调用数据
   */
  private analyzeCallData(data: string, _to: string): RiskResult[] {
    const risks: RiskResult[] = [];
    const selector = data.slice(0, 10).toLowerCase();

    // 检查 approve 调用
    if (selector === APPROVE_SELECTOR) {
      const approveAnalysis = this.parseApprove(data);

      if (approveAnalysis.isUnlimited) {
        risks.push({
          type: 'unlimited_approval',
          level: 'warning',
          title: '无限授权',
          description: `此交易将授权 ${approveAnalysis.spender?.slice(0, 10)}... 无限使用您的代币`,
          recommendation: '建议仅授权所需金额，避免无限授权',
        });
      }
    }

    return risks;
  }

  /**
   * 解析 ERC-20 approve 调用
   */
  parseApprove(data: string): ApproveAnalysis {
    if (data.length < 138 || !data.toLowerCase().startsWith(APPROVE_SELECTOR)) {
      return { isApproval: false };
    }

    try {
      // approve(address spender, uint256 amount)
      const spender = '0x' + data.slice(34, 74);
      const amountHex = data.slice(74, 138);
      const isUnlimited = amountHex.toLowerCase() === UNLIMITED_AMOUNT;

      return {
        isApproval: true,
        spender,
        amount: isUnlimited ? 'unlimited' : BigInt('0x' + amountHex).toString(),
        isUnlimited,
      };
    } catch {
      return { isApproval: false };
    }
  }

  /**
   * 检查大额转账
   */
  private checkLargeTransfer(value: string, balance: string): RiskResult | null {
    try {
      const valueNum = BigInt(value);
      const balanceNum = BigInt(balance);

      if (balanceNum === 0n) return null;

      const percentage = Number(valueNum * 100n / balanceNum);

      if (percentage >= 90) {
        return {
          type: 'drain_transaction',
          level: 'danger',
          title: '大额转账警告',
          description: `此交易将转移您 ${percentage}% 的余额`,
          recommendation: '请确认这是您预期的操作',
        };
      } else if (percentage >= 50) {
        return {
          type: 'unusual_token_transfer',
          level: 'warning',
          title: '较大金额转账',
          description: `此交易将转移您 ${percentage}% 的余额`,
          recommendation: '请仔细核对收款地址',
        };
      }
    } catch {
      // 解析失败，忽略
    }

    return null;
  }

  // ============================================
  // Solana Transaction Analysis
  // ============================================

  /**
   * 分析 Solana 交易风险
   */
  analyzeSolanaTransaction(params: {
    to: string;
    amount: string;
    chainId: string;
    fromBalance?: string;
  }): TransactionRiskAnalysis {
    const risks: RiskResult[] = [];

    // 1. 检查目标地址是否在黑名单
    const addressRisk = this.checkAddressBlacklist(params.to, params.chainId);
    if (addressRisk) {
      risks.push(addressRisk);
    }

    // 2. 检查大额转账
    if (params.fromBalance) {
      const valueRisk = this.checkLargeTransfer(params.amount, params.fromBalance);
      if (valueRisk) {
        risks.push(valueRisk);
      }
    }

    const overallRisk = this.calculateOverallRisk(risks);
    const shouldProceed = overallRisk !== 'critical' && overallRisk !== 'danger';

    return {
      overallRisk,
      risks,
      shouldProceed,
      analyzedAt: Date.now(),
    };
  }

  // ============================================
  // Blacklist Checks
  // ============================================

  /**
   * 检查地址黑名单
   */
  private checkAddressBlacklist(address: string, chainId: string): RiskResult | null {
    const normalized = address.toLowerCase();
    const found = this.addressBlacklist.find(
      a => a.address.toLowerCase() === normalized &&
           (a.chainId === chainId || a.chainId === '*')
    );

    if (found) {
      return {
        type: found.riskType,
        level: 'critical',
        title: '已知风险地址',
        description: found.reason,
        recommendation: '强烈建议不要与此地址交互',
      };
    }

    return null;
  }

  /**
   * 检查合约黑名单
   */
  private checkContractBlacklist(address: string, chainId: string): RiskResult | null {
    const normalized = address.toLowerCase();
    const found = this.contractBlacklist.find(
      c => c.address.toLowerCase() === normalized &&
           (c.chainId === chainId || c.chainId === '*')
    );

    if (found) {
      return {
        type: found.riskType,
        level: 'danger',
        title: '已知风险合约',
        description: `${found.name || '未知合约'}: ${found.reason}`,
        recommendation: '建议不要与此合约交互',
      };
    }

    return null;
  }

  // ============================================
  // Risk Calculation
  // ============================================

  /**
   * 计算总体风险级别
   */
  private calculateOverallRisk(risks: RiskResult[]): RiskLevel {
    if (risks.length === 0) return 'info';

    const levels: RiskLevel[] = ['info', 'warning', 'danger', 'critical'];
    let maxLevel = 0;

    for (const risk of risks) {
      const level = levels.indexOf(risk.level);
      if (level > maxLevel) {
        maxLevel = level;
      }
    }

    return levels[maxLevel];
  }

  // ============================================
  // Blacklist Management
  // ============================================

  /**
   * 添加地址到黑名单
   */
  addAddressToBlacklist(entry: Omit<BlacklistAddress, 'addedAt'>): void {
    this.addressBlacklist.push({
      ...entry,
      addedAt: Date.now(),
    });
    this.saveToStorage();
  }

  /**
   * 添加合约到黑名单
   */
  addContractToBlacklist(entry: Omit<BlacklistContract, 'addedAt'>): void {
    this.contractBlacklist.push({
      ...entry,
      addedAt: Date.now(),
    });
    this.saveToStorage();
  }

  /**
   * 从黑名单移除地址
   */
  removeAddressFromBlacklist(address: string, chainId: string): void {
    this.addressBlacklist = this.addressBlacklist.filter(
      a => !(a.address.toLowerCase() === address.toLowerCase() && a.chainId === chainId)
    );
    this.saveToStorage();
  }

  /**
   * 获取黑名单
   */
  getAddressBlacklist(): BlacklistAddress[] {
    return [...this.addressBlacklist];
  }

  getContractBlacklist(): BlacklistContract[] {
    return [...this.contractBlacklist];
  }
}

// ============================================
// Export Singleton
// ============================================
export const riskAnalyzer = RiskAnalyzer.getInstance();

