/**
 * Wallet Store
 *
 * 使用 Zustand 管理钱包全局状态
 */

import { create } from 'zustand';

import { keyVault, VaultStatus, KeyVaultState } from '@core/crypto';

// ============================================
// Types
// ============================================
interface WalletState {
  // 状态
  status: VaultStatus;
  isLoading: boolean;
  error: string | null;
  hasBiometrics: boolean;
  backupCompleted: boolean;

  // 临时数据（onboarding 流程中使用）
  tempMnemonic: string[] | null;
  tempPassword: string | null;

  // Actions
  initialize: () => Promise<void>;
  createWallet: (password: string) => Promise<string[]>;
  importWallet: (mnemonic: string, password: string) => Promise<void>;
  unlock: (password: string) => Promise<boolean>;
  unlockWithBiometrics: () => Promise<boolean>;
  lock: () => void;
  enableBiometrics: () => Promise<boolean>;
  markBackupCompleted: () => void;
  reset: () => Promise<void>;

  // Temp data management
  setTempMnemonic: (mnemonic: string[] | null) => void;
  setTempPassword: (password: string | null) => void;
  clearTempData: () => void;
}

// ============================================
// Store
// ============================================
export const useWalletStore = create<WalletState>((set) => ({
  // Initial state
  status: 'none',
  isLoading: true,
  error: null,
  hasBiometrics: false,
  backupCompleted: false,
  tempMnemonic: null,
  tempPassword: null,

  /**
   * 初始化 - 检查钱包状态
   */
  initialize: async () => {
    try {
      set({ isLoading: true, error: null });

      const state: KeyVaultState = await keyVault.getState();

      set({
        status: state.status,
        hasBiometrics: state.hasBiometrics,
        backupCompleted: state.backupCompleted,
        isLoading: false,
      });
    } catch (error) {
      set({
        error: (error as Error).message,
        isLoading: false,
      });
    }
  },

  /**
   * 创建新钱包
   */
  createWallet: async (password: string) => {
    try {
      set({ isLoading: true, error: null });

      const mnemonic = await keyVault.createWallet(password);

      set({
        status: 'unlocked',
        tempMnemonic: mnemonic,
        tempPassword: password,
        isLoading: false,
      });

      return mnemonic;
    } catch (error) {
      set({
        error: (error as Error).message,
        isLoading: false,
      });
      throw error;
    }
  },

  /**
   * 导入钱包
   */
  importWallet: async (mnemonic: string, password: string) => {
    try {
      set({ isLoading: true, error: null });

      await keyVault.importWallet(mnemonic, password);

      set({
        status: 'unlocked',
        backupCompleted: true,
        isLoading: false,
      });
    } catch (error) {
      set({
        error: (error as Error).message,
        isLoading: false,
      });
      throw error;
    }
  },

  /**
   * 解锁
   */
  unlock: async (password: string) => {
    try {
      set({ isLoading: true, error: null });

      const success = await keyVault.unlock(password);

      if (success) {
        set({
          status: 'unlocked',
          isLoading: false,
        });
      } else {
        set({
          error: '密码错误',
          isLoading: false,
        });
      }

      return success;
    } catch (error) {
      set({
        error: (error as Error).message,
        isLoading: false,
      });
      return false;
    }
  },

  /**
   * 生物识别解锁
   */
  unlockWithBiometrics: async () => {
    try {
      set({ isLoading: true, error: null });

      const success = await keyVault.unlockWithBiometrics();

      if (success) {
        set({
          status: 'unlocked',
          isLoading: false,
        });
      } else {
        set({
          error: '生物识别失败',
          isLoading: false,
        });
      }

      return success;
    } catch (error) {
      set({
        error: (error as Error).message,
        isLoading: false,
      });
      return false;
    }
  },

  /**
   * 锁定
   */
  lock: () => {
    keyVault.lock();
    set({ status: 'locked' });
  },

  /**
   * 启用生物识别
   */
  enableBiometrics: async () => {
    try {
      const success = await keyVault.enableBiometrics();
      if (success) {
        set({ hasBiometrics: true });
      }
      return success;
    } catch (error) {
      set({ error: (error as Error).message });
      return false;
    }
  },

  /**
   * 标记备份完成
   */
  markBackupCompleted: () => {
    keyVault.markBackupCompleted();
    set({ backupCompleted: true });
  },

  /**
   * 重置钱包
   */
  reset: async () => {
    await keyVault.reset();
    set({
      status: 'none',
      hasBiometrics: false,
      backupCompleted: false,
      tempMnemonic: null,
      tempPassword: null,
      error: null,
    });
  },

  // Temp data management
  setTempMnemonic: (mnemonic) => set({ tempMnemonic: mnemonic }),
  setTempPassword: (password) => set({ tempPassword: password }),
  clearTempData: () => set({ tempMnemonic: null, tempPassword: null }),
}));

