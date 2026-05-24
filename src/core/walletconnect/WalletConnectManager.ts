/**
 * WalletConnect Manager
 *
 * WalletConnect v2 核心管理器
 */

import { Core } from '@walletconnect/core';
import { buildApprovedNamespaces, getSdkError } from '@walletconnect/utils';
import { Web3Wallet } from '@walletconnect/web3wallet';

import { chainManager } from '../chains';
import { keyVault } from '../crypto';
import { AppStorage } from '../storage';

import type {
  WCSession,
  SessionProposal,
  SessionRequest,
  StoredWCSession,
  WCConnectionState,
} from './types';

// ============================================
// Constants
// ============================================
const PROJECT_ID = '3d06a905d1132987da6b020a77d6567c';
const STORAGE_KEY = 'walletconnect:sessions';

// ============================================
// Event Callbacks
// ============================================
export interface WCEventCallbacks {
  onSessionProposal?: (proposal: SessionProposal) => void;
  onSessionRequest?: (request: SessionRequest) => void;
  onSessionDelete?: (topic: string) => void;
}

// ============================================
// WalletConnect Manager Class
// ============================================
class WalletConnectManager {
  private static instance: WalletConnectManager;

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  private core: any = null;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  private web3wallet: any = null;
  private _state: WCConnectionState = 'disconnected';
  private callbacks: WCEventCallbacks = {};
  private pendingProposal: SessionProposal | null = null;
  private pendingRequest: SessionRequest | null = null;

  private constructor() {}

  static getInstance(): WalletConnectManager {
    if (!WalletConnectManager.instance) {
      WalletConnectManager.instance = new WalletConnectManager();
    }
    return WalletConnectManager.instance;
  }

  // ============================================
  // Initialization
  // ============================================

  /**
   * 初始化 WalletConnect
   */
  async initialize(): Promise<void> {
    if (this.web3wallet) {
      return; // 已初始化
    }

    try {
      this._state = 'connecting';

      // 初始化 Core
      this.core = new Core({
        projectId: PROJECT_ID,
      });

      // 初始化 Web3Wallet
      this.web3wallet = await Web3Wallet.init({
        core: this.core,
        metadata: {
          name: 'Wallet1024',
          description: 'A multi-chain Web3 wallet',
          url: 'https://wallet1024.app',
          icons: ['https://wallet1024.app/icon.png'],
        },
      });

      // 设置事件监听
      this.setupEventListeners();

      this._state = 'connected';
    } catch (error) {
      this._state = 'error';
      throw error;
    }
  }

  /**
   * 设置事件监听器
   */
  private setupEventListeners(): void {
    if (!this.web3wallet) return;

    // 会话提案
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    this.web3wallet.on('session_proposal', async (proposal: any) => {
      this.pendingProposal = proposal as SessionProposal;
      this.callbacks.onSessionProposal?.(proposal as SessionProposal);
    });

    // 会话请求
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    this.web3wallet.on('session_request', async (request: any) => {
      this.pendingRequest = request as SessionRequest;
      this.callbacks.onSessionRequest?.(request as SessionRequest);
    });

    // 会话删除
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    this.web3wallet.on('session_delete', async (event: any) => {
      this.callbacks.onSessionDelete?.(event.topic);
      this.removeStoredSession(event.topic);
    });
  }

  // ============================================
  // Connection
  // ============================================

  /**
   * 通过 URI 连接
   */
  async pair(uri: string): Promise<void> {
    if (!this.web3wallet) {
      await this.initialize();
    }

    try {
      await this.web3wallet!.pair({ uri });
    } catch (error) {
      throw error;
    }
  }

  /**
   * 批准会话提案
   */
  async approveSession(proposal: SessionProposal): Promise<WCSession> {
    if (!this.web3wallet) {
      throw new Error('WalletConnect not initialized');
    }

    try {
      // 获取账户
      const evmAccounts = keyVault.getAccounts().filter(a => a.type === 'EVM');
      const evmChains = chainManager.getEVMChains();

      // 构建 CAIP-10 账户 ID
      const accounts = evmChains.flatMap(chain =>
        evmAccounts.map(account => `eip155:${chain.chainId}:${account.address}`)
      );

      // 构建批准的命名空间
      const approvedNamespaces = buildApprovedNamespaces({
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        proposal: proposal.params as any,
        supportedNamespaces: {
          eip155: {
            chains: evmChains.map(c => `eip155:${c.chainId}`),
            methods: [
              'eth_sendTransaction',
              'eth_signTransaction',
              'eth_sign',
              'personal_sign',
              'eth_signTypedData',
              'eth_signTypedData_v3',
              'eth_signTypedData_v4',
            ],
            events: ['chainChanged', 'accountsChanged'],
            accounts,
          },
        },
      });

      // 批准会话
      const session = await this.web3wallet!.approveSession({
        id: proposal.id,
        namespaces: approvedNamespaces,
      });

      // 存储会话
      this.storeSession(session);

      this.pendingProposal = null;

      return {
        topic: session.topic,
        peerMeta: session.peer.metadata,
        namespaces: session.namespaces,
        expiry: session.expiry,
        acknowledged: session.acknowledged,
      };
    } catch (error) {
      console.error('[WalletConnect] Approve session failed:', error);
      throw error;
    }
  }

  /**
   * 拒绝会话提案
   */
  async rejectSession(proposal: SessionProposal): Promise<void> {
    if (!this.web3wallet) {
      throw new Error('WalletConnect not initialized');
    }

    try {
      await this.web3wallet.rejectSession({
        id: proposal.id,
        reason: getSdkError('USER_REJECTED'),
      });

      this.pendingProposal = null;
    } catch (error) {
      console.error('[WalletConnect] Reject session failed:', error);
      throw error;
    }
  }

  // ============================================
  // Request Handling
  // ============================================

  /**
   * 批准请求
   */
  async approveRequest(request: SessionRequest, result: unknown): Promise<void> {
    if (!this.web3wallet) {
      throw new Error('WalletConnect not initialized');
    }

    try {
      await this.web3wallet.respondSessionRequest({
        topic: request.topic,
        response: {
          id: request.id,
          jsonrpc: '2.0',
          result,
        },
      });

      this.pendingRequest = null;
    } catch (error) {
      console.error('[WalletConnect] Approve request failed:', error);
      throw error;
    }
  }

  /**
   * 拒绝请求
   */
  async rejectRequest(request: SessionRequest, message?: string): Promise<void> {
    if (!this.web3wallet) {
      throw new Error('WalletConnect not initialized');
    }

    try {
      await this.web3wallet.respondSessionRequest({
        topic: request.topic,
        response: {
          id: request.id,
          jsonrpc: '2.0',
          error: {
            code: 4001,
            message: message || 'User rejected',
          },
        },
      });

      this.pendingRequest = null;
    } catch (error) {
      console.error('[WalletConnect] Reject request failed:', error);
      throw error;
    }
  }

  // ============================================
  // Session Management
  // ============================================

  /**
   * 获取所有活跃会话
   */
  getActiveSessions(): WCSession[] {
    if (!this.web3wallet) {
      return [];
    }

    const sessions = this.web3wallet.getActiveSessions();
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    return Object.values(sessions).map((session: any) => ({
      topic: session.topic,
      peerMeta: session.peer.metadata,
      namespaces: session.namespaces,
      expiry: session.expiry,
      acknowledged: session.acknowledged,
    }));
  }

  /**
   * 断开会话
   */
  async disconnectSession(topic: string): Promise<void> {
    if (!this.web3wallet) {
      throw new Error('WalletConnect not initialized');
    }

    try {
      await this.web3wallet.disconnectSession({
        topic,
        reason: getSdkError('USER_DISCONNECTED'),
      });

      this.removeStoredSession(topic);
    } catch (error) {
      console.error('[WalletConnect] Disconnect session failed:', error);
      throw error;
    }
  }

  /**
   * 断开所有会话
   */
  async disconnectAllSessions(): Promise<void> {
    const sessions = this.getActiveSessions();
    await Promise.all(sessions.map(s => this.disconnectSession(s.topic)));
  }

  // ============================================
  // Storage
  // ============================================

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  private storeSession(session: any): void {
    const stored = this.getStoredSessions();
    const newSession: StoredWCSession = {
      topic: session.topic,
      peerName: session.peer.metadata.name,
      peerUrl: session.peer.metadata.url,
      peerIcon: session.peer.metadata.icons[0],
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      accounts: Object.values(session.namespaces).flatMap((ns: any) => ns.accounts),
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      chains: Object.values(session.namespaces).flatMap((ns: any) => ns.chains || []),
      expiry: session.expiry,
      connectedAt: Date.now(),
    };

    stored.push(newSession);
    AppStorage.setObject(STORAGE_KEY, stored);
  }

  private removeStoredSession(topic: string): void {
    const stored = this.getStoredSessions();
    const filtered = stored.filter(s => s.topic !== topic);
    AppStorage.setObject(STORAGE_KEY, filtered);
  }

  getStoredSessions(): StoredWCSession[] {
    return AppStorage.getObject<StoredWCSession[]>(STORAGE_KEY) || [];
  }

  // ============================================
  // Event Callbacks
  // ============================================

  setCallbacks(callbacks: WCEventCallbacks): void {
    this.callbacks = callbacks;
  }

  // ============================================
  // Getters
  // ============================================

  get state(): WCConnectionState {
    return this._state;
  }

  get isInitialized(): boolean {
    return this.web3wallet !== null;
  }

  getPendingProposal(): SessionProposal | null {
    return this.pendingProposal;
  }

  getPendingRequest(): SessionRequest | null {
    return this.pendingRequest;
  }
}

// ============================================
// Export Singleton
// ============================================
export const walletConnectManager = WalletConnectManager.getInstance();

