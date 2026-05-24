/**
 * Network Store
 *
 * 管理链和网络状态。
 *
 * 关键模型：除了全局唯一的 `activeChainId`（影响 in-app Send/Receive 等），
 * 还独立维护 `lastEvmChainId` 与 `lastSvmChainId`。dApp 浏览器同时注入
 * EVM + SVM Provider，两者各自需要一个"当前链"，所以即使全局活跃链是
 * SVM，EVM Provider 依然可以读到一个合理的 chainId 给 dApp。
 */

import { create } from 'zustand';

import {
  chainManager,
  type ChainConfig,
  type ChainFamily,
  type EVMChainConfig,
  type SVMChainConfig,
} from '@core/chains';
import { EVMProvider, SVMProvider } from '@core/rpc';
import { AppStorage, StorageKeys } from '@core/storage';

// ============================================
// Types
// ============================================
interface NetworkState {
  // 状态
  activeChainId: string;
  activeChain: ChainConfig | null;
  /** EVM dApp 当前链（独立于 SVM）。 */
  lastEvmChainId: string;
  /** SVM dApp 当前链/集群（独立于 EVM）。 */
  lastSvmChainId: string;
  evmChains: EVMChainConfig[];
  svmChains: SVMChainConfig[];
  isLoading: boolean;
  error: string | null;

  // Actions
  initialize: () => void;
  setActiveChain: (chainId: string) => void;
  setActiveChainByFamily: (family: ChainFamily) => void;
  setLastEvmChainId: (chainId: string) => void;
  setLastSvmChainId: (chainId: string) => void;
  getProvider: (chainId: string) => EVMProvider | SVMProvider | null;
}

const DEFAULT_EVM_CHAIN_ID = 'eip155:1';
const DEFAULT_SVM_CHAIN_ID = 'solana:mainnet';

function loadLastChain(key: string, fallback: string, family: ChainFamily): string {
  const stored = AppStorage.getString(key);
  if (!stored) return fallback;
  // Validate against registered chains; reject stale ids from removed networks.
  const chain = chainManager.getChain(stored);
  if (chain && chain.family === family) return stored;
  return fallback;
}

// ============================================
// Store
// ============================================
export const useNetworkStore = create<NetworkState>((set, get) => ({
  // Initial state
  activeChainId: DEFAULT_EVM_CHAIN_ID,
  activeChain: null,
  lastEvmChainId: DEFAULT_EVM_CHAIN_ID,
  lastSvmChainId: DEFAULT_SVM_CHAIN_ID,
  evmChains: [],
  svmChains: [],
  isLoading: false,
  error: null,

  /**
   * 初始化
   */
  initialize: () => {
    const evmChains = chainManager.getEVMChains();
    const svmChains = chainManager.getSVMChains();
    const activeChain = chainManager.activeChain || null;

    const lastEvmChainId = loadLastChain(
      StorageKeys.LAST_EVM_CHAIN_ID,
      activeChain?.family === 'EVM' ? chainManager.activeChainId : DEFAULT_EVM_CHAIN_ID,
      'EVM'
    );
    const lastSvmChainId = loadLastChain(
      StorageKeys.LAST_SVM_CHAIN_ID,
      activeChain?.family === 'SVM' ? chainManager.activeChainId : DEFAULT_SVM_CHAIN_ID,
      'SVM'
    );

    set({
      activeChainId: chainManager.activeChainId,
      activeChain,
      evmChains,
      svmChains,
      lastEvmChainId,
      lastSvmChainId,
    });
  },

  /**
   * 切换活跃链。同时更新对应家族的 last*ChainId 缓存。
   */
  setActiveChain: (chainId: string) => {
    try {
      chainManager.setActiveChain(chainId);
      const activeChain = chainManager.activeChain || null;

      const patch: Partial<NetworkState> = {
        activeChainId: chainId,
        activeChain,
        error: null,
      };
      if (activeChain?.family === 'EVM') {
        patch.lastEvmChainId = chainId;
        AppStorage.setString(StorageKeys.LAST_EVM_CHAIN_ID, chainId);
      } else if (activeChain?.family === 'SVM') {
        patch.lastSvmChainId = chainId;
        AppStorage.setString(StorageKeys.LAST_SVM_CHAIN_ID, chainId);
      }

      set(patch);
    } catch (error) {
      set({ error: (error as Error).message });
    }
  },

  /**
   * 按家族切换链
   */
  setActiveChainByFamily: (family: ChainFamily) => {
    // Prefer the family-specific "last chain" if available, then fall back to
    // ChainManager's default.
    const { lastEvmChainId, lastSvmChainId } = get();
    const desired = family === 'EVM' ? lastEvmChainId : lastSvmChainId;
    if (desired) {
      get().setActiveChain(desired);
      return;
    }
    chainManager.setActiveChainByFamily(family);
    const activeChain = chainManager.activeChain || null;
    set({
      activeChainId: chainManager.activeChainId,
      activeChain,
    });
  },

  /**
   * EVM dApp 切换链（来自 wallet_switchEthereumChain）。
   * 仅更新 EVM 通道，不动 SVM Provider 或全局 active chain。
   */
  setLastEvmChainId: (chainId: string) => {
    const chain = chainManager.getChain(chainId);
    if (!chain || chain.family !== 'EVM') return;
    AppStorage.setString(StorageKeys.LAST_EVM_CHAIN_ID, chainId);
    set({ lastEvmChainId: chainId });
  },

  /**
   * SVM dApp 切换 cluster（来自 dApp 集群切换或用户在钱包内的 SVM 切换）。
   */
  setLastSvmChainId: (chainId: string) => {
    const chain = chainManager.getChain(chainId);
    if (!chain || chain.family !== 'SVM') return;
    AppStorage.setString(StorageKeys.LAST_SVM_CHAIN_ID, chainId);
    set({ lastSvmChainId: chainId });
  },

  /**
   * 获取 Provider
   */
  getProvider: (chainId: string) => {
    const chain = chainManager.getChain(chainId);
    if (!chain) return null;

    if (chain.family === 'EVM') {
      return new EVMProvider(chainId);
    } else {
      return new SVMProvider(chainId);
    }
  },
}));

