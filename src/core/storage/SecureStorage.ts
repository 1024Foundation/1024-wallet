/**
 * Secure Storage
 *
 * 使用 react-native-keychain 进行安全存储
 * 用于存储加密的助记词和敏感数据
 */

import * as Keychain from 'react-native-keychain';

// ============================================
// Constants
// ============================================
const SERVICE_NAME = 'com.chain1024.wallet';
const VAULT_KEY = 'vault_data';
const BIOMETRIC_KEY = 'biometric_unlock';

// ============================================
// Types
// ============================================
export interface SecureStorageOptions {
  /** 是否需要生物识别 */
  requireBiometrics?: boolean;
}

// ============================================
// Secure Storage Class
// ============================================
export class SecureStorage {
  /**
   * 存储加密的 Vault 数据
   */
  static async setVaultData(encryptedData: string): Promise<void> {
    await Keychain.setGenericPassword(VAULT_KEY, encryptedData, {
      service: SERVICE_NAME,
      accessControl: Keychain.ACCESS_CONTROL.BIOMETRY_ANY_OR_DEVICE_PASSCODE,
      accessible: Keychain.ACCESSIBLE.WHEN_UNLOCKED_THIS_DEVICE_ONLY,
    });
  }

  /**
   * 获取加密的 Vault 数据
   */
  static async getVaultData(): Promise<string | null> {
    try {
      const credentials = await Keychain.getGenericPassword({
        service: SERVICE_NAME,
      });

      if (credentials && credentials.password) {
        return credentials.password;
      }
      return null;
    } catch (error) {
      console.error('Failed to get vault data:', error);
      return null;
    }
  }

  /**
   * 删除 Vault 数据
   */
  static async clearVaultData(): Promise<void> {
    await Keychain.resetGenericPassword({ service: SERVICE_NAME });
  }

  /**
   * 检查是否存在 Vault
   */
  static async hasVault(): Promise<boolean> {
    const data = await this.getVaultData();
    return data !== null;
  }

  /**
   * 存储生物识别解锁密码
   */
  static async setBiometricPassword(password: string): Promise<boolean> {
    try {
      await Keychain.setGenericPassword(BIOMETRIC_KEY, password, {
        service: `${SERVICE_NAME}.biometric`,
        accessControl: Keychain.ACCESS_CONTROL.BIOMETRY_CURRENT_SET,
        accessible: Keychain.ACCESSIBLE.WHEN_UNLOCKED_THIS_DEVICE_ONLY,
      });
      return true;
    } catch (error) {
      console.error('Failed to set biometric password:', error);
      return false;
    }
  }

  /**
   * 使用生物识别获取密码
   */
  static async getBiometricPassword(): Promise<string | null> {
    try {
      const credentials = await Keychain.getGenericPassword({
        service: `${SERVICE_NAME}.biometric`,
        authenticationPrompt: {
          title: '解锁钱包',
          subtitle: '使用生物识别解锁您的钱包',
          cancel: '取消',
        },
      });

      if (credentials && credentials.password) {
        return credentials.password;
      }
      return null;
    } catch (error) {
      console.error('Failed to get biometric password:', error);
      return null;
    }
  }

  /**
   * 清除生物识别密码
   */
  static async clearBiometricPassword(): Promise<void> {
    await Keychain.resetGenericPassword({ service: `${SERVICE_NAME}.biometric` });
  }

  /**
   * 检查设备是否支持生物识别
   */
  static async getSupportedBiometryType(): Promise<Keychain.BIOMETRY_TYPE | null> {
    return await Keychain.getSupportedBiometryType();
  }

  /**
   * 检查是否启用了生物识别
   */
  static async hasBiometricEnabled(): Promise<boolean> {
    try {
      const credentials = await Keychain.getGenericPassword({
        service: `${SERVICE_NAME}.biometric`,
      });
      return credentials !== false;
    } catch {
      return false;
    }
  }
}

