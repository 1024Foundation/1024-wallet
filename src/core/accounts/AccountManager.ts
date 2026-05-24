/**
 * Account Manager
 *
 * 管理多账户
 */

import type { ChainFamily } from '../chains/types';
import { keyVault } from '../crypto/KeyVault';
import { AppStorage, StorageKeys } from '../storage';

import type { Account } from './types';

// ============================================
// Account Manager Class
// ============================================
export class AccountManager {
  private static instance: AccountManager;

  private accounts: Account[] = [];
  private _activeEVMAccountId: string | null = null;
  private _activeSVMAccountId: string | null = null;

  private constructor() {
    this.loadAccounts();
  }

  static getInstance(): AccountManager {
    if (!AccountManager.instance) {
      AccountManager.instance = new AccountManager();
    }
    return AccountManager.instance;
  }

  // ============================================
  // Initialization
  // ============================================

  private loadAccounts(): void {
    const accounts = AppStorage.getObject<Account[]>(StorageKeys.ACCOUNTS);
    if (accounts) {
      this.accounts = accounts;
    }

    const activeAccountId = AppStorage.getString(StorageKeys.ACTIVE_ACCOUNT_ID);
    if (activeAccountId) {
      const account = this.accounts.find(a => a.id === activeAccountId);
      if (account) {
        if (account.type === 'EVM') {
          this._activeEVMAccountId = activeAccountId;
        } else {
          this._activeSVMAccountId = activeAccountId;
        }
      }
    }

    // 设置默认活跃账户
    this.setDefaultActiveAccounts();
  }

  private setDefaultActiveAccounts(): void {
    if (!this._activeEVMAccountId) {
      const evmAccount = this.accounts.find(a => a.type === 'EVM' && !a.hidden);
      if (evmAccount) {
        this._activeEVMAccountId = evmAccount.id;
      }
    }

    if (!this._activeSVMAccountId) {
      const svmAccount = this.accounts.find(a => a.type === 'SVM' && !a.hidden);
      if (svmAccount) {
        this._activeSVMAccountId = svmAccount.id;
      }
    }
  }

  private saveAccounts(): void {
    AppStorage.setObject(StorageKeys.ACCOUNTS, this.accounts);
  }

  // ============================================
  // Getters
  // ============================================

  /**
   * 获取所有账户
   */
  getAllAccounts(): Account[] {
    return this.accounts.filter(a => !a.hidden);
  }

  /**
   * 获取 EVM 账户
   */
  getEVMAccounts(): Account[] {
    return this.accounts.filter(a => a.type === 'EVM' && !a.hidden);
  }

  /**
   * 获取 SVM 账户
   */
  getSVMAccounts(): Account[] {
    return this.accounts.filter(a => a.type === 'SVM' && !a.hidden);
  }

  /**
   * 获取活跃 EVM 账户
   */
  get activeEVMAccount(): Account | undefined {
    return this.accounts.find(a => a.id === this._activeEVMAccountId);
  }

  /**
   * 获取活跃 SVM 账户
   */
  get activeSVMAccount(): Account | undefined {
    return this.accounts.find(a => a.id === this._activeSVMAccountId);
  }

  /**
   * 根据链家族获取活跃账户
   */
  getActiveAccount(family: ChainFamily): Account | undefined {
    return family === 'EVM' ? this.activeEVMAccount : this.activeSVMAccount;
  }

  /**
   * 根据 ID 获取账户
   */
  getAccount(accountId: string): Account | undefined {
    return this.accounts.find(a => a.id === accountId);
  }

  /**
   * 根据地址获取账户
   */
  getAccountByAddress(address: string): Account | undefined {
    return this.accounts.find(
      a => a.address.toLowerCase() === address.toLowerCase()
    );
  }

  // ============================================
  // Account Management
  // ============================================

  /**
   * 初始化默认账户（从 KeyVault 同步）
   */
  async initializeFromVault(): Promise<void> {
    if (!keyVault.isUnlocked) {
      throw new Error('Wallet is locked');
    }

    const vaultAccounts = keyVault.getAccounts();

    // 转换为 Account 类型
    this.accounts = vaultAccounts.map(va => ({
      id: va.id,
      name: va.name,
      type: va.type,
      index: va.index,
      publicKey: va.publicKey,
      address: va.address,
      createdAt: Date.now(),
      hidden: false,
    }));

    this.saveAccounts();
    this.setDefaultActiveAccounts();
  }

  /**
   * 添加 EVM 账户
   */
  async addEVMAccount(name: string): Promise<Account> {
    if (!keyVault.isUnlocked) {
      throw new Error('Wallet is locked');
    }

    const vaultAccount = await keyVault.addEVMAccount(name);

    const account: Account = {
      id: vaultAccount.id,
      name: vaultAccount.name,
      type: 'EVM',
      index: vaultAccount.index,
      publicKey: vaultAccount.publicKey,
      address: vaultAccount.address,
      createdAt: Date.now(),
      hidden: false,
    };

    this.accounts.push(account);
    this.saveAccounts();

    return account;
  }

  /**
   * 添加 SVM 账户
   */
  async addSVMAccount(name: string): Promise<Account> {
    if (!keyVault.isUnlocked) {
      throw new Error('Wallet is locked');
    }

    const vaultAccount = await keyVault.addSolanaAccount(name);

    const account: Account = {
      id: vaultAccount.id,
      name: vaultAccount.name,
      type: 'SVM',
      index: vaultAccount.index,
      publicKey: vaultAccount.publicKey,
      address: vaultAccount.address,
      createdAt: Date.now(),
      hidden: false,
    };

    this.accounts.push(account);
    this.saveAccounts();

    return account;
  }

  /**
   * 重命名账户
   */
  renameAccount(accountId: string, newName: string): void {
    const account = this.accounts.find(a => a.id === accountId);
    if (!account) {
      throw new Error(`Account not found: ${accountId}`);
    }

    account.name = newName;
    this.saveAccounts();
  }

  /**
   * 隐藏账户
   */
  hideAccount(accountId: string): void {
    const account = this.accounts.find(a => a.id === accountId);
    if (!account) {
      throw new Error(`Account not found: ${accountId}`);
    }

    // 不能隐藏最后一个同类型账户
    const sameTypeAccounts = this.accounts.filter(
      a => a.type === account.type && !a.hidden
    );
    if (sameTypeAccounts.length <= 1) {
      throw new Error('Cannot hide the last account of this type');
    }

    account.hidden = true;
    this.saveAccounts();

    // 如果隐藏的是活跃账户，切换到其他账户
    if (account.type === 'EVM' && this._activeEVMAccountId === accountId) {
      const nextAccount = this.getEVMAccounts()[0];
      if (nextAccount) {
        this.setActiveAccount(nextAccount.id);
      }
    } else if (account.type === 'SVM' && this._activeSVMAccountId === accountId) {
      const nextAccount = this.getSVMAccounts()[0];
      if (nextAccount) {
        this.setActiveAccount(nextAccount.id);
      }
    }
  }

  /**
   * 显示隐藏的账户
   */
  unhideAccount(accountId: string): void {
    const account = this.accounts.find(a => a.id === accountId);
    if (!account) {
      throw new Error(`Account not found: ${accountId}`);
    }

    account.hidden = false;
    this.saveAccounts();
  }

  // ============================================
  // Active Account
  // ============================================

  /**
   * 设置活跃账户
   */
  setActiveAccount(accountId: string): void {
    const account = this.accounts.find(a => a.id === accountId);
    if (!account) {
      throw new Error(`Account not found: ${accountId}`);
    }

    if (account.type === 'EVM') {
      this._activeEVMAccountId = accountId;
    } else {
      this._activeSVMAccountId = accountId;
    }

    AppStorage.setString(StorageKeys.ACTIVE_ACCOUNT_ID, accountId);
  }

  // ============================================
  // Reset
  // ============================================

  /**
   * 重置所有账户
   */
  reset(): void {
    this.accounts = [];
    this._activeEVMAccountId = null;
    this._activeSVMAccountId = null;
    AppStorage.delete(StorageKeys.ACCOUNTS);
    AppStorage.delete(StorageKeys.ACTIVE_ACCOUNT_ID);
  }
}

// ============================================
// Export Singleton
// ============================================
export const accountManager = AccountManager.getInstance();

