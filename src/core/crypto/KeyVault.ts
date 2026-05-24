/**
 * KeyVault
 *
 * 核心密钥管理模块
 * 负责：
 * - 创建/恢复钱包
 * - 加密/解密助记词
 * - 派生账户
 * - 锁定/解锁
 */

import { AppStorage, StorageKeys } from '../storage/AppStorage';
import { SecureStorage } from '../storage/SecureStorage';

import { encryptData, decryptData } from './encryption';
import { HDWallet } from './HDWallet';

// ============================================
// Types
// ============================================
export type VaultStatus = 'none' | 'locked' | 'unlocked';

export interface KeyVaultState {
  status: VaultStatus;
  hasBiometrics: boolean;
  backupCompleted: boolean;
}

interface VaultData {
  encryptedMnemonic: string;
  accounts: StoredAccount[];
  createdAt: number;
  version: number;
}

interface StoredAccount {
  id: string;
  name: string;
  type: 'EVM' | 'SVM';
  index: number;
  address: string;
  publicKey: string;
}

// ============================================
// KeyVault Class
// ============================================
export class KeyVault {
  private static instance: KeyVault;

  private hdWallet: HDWallet | null = null;
  private password: string | null = null;
  private accounts: StoredAccount[] = [];
  private _status: VaultStatus = 'none';

  private constructor() {}

  static getInstance(): KeyVault {
    if (!KeyVault.instance) {
      KeyVault.instance = new KeyVault();
    }
    return KeyVault.instance;
  }

  // ============================================
  // State
  // ============================================

  /**
   * 获取当前状态
   */
  async getState(): Promise<KeyVaultState> {
    const hasVault = await SecureStorage.hasVault();

    if (!hasVault) {
      this._status = 'none';
    } else if (!this.hdWallet) {
      this._status = 'locked';
    } else {
      this._status = 'unlocked';
    }

    const hasBiometrics = await SecureStorage.hasBiometricEnabled();
    const backupCompleted = AppStorage.getBoolean(StorageKeys.BACKUP_COMPLETED) ?? false;

    return {
      status: this._status,
      hasBiometrics,
      backupCompleted,
    };
  }

  /**
   * 获取状态（同步）
   */
  get status(): VaultStatus {
    return this._status;
  }

  /**
   * 是否已解锁
   */
  get isUnlocked(): boolean {
    return this._status === 'unlocked' && this.hdWallet !== null;
  }

  // ============================================
  // Wallet Creation
  // ============================================

  /**
   * 创建新钱包
   */
  async createWallet(password: string): Promise<string[]> {
    // 生成 HD 钱包
    const wallet = await HDWallet.generate();

    // 加密并存储
    await this.saveWallet(wallet, password);

    // 创建默认账户
    await this.createDefaultAccounts();

    // 更新状态
    this.hdWallet = wallet;
    this.password = password;
    this._status = 'unlocked';

    // 标记钱包已初始化
    AppStorage.setBoolean(StorageKeys.WALLET_INITIALIZED, true);

    return wallet.getMnemonicWords();
  }

  /**
   * 从助记词恢复钱包
   */
  async importWallet(mnemonicPhrase: string, password: string): Promise<void> {
    // 验证并创建 HD 钱包
    const wallet = await HDWallet.fromMnemonic(mnemonicPhrase);

    // 加密并存储
    await this.saveWallet(wallet, password);

    // 创建默认账户
    await this.createDefaultAccounts();

    // 更新状态
    this.hdWallet = wallet;
    this.password = password;
    this._status = 'unlocked';

    // 标记钱包已初始化和备份完成（导入的钱包视为已备份）
    AppStorage.setBoolean(StorageKeys.WALLET_INITIALIZED, true);
    AppStorage.setBoolean(StorageKeys.BACKUP_COMPLETED, true);
  }

  /**
   * 保存钱包到安全存储
   */
  private async saveWallet(wallet: HDWallet, password: string): Promise<void> {
    const walletMnemonic = wallet.getMnemonic();
    const encryptedMnemonic = await encryptData(walletMnemonic, password);

    const vaultData: VaultData = {
      encryptedMnemonic,
      accounts: [],
      createdAt: Date.now(),
      version: 1,
    };

    await SecureStorage.setVaultData(JSON.stringify(vaultData));
  }

  /**
   * 创建默认账户
   */
  private async createDefaultAccounts(): Promise<void> {
    if (!this.hdWallet) return;

    // 创建 EVM 主账户
    const evmAccount = this.hdWallet.deriveEVMAccount(0);
    const evmStored: StoredAccount = {
      id: `evm-0`,
      name: 'EVM 主账户',
      type: 'EVM',
      index: 0,
      address: evmAccount.address,
      publicKey: evmAccount.publicKey,
    };

    // 创建 Solana 主账户
    const solAccount = this.hdWallet.deriveSolanaAccount(0);
    const solStored: StoredAccount = {
      id: `sol-0`,
      name: 'Solana 主账户',
      type: 'SVM',
      index: 0,
      address: solAccount.address,
      publicKey: solAccount.publicKey,
    };

    this.accounts = [evmStored, solStored];
    await this.saveAccounts();
  }

  /**
   * 保存账户列表
   */
  private async saveAccounts(): Promise<void> {
    AppStorage.setObject(StorageKeys.ACCOUNTS, this.accounts);

    // 更新 vault data
    const vaultDataStr = await SecureStorage.getVaultData();
    if (vaultDataStr && this.password) {
      const vaultData: VaultData = JSON.parse(vaultDataStr);
      vaultData.accounts = this.accounts;
      await SecureStorage.setVaultData(JSON.stringify(vaultData));
    }
  }

  // ============================================
  // Lock / Unlock
  // ============================================

  /**
   * 使用密码解锁
   */
  async unlock(password: string): Promise<boolean> {
    try {
      const vaultDataStr = await SecureStorage.getVaultData();
      if (!vaultDataStr) {
        throw new Error('No vault found');
      }

      const vaultData: VaultData = JSON.parse(vaultDataStr);

      // 解密助记词并恢复 HD 钱包
      const decryptedMnemonic = await decryptData(vaultData.encryptedMnemonic, password);
      this.hdWallet = await HDWallet.fromMnemonic(decryptedMnemonic);
      this.password = password;
      this.accounts = vaultData.accounts;
      this._status = 'unlocked';

      return true;
    } catch (error) {
      console.error('Unlock failed:', error);
      return false;
    }
  }

  /**
   * 使用生物识别解锁
   */
  async unlockWithBiometrics(): Promise<boolean> {
    try {
      const password = await SecureStorage.getBiometricPassword();
      if (!password) {
        return false;
      }

      return await this.unlock(password);
    } catch (error) {
      console.error('Biometric unlock failed:', error);
      return false;
    }
  }

  /**
   * 锁定钱包
   */
  lock(): void {
    if (this.hdWallet) {
      this.hdWallet.destroy();
    }
    this.hdWallet = null;
    this.password = null;
    this._status = 'locked';
  }

  // ============================================
  // Biometrics
  // ============================================

  /**
   * 启用生物识别
   */
  async enableBiometrics(): Promise<boolean> {
    if (!this.password) {
      throw new Error('Wallet must be unlocked to enable biometrics');
    }

    const success = await SecureStorage.setBiometricPassword(this.password);
    if (success) {
      AppStorage.setBoolean(StorageKeys.BIOMETRICS_ENABLED, true);
    }
    return success;
  }

  /**
   * 禁用生物识别
   */
  async disableBiometrics(): Promise<void> {
    await SecureStorage.clearBiometricPassword();
    AppStorage.setBoolean(StorageKeys.BIOMETRICS_ENABLED, false);
  }

  // ============================================
  // Account Management
  // ============================================

  /**
   * 获取所有账户
   */
  getAccounts(): StoredAccount[] {
    return this.accounts;
  }

  /**
   * 派生新 EVM 账户
   */
  async addEVMAccount(name: string): Promise<StoredAccount> {
    if (!this.hdWallet) {
      throw new Error('Wallet not unlocked');
    }

    const evmAccounts = this.accounts.filter(a => a.type === 'EVM');
    const nextIndex = evmAccounts.length;

    const derived = this.hdWallet.deriveEVMAccount(nextIndex);
    const account: StoredAccount = {
      id: `evm-${nextIndex}`,
      name,
      type: 'EVM',
      index: nextIndex,
      address: derived.address,
      publicKey: derived.publicKey,
    };

    this.accounts.push(account);
    await this.saveAccounts();

    return account;
  }

  /**
   * 派生新 Solana 账户
   */
  async addSolanaAccount(name: string): Promise<StoredAccount> {
    if (!this.hdWallet) {
      throw new Error('Wallet not unlocked');
    }

    const solAccounts = this.accounts.filter(a => a.type === 'SVM');
    const nextIndex = solAccounts.length;

    const derived = this.hdWallet.deriveSolanaAccount(nextIndex);
    const account: StoredAccount = {
      id: `sol-${nextIndex}`,
      name,
      type: 'SVM',
      index: nextIndex,
      address: derived.address,
      publicKey: derived.publicKey,
    };

    this.accounts.push(account);
    await this.saveAccounts();

    return account;
  }

  // ============================================
  // Signing
  // ============================================

  /**
   * 获取 EVM 账户私钥（用于签名）
   */
  getEVMPrivateKey(accountId: string): string {
    if (!this.hdWallet) {
      throw new Error('Wallet not unlocked');
    }

    const account = this.accounts.find(a => a.id === accountId && a.type === 'EVM');
    if (!account) {
      throw new Error('Account not found');
    }

    const derived = this.hdWallet.deriveEVMAccount(account.index, true);
    return derived.privateKey!;
  }

  /**
   * 获取 Solana 账户私钥（用于签名）
   */
  getSolanaPrivateKey(accountId: string): string {
    if (!this.hdWallet) {
      throw new Error('Wallet not unlocked');
    }

    const account = this.accounts.find(a => a.id === accountId && a.type === 'SVM');
    if (!account) {
      throw new Error('Account not found');
    }

    const derived = this.hdWallet.deriveSolanaAccount(account.index, true);
    return derived.privateKey!;
  }

  // ============================================
  // Backup
  // ============================================

  /**
   * 获取助记词（用于备份）
   */
  getMnemonic(): string[] {
    if (!this.hdWallet) {
      throw new Error('Wallet not unlocked');
    }
    return this.hdWallet.getMnemonicWords();
  }

  /**
   * 标记备份完成
   */
  markBackupCompleted(): void {
    AppStorage.setBoolean(StorageKeys.BACKUP_COMPLETED, true);
  }

  // ============================================
  // Reset
  // ============================================

  /**
   * 重置钱包（删除所有数据）
   */
  async reset(): Promise<void> {
    this.lock();
    await SecureStorage.clearVaultData();
    await SecureStorage.clearBiometricPassword();
    AppStorage.clearAll();
    this.accounts = [];
    this._status = 'none';
  }
}

// ============================================
// Export Singleton
// ============================================
export const keyVault = KeyVault.getInstance();

