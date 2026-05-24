/**
 * Navigation Types
 *
 * 定义所有导航参数类型
 */

import type { NavigatorScreenParams } from '@react-navigation/native';

// ============================================
// Root Stack
// ============================================
export type RootStackParamList = {
  Splash: undefined;
  AppLock: undefined;
  Onboarding: NavigatorScreenParams<OnboardingStackParamList>;
  Main: NavigatorScreenParams<MainTabParamList>;
};

// ============================================
// Onboarding Stack
// ============================================
export type OnboardingStackParamList = {
  Welcome: undefined;
  CreateOrImport: undefined;
  TermsAndPrivacy: { mode: 'create' | 'import' };
  SetPassword: { mode: 'create' | 'import' };
  EnableBiometrics: { mode: 'create' | 'import' };
  ImportRecoveryPhrase: undefined;
  BackupIntro: undefined;
  RevealRecoveryPhrase: undefined;
  ConfirmRecoveryPhrase: undefined;
  OnboardingFinish: undefined;
};

// ============================================
// Main Tab Navigator
// ============================================
export type MainTabParamList = {
  WalletTab: NavigatorScreenParams<WalletStackParamList>;
  ActivityTab: NavigatorScreenParams<ActivityStackParamList>;
  EXTab: undefined;
  BrowserTab: NavigatorScreenParams<BrowserStackParamList>;
  SettingsTab: NavigatorScreenParams<SettingsStackParamList>;
};

// ============================================
// Wallet Stack
// ============================================
export type WalletStackParamList = {
  Home: undefined;
  AccountManager: undefined;
  NetworkSelector: undefined;
  TokenDetail: {
    chainId: string;
    accountId: string;
    tokenId: string;
  };
  NFTGallery: undefined;
  NFTDetail: {
    chainId: string;
    accountId: string;
    nftId: string;
  };
  Receive: {
    tokenId?: string;
  };
  Send: {
    presetTokenId?: string;
    presetRecipient?: string;
  };
  Swap: undefined;
};

// ============================================
// Activity Stack
// ============================================
export type ActivityStackParamList = {
  ActivityList: undefined;
  ActivityDetail: {
    chainId: string;
    accountId: string;
    txId: string;
  };
};

// ============================================
// Browser Stack
// ============================================
export type BrowserStackParamList = {
  BrowserHome: undefined;
  DappBrowser: {
    url: string;
  };
  Bookmarks: undefined;
  BrowserHistory: undefined;
};

// ============================================
// Settings Stack
// ============================================
export type SettingsStackParamList = {
  SettingsHome: undefined;
  Settings: undefined;
  SecurityCenter: undefined;
  Connections: undefined;
  MWAAuth: undefined;
  Networks: undefined;
  AddNetwork: {
    editMode?: boolean;
    networkId?: string;
  };
  TokensSettings: undefined;
  Contacts: undefined;
  NotificationSettings: undefined;
  BackupPhrase: undefined;
  BackupAndRecovery: undefined;
  AdvancedSettings: undefined;
  About: undefined;
  Legal: undefined;
  Help: undefined;
};

// ============================================
// 声明全局类型
// ============================================
declare global {
   
  namespace ReactNavigation {
    interface RootParamList extends RootStackParamList {}
  }
}
