/**
 * Chain Manager
 *
 * 管理链配置和网络切换
 */

import { AppStorage, StorageKeys } from '../storage';

import {
  ALL_DEFAULT_CHAINS,
  ethereumMainnet,
} from './defaultChains';
import type { ChainConfig, ChainFamily, EVMChainConfig, SVMChainConfig } from './types';

// ============================================
// Chain Manager Class
// ============================================
export class ChainManager {
  private static instance: ChainManager;

  private chains: ChainConfig[] = [];
  private customChains: ChainConfig[] = [];
  private _activeChainId: string = ethereumMainnet.id;

  private constructor() {
    this.loadChains();
  }

  static getInstance(): ChainManager {
    if (!ChainManager.instance) {
      ChainManager.instance = new ChainManager();
    }
    return ChainManager.instance;
  }

  // ============================================
  // Initialization
  // ============================================

  private loadChains(): void {
    // 加载默认链
    this.chains = [...ALL_DEFAULT_CHAINS];

    // 加载自定义链
    const customChains = AppStorage.getObject<ChainConfig[]>(StorageKeys.NETWORKS);
    if (customChains) {
      this.customChains = customChains;
    }

    // 加载当前选中的链
    const activeChainId = AppStorage.getString(StorageKeys.ACTIVE_NETWORK_ID);
    if (activeChainId) {
      this._activeChainId = activeChainId;
    }
  }

  // ============================================
  // Getters
  // ============================================

  /**
   * 获取当前活跃链 ID
   */
  get activeChainId(): string {
    return this._activeChainId;
  }

  /**
   * 获取当前活跃链配置
   */
  get activeChain(): ChainConfig | undefined {
    return this.getChain(this._activeChainId);
  }

  /**
   * 获取所有链（包括自定义链）
   */
  getAllChains(): ChainConfig[] {
    return [...this.chains, ...this.customChains].filter(c => c.enabled);
  }

  /**
   * 获取所有 EVM 链
   */
  getEVMChains(): EVMChainConfig[] {
    return this.getAllChains().filter(c => c.family === 'EVM') as EVMChainConfig[];
  }

  /**
   * 获取所有 SVM 链
   */
  getSVMChains(): SVMChainConfig[] {
    return this.getAllChains().filter(c => c.family === 'SVM') as SVMChainConfig[];
  }

  /**
   * 根据 ID 获取链配置
   */
  getChain(chainId: string): ChainConfig | undefined {
    return this.getAllChains().find(c => c.id === chainId);
  }

  /**
   * 获取链的 RPC URL
   */
  getRpcUrl(chainId: string): string | undefined {
    const chain = this.getChain(chainId);
    return chain?.rpcUrls[0];
  }

  /**
   * 获取链的区块浏览器 URL
   */
  getExplorerUrl(chainId: string): string | undefined {
    const chain = this.getChain(chainId);
    return chain?.blockExplorers[0]?.url;
  }

  /**
   * 获取地址在区块浏览器的 URL
   */
  getAddressExplorerUrl(chainId: string, address: string): string | undefined {
    const baseUrl = this.getExplorerUrl(chainId);
    if (!baseUrl) return undefined;

    const chain = this.getChain(chainId);
    if (chain?.family === 'EVM') {
      return `${baseUrl}/address/${address}`;
    } else {
      return `${baseUrl}/account/${address}`;
    }
  }

  /**
   * 获取交易在区块浏览器的 URL
   */
  getTxExplorerUrl(chainId: string, txHash: string): string | undefined {
    const baseUrl = this.getExplorerUrl(chainId);
    if (!baseUrl) return undefined;

    const chain = this.getChain(chainId);
    if (chain?.family === 'EVM') {
      return `${baseUrl}/tx/${txHash}`;
    } else {
      return `${baseUrl}/tx/${txHash}`;
    }
  }

  // ============================================
  // Chain Switching
  // ============================================

  /**
   * 切换活跃链
   */
  setActiveChain(chainId: string): void {
    const chain = this.getChain(chainId);
    if (!chain) {
      throw new Error(`Chain not found: ${chainId}`);
    }

    this._activeChainId = chainId;
    AppStorage.setString(StorageKeys.ACTIVE_NETWORK_ID, chainId);
  }

  /**
   * 按家族切换链
   */
  setActiveChainByFamily(family: ChainFamily): void {
    const chains = family === 'EVM' ? this.getEVMChains() : this.getSVMChains();
    const mainnet = chains.find(c => !c.testnet);
    if (mainnet) {
      this.setActiveChain(mainnet.id);
    } else if (chains.length > 0) {
      this.setActiveChain(chains[0].id);
    }
  }

  // ============================================
  // Custom Chains
  // ============================================

  /**
   * 添加自定义链
   */
  addCustomChain(chain: ChainConfig): void {
    // 检查是否已存在
    if (this.getChain(chain.id)) {
      throw new Error(`Chain already exists: ${chain.id}`);
    }

    this.customChains.push(chain);
    this.saveCustomChains();
  }

  /**
   * 更新自定义链
   */
  updateCustomChain(chainId: string, updates: Partial<ChainConfig>): void {
    const index = this.customChains.findIndex(c => c.id === chainId);
    if (index === -1) {
      throw new Error(`Custom chain not found: ${chainId}`);
    }

    this.customChains[index] = { ...this.customChains[index], ...updates };
    this.saveCustomChains();
  }

  /**
   * 删除自定义链
   */
  removeCustomChain(chainId: string): void {
    const index = this.customChains.findIndex(c => c.id === chainId);
    if (index === -1) {
      throw new Error(`Custom chain not found: ${chainId}`);
    }

    this.customChains.splice(index, 1);
    this.saveCustomChains();

    // 如果删除的是当前活跃链，切换到默认链
    if (this._activeChainId === chainId) {
      this.setActiveChain(ethereumMainnet.id);
    }
  }

  private saveCustomChains(): void {
    AppStorage.setObject(StorageKeys.NETWORKS, this.customChains);
  }

  // ============================================
  // Utilities
  // ============================================

  /**
   * 检查链是否支持
   */
  isChainSupported(chainId: string): boolean {
    return this.getChain(chainId) !== undefined;
  }

  /**
   * 获取链的家族
   */
  getChainFamily(chainId: string): ChainFamily | undefined {
    return this.getChain(chainId)?.family;
  }

  /**
   * 是否是 EVM 链
   */
  isEVMChain(chainId: string): boolean {
    return this.getChainFamily(chainId) === 'EVM';
  }

  /**
   * 是否是 SVM 链
   */
  isSVMChain(chainId: string): boolean {
    return this.getChainFamily(chainId) === 'SVM';
  }
}

// ============================================
// Export Singleton
// ============================================
export const chainManager = ChainManager.getInstance();

