/**
 * Account Store
 *
 * 管理账户状态和余额
 */

import { create } from 'zustand';

import { accountManager, type Account } from '@core/accounts';
import { chainManager } from '@core/chains';
import { EVMProvider, SVMProvider } from '@core/rpc';

// ============================================
// Types
// ============================================
interface BalanceInfo {
  balance: string;
  formattedBalance: string;
  usdValue: string;
}

interface AccountState {
  // 状态
  accounts: Account[];
  activeEVMAccount: Account | null;
  activeSVMAccount: Account | null;
  balances: Record<string, BalanceInfo>; // key: `${chainId}:${address}`
  isLoading: boolean;
  error: string | null;

  // Actions
  initialize: () => Promise<void>;
  setActiveAccount: (accountId: string) => void;
  addEVMAccount: (name: string) => Promise<Account>;
  addSVMAccount: (name: string) => Promise<Account>;
  renameAccount: (accountId: string, newName: string) => void;
  fetchBalance: (chainId: string, address: string) => Promise<void>;
  fetchAllBalances: () => Promise<void>;
  getActiveAccountForChain: (chainId: string) => Account | null;
}

// ============================================
// Store
// ============================================
export const useAccountStore = create<AccountState>((set, get) => ({
  // Initial state
  accounts: [],
  activeEVMAccount: null,
  activeSVMAccount: null,
  balances: {},
  isLoading: false,
  error: null,

  /**
   * 初始化
   */
  initialize: async () => {
    try {
      set({ isLoading: true, error: null });

      // 从 vault 同步账户
      await accountManager.initializeFromVault();

      const accounts = accountManager.getAllAccounts();
      const activeEVMAccount = accountManager.activeEVMAccount || null;
      const activeSVMAccount = accountManager.activeSVMAccount || null;

      set({
        accounts,
        activeEVMAccount,
        activeSVMAccount,
        isLoading: false,
      });

      // 获取余额
      get().fetchAllBalances();
    } catch (error) {
      set({
        error: (error as Error).message,
        isLoading: false,
      });
    }
  },

  /**
   * 设置活跃账户
   */
  setActiveAccount: (accountId: string) => {
    try {
      accountManager.setActiveAccount(accountId);

      const account = accountManager.getAccount(accountId);
      if (account) {
        if (account.type === 'EVM') {
          set({ activeEVMAccount: account });
        } else {
          set({ activeSVMAccount: account });
        }
      }
    } catch (error) {
      set({ error: (error as Error).message });
    }
  },

  /**
   * 添加 EVM 账户
   */
  addEVMAccount: async (name: string) => {
    set({ isLoading: true, error: null });

    try {
      const account = await accountManager.addEVMAccount(name);
      const accounts = accountManager.getAllAccounts();

      set({
        accounts,
        isLoading: false,
      });

      return account;
    } catch (error) {
      set({
        error: (error as Error).message,
        isLoading: false,
      });
      throw error;
    }
  },

  /**
   * 添加 SVM 账户
   */
  addSVMAccount: async (name: string) => {
    set({ isLoading: true, error: null });

    try {
      const account = await accountManager.addSVMAccount(name);
      const accounts = accountManager.getAllAccounts();

      set({
        accounts,
        isLoading: false,
      });

      return account;
    } catch (error) {
      set({
        error: (error as Error).message,
        isLoading: false,
      });
      throw error;
    }
  },

  /**
   * 重命名账户
   */
  renameAccount: (accountId: string, newName: string) => {
    try {
      accountManager.renameAccount(accountId, newName);
      const accounts = accountManager.getAllAccounts();
      set({ accounts });
    } catch (error) {
      set({ error: (error as Error).message });
    }
  },

  /**
   * 获取单个账户余额
   */
  fetchBalance: async (chainId: string, address: string) => {
    try {
      const chain = chainManager.getChain(chainId);
      if (!chain) return;

      let formattedBalance = '0';

      if (chain.family === 'EVM') {
        const provider = new EVMProvider(chainId);
        formattedBalance = await provider.getBalanceFormatted(address);
      } else {
        const provider = new SVMProvider(chainId);
        formattedBalance = await provider.getBalanceFormatted(address);
      }

      const key = `${chainId}:${address}`;
      set(state => ({
        balances: {
          ...state.balances,
          [key]: {
            balance: formattedBalance,
            formattedBalance,
            usdValue: '$0.00', // TODO: 价格 API
          },
        },
      }));
    } catch (error) {
      console.error(`Failed to fetch balance for ${address} on ${chainId}:`, error);
    }
  },

  /**
   * 获取所有账户余额
   */
  fetchAllBalances: async () => {
    const { accounts } = get();
    const activeChainId = chainManager.activeChainId;
    const chain = chainManager.activeChain;

    if (!chain) return;

    // 获取当前链对应类型的账户余额
    const relevantAccounts = accounts.filter(a => a.type === chain.family);

    await Promise.all(
      relevantAccounts.map(account => get().fetchBalance(activeChainId, account.address))
    );
  },

  /**
   * 获取当前链对应的活跃账户
   */
  getActiveAccountForChain: (chainId: string) => {
    const chain = chainManager.getChain(chainId);
    if (!chain) return null;

    const { activeEVMAccount, activeSVMAccount } = get();
    return chain.family === 'EVM' ? activeEVMAccount : activeSVMAccount;
  },
}));

