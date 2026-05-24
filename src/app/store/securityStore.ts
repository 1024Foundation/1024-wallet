/**
 * Security Store
 *
 * 安全设置状态管理
 */

import { create } from 'zustand';

import {
  phishingDetector,
  riskAnalyzer,
  DEFAULT_SECURITY_SETTINGS,
} from '../../core';
import type {
  SecuritySettings,
  PhishingSite,
  BlacklistAddress,
  BlacklistContract,
} from '../../core/security/types';
import { AppStorage } from '../../core/storage';

// ============================================
// Types
// ============================================
interface SecurityState {
  // 设置
  settings: SecuritySettings;

  // 黑名单统计
  phishingCount: number;
  addressBlacklistCount: number;
  contractBlacklistCount: number;
  lastPhishingUpdate: number;

  // 操作
  loadSettings: () => void;
  updateSettings: (settings: Partial<SecuritySettings>) => void;
  refreshStats: () => void;
  updatePhishingList: () => Promise<boolean>;

  // 黑名单操作
  getPhishingList: () => PhishingSite[];
  getAddressBlacklist: () => BlacklistAddress[];
  getContractBlacklist: () => BlacklistContract[];
  addPhishingSite: (site: Omit<PhishingSite, 'addedAt'>) => void;
  addBlacklistAddress: (entry: Omit<BlacklistAddress, 'addedAt'>) => void;
}

const SETTINGS_KEY = 'security:settings';

// ============================================
// Store
// ============================================
export const useSecurityStore = create<SecurityState>((set, get) => ({
  settings: DEFAULT_SECURITY_SETTINGS,
  phishingCount: 0,
  addressBlacklistCount: 0,
  contractBlacklistCount: 0,
  lastPhishingUpdate: 0,

  loadSettings: () => {
    const stored = AppStorage.getObject<SecuritySettings>(SETTINGS_KEY);
    if (stored) {
      set({ settings: { ...DEFAULT_SECURITY_SETTINGS, ...stored } });
    }
    get().refreshStats();
  },

  updateSettings: (newSettings) => {
    const updated = { ...get().settings, ...newSettings };
    set({ settings: updated });
    AppStorage.setObject(SETTINGS_KEY, updated);
  },

  refreshStats: () => {
    const phishingList = phishingDetector.getBlacklist();
    const addressList = riskAnalyzer.getAddressBlacklist();
    const contractList = riskAnalyzer.getContractBlacklist();

    set({
      phishingCount: phishingList.length,
      addressBlacklistCount: addressList.length,
      contractBlacklistCount: contractList.length,
      lastPhishingUpdate: phishingDetector.getLastUpdateTime(),
    });
  },

  updatePhishingList: async () => {
    const success = await phishingDetector.updateFromRemote();
    if (success) {
      get().refreshStats();
    }
    return success;
  },

  getPhishingList: () => phishingDetector.getBlacklist(),

  getAddressBlacklist: () => riskAnalyzer.getAddressBlacklist(),

  getContractBlacklist: () => riskAnalyzer.getContractBlacklist(),

  addPhishingSite: (site) => {
    phishingDetector.addToBlacklist(site);
    get().refreshStats();
  },

  addBlacklistAddress: (entry) => {
    riskAnalyzer.addAddressToBlacklist(entry);
    get().refreshStats();
  },
}));

