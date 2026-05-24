/**
 * Mobile Wallet Adapter Manager
 *
 * Solana MWA 核心管理器
 * 实现钱包端的 MWA 协议
 */

import { Linking } from 'react-native';

import { keyVault } from '../crypto';
import { AppStorage } from '../storage';
import { SVMTransactionBuilder } from '../transactions';

import {
  MWAErrorCode,
  type AppIdentity,
  type AuthorizeRequest,
  type AuthorizeResponse,
  type AuthorizedAccount,
  type MWAPendingRequest,
  type MWARequestType,
  type MWASession,
  type SignAndSendTransactionsRequest,
  type SignedPayloadsResponse,
  type SignMessagesRequest,
  type SignTransactionsRequest,
} from './types';

// ============================================
// Constants
// ============================================
const STORAGE_KEY = 'mwa:sessions';
const MWA_SCHEME = 'solana-wallet';
const WALLET_BASE_URI = 'wallet1024://mwa-response';

// ============================================
// Event Callbacks
// ============================================
export interface MWAEventCallbacks {
  onAuthorizeRequest?: (request: MWAPendingRequest) => void;
  onSignTransactionsRequest?: (request: MWAPendingRequest) => void;
  onSignMessagesRequest?: (request: MWAPendingRequest) => void;
  onSignAndSendRequest?: (request: MWAPendingRequest) => void;
}

// ============================================
// MWA Manager Class
// ============================================
class MWAManager {
  private static instance: MWAManager;

  private sessions: Map<string, MWASession> = new Map();
  private callbacks: MWAEventCallbacks = {};
  private pendingRequest: MWAPendingRequest | null = null;

  private constructor() {
    this.loadSessions();
    this.setupDeepLinkListener();
  }

  static getInstance(): MWAManager {
    if (!MWAManager.instance) {
      MWAManager.instance = new MWAManager();
    }
    return MWAManager.instance;
  }

  // ============================================
  // Initialization
  // ============================================

  private loadSessions(): void {
    const stored = AppStorage.getObject<MWASession[]>(STORAGE_KEY);
    if (stored) {
      stored.forEach(session => {
        this.sessions.set(session.id, session);
      });
    }
  }

  private saveSessions(): void {
    AppStorage.setObject(STORAGE_KEY, Array.from(this.sessions.values()));
  }

  private setupDeepLinkListener(): void {
    // 监听深度链接
    Linking.addEventListener('url', this.handleDeepLink.bind(this));

    // 处理应用启动时的深度链接
    Linking.getInitialURL().then(url => {
      if (url) {
        this.handleDeepLink({ url });
      }
    });
  }

  // ============================================
  // Deep Link Handling
  // ============================================

  private handleDeepLink(event: { url: string }): void {
    const { url } = event;

    // 检查是否是 MWA 请求
    if (!url.startsWith(`${MWA_SCHEME}://`)) {
      return;
    }

    try {
      const parsedUrl = new URL(url);
      const method = parsedUrl.pathname.replace(/^\/+/, '');
      const params = Object.fromEntries(parsedUrl.searchParams);

      this.handleMWARequest(method as MWARequestType, params);
    } catch (error) {
      console.error('[MWA] Failed to parse deep link:', error);
    }
  }

  private handleMWARequest(method: MWARequestType, params: Record<string, string>): void {
    const appIdentity: AppIdentity = {
      uri: params.app_uri,
      name: params.app_name,
      icon: params.app_icon,
    };

    const requestId = `mwa-${Date.now()}`;

    switch (method) {
      case 'authorize':
        this.handleAuthorize(requestId, appIdentity, params);
        break;
      case 'sign_transactions':
        this.handleSignTransactions(requestId, appIdentity, params);
        break;
      case 'sign_messages':
        this.handleSignMessages(requestId, appIdentity, params);
        break;
      case 'sign_and_send_transactions':
        this.handleSignAndSend(requestId, appIdentity, params);
        break;
      case 'deauthorize':
        this.handleDeauthorize(params);
        break;
      default:
        console.warn('[MWA] Unsupported method:', method);
    }
  }

  // ============================================
  // Request Handlers
  // ============================================

  private handleAuthorize(
    requestId: string,
    appIdentity: AppIdentity,
    params: Record<string, string>
  ): void {
    const request: AuthorizeRequest = {
      identity: appIdentity,
      chain: params.cluster || 'solana:mainnet',
      features: params.features?.split(','),
    };

    const pendingRequest: MWAPendingRequest = {
      id: requestId,
      type: 'authorize',
      appIdentity,
      request,
      callbackUrl: params.callback_url || params.redirect_uri,
      resolve: () => {},
      reject: () => {},
    };

    this.pendingRequest = pendingRequest;
    this.callbacks.onAuthorizeRequest?.(pendingRequest);
  }

  private handleSignTransactions(
    requestId: string,
    appIdentity: AppIdentity,
    params: Record<string, string>
  ): void {
    const request: SignTransactionsRequest = {
      payloads: params.payloads?.split(',') || [],
    };

    const pendingRequest: MWAPendingRequest = {
      id: requestId,
      type: 'sign_transactions',
      appIdentity,
      request,
      callbackUrl: params.callback_url || params.redirect_uri,
      resolve: () => {},
      reject: () => {},
    };

    this.pendingRequest = pendingRequest;
    this.callbacks.onSignTransactionsRequest?.(pendingRequest);
  }

  private handleSignMessages(
    requestId: string,
    appIdentity: AppIdentity,
    params: Record<string, string>
  ): void {
    const request: SignMessagesRequest = {
      payloads: params.payloads?.split(',') || [],
      addresses: params.addresses?.split(',') || [],
    };

    const pendingRequest: MWAPendingRequest = {
      id: requestId,
      type: 'sign_messages',
      appIdentity,
      request,
      callbackUrl: params.callback_url || params.redirect_uri,
      resolve: () => {},
      reject: () => {},
    };

    this.pendingRequest = pendingRequest;
    this.callbacks.onSignMessagesRequest?.(pendingRequest);
  }

  private handleSignAndSend(
    requestId: string,
    appIdentity: AppIdentity,
    params: Record<string, string>
  ): void {
    const request: SignAndSendTransactionsRequest = {
      payloads: params.payloads?.split(',') || [],
      commitment: (params.commitment as 'processed' | 'confirmed' | 'finalized') || 'confirmed',
      skipPreflight: params.skip_preflight === 'true',
    };

    const pendingRequest: MWAPendingRequest = {
      id: requestId,
      type: 'sign_and_send_transactions',
      appIdentity,
      request,
      callbackUrl: params.callback_url || params.redirect_uri,
      resolve: () => {},
      reject: () => {},
    };

    this.pendingRequest = pendingRequest;
    this.callbacks.onSignAndSendRequest?.(pendingRequest);
  }

  private handleDeauthorize(params: Record<string, string>): void {
    const authToken = params.auth_token;
    if (authToken && this.sessions.has(authToken)) {
      this.sessions.delete(authToken);
      this.saveSessions();
    }
  }

  // ============================================
  // Response Methods
  // ============================================

  /**
   * 发送回调响应给 dApp
   */
  private async sendCallbackResponse(
    callbackUrl: string | undefined,
    response: Record<string, unknown>
  ): Promise<void> {
    if (!callbackUrl) {
      console.warn('[MWA] No callback URL provided');
      return;
    }

    try {
      // 构建回调 URL
      const url = new URL(callbackUrl);

      // 添加响应参数
      Object.entries(response).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          if (typeof value === 'object') {
            url.searchParams.set(key, JSON.stringify(value));
          } else {
            url.searchParams.set(key, String(value));
          }
        }
      });

      // 打开回调 URL
      const canOpen = await Linking.canOpenURL(url.toString());
      if (canOpen) {
        await Linking.openURL(url.toString());
      } else {
        console.warn('[MWA] Cannot open callback URL:', url.toString());
      }
    } catch (error) {
      console.error('[MWA] Failed to send callback response:', error);
    }
  }

  /**
   * 发送错误回调
   */
  private async sendErrorCallback(
    callbackUrl: string | undefined,
    errorCode: MWAErrorCode,
    message: string
  ): Promise<void> {
    await this.sendCallbackResponse(callbackUrl, {
      error: errorCode,
      error_message: message,
    });
  }

  /**
   * 批准授权请求
   */
  async approveAuthorize(requestId: string): Promise<AuthorizeResponse> {
    const pending = this.pendingRequest;
    if (!pending || pending.id !== requestId || pending.type !== 'authorize') {
      throw new Error('No matching pending authorize request');
    }

    // 获取 SVM 账户
    const svmAccounts = keyVault.getAccounts().filter(a => a.type === 'SVM');
    if (svmAccounts.length === 0) {
      throw new Error('No SVM accounts available');
    }

    const authorizedAccounts: AuthorizedAccount[] = svmAccounts.map(account => ({
      address: account.address,
      displayAddress: `${account.address.slice(0, 4)}...${account.address.slice(-4)}`,
      label: account.name,
      chains: ['solana:mainnet', 'solana:devnet', 'solana:testnet'],
      features: ['sign_transactions', 'sign_messages', 'sign_and_send_transactions'],
    }));

    // 创建会话
    const sessionId = `session-${Date.now()}`;
    const session: MWASession = {
      id: sessionId,
      appIdentity: pending.appIdentity,
      accounts: authorizedAccounts,
      chain: (pending.request as AuthorizeRequest).chain || 'solana:mainnet',
      createdAt: Date.now(),
      lastActiveAt: Date.now(),
    };

    this.sessions.set(sessionId, session);
    this.saveSessions();

    const response: AuthorizeResponse = {
      accounts: authorizedAccounts,
      authToken: sessionId,
      walletUriBase: WALLET_BASE_URI,
    };

    // 发送回调响应
    await this.sendCallbackResponse(pending.callbackUrl, {
      accounts: authorizedAccounts.map(a => a.address),
      auth_token: sessionId,
      wallet_uri_base: WALLET_BASE_URI,
    });

    this.pendingRequest = null;

    return response;
  }

  /**
   * 批准签名交易请求
   */
  async approveSignTransactions(
    requestId: string,
    privateKey: Uint8Array
  ): Promise<SignedPayloadsResponse> {
    const pending = this.pendingRequest;
    if (!pending || pending.id !== requestId || pending.type !== 'sign_transactions') {
      throw new Error('No matching pending sign_transactions request');
    }

    const request = pending.request as SignTransactionsRequest;
    const signedPayloads: string[] = [];

    for (const payload of request.payloads) {
      // 解码 Base64 交易
      const txBytes = Buffer.from(payload, 'base64');

      // 签名交易
      const signature = await SVMTransactionBuilder.signTransaction(txBytes, privateKey);

      // 返回签名后的交易（原交易 + 签名）
      signedPayloads.push(Buffer.from(signature).toString('base64'));
    }

    // 发送回调响应
    await this.sendCallbackResponse(pending.callbackUrl, {
      signed_payloads: signedPayloads.join(','),
    });

    this.pendingRequest = null;

    return { signedPayloads };
  }

  /**
   * 批准签名消息请求
   */
  async approveSignMessages(
    requestId: string,
    privateKey: Uint8Array
  ): Promise<SignedPayloadsResponse> {
    const pending = this.pendingRequest;
    if (!pending || pending.id !== requestId || pending.type !== 'sign_messages') {
      throw new Error('No matching pending sign_messages request');
    }

    const request = pending.request as SignMessagesRequest;
    const signedPayloads: string[] = [];

    for (const payload of request.payloads) {
      // 解码 Base64 消息
      const messageBytes = Buffer.from(payload, 'base64');

      // 签名消息
      const signature = await SVMTransactionBuilder.signMessage(messageBytes, privateKey);

      signedPayloads.push(Buffer.from(signature).toString('base64'));
    }

    // 发送回调响应
    await this.sendCallbackResponse(pending.callbackUrl, {
      signed_payloads: signedPayloads.join(','),
    });

    this.pendingRequest = null;

    return { signedPayloads };
  }

  /**
   * 批准签名并发送交易请求
   */
  async approveSignAndSend(
    requestId: string,
    privateKey: Uint8Array,
    chainId: string = 'solana:101'
  ): Promise<{ signatures: string[] }> {
    const pending = this.pendingRequest;
    if (!pending || pending.id !== requestId || pending.type !== 'sign_and_send_transactions') {
      throw new Error('No matching pending sign_and_send_transactions request');
    }

    const request = pending.request as SignAndSendTransactionsRequest;
    const signatures: string[] = [];
    const { SVMProvider } = await import('../rpc/SVMProvider');
    const provider = new SVMProvider(chainId);

    for (const payload of request.payloads) {
      // 解码 Base64 交易
      const txBytes = Buffer.from(payload, 'base64');

      // 签名交易
      const signedTx = await SVMTransactionBuilder.signTransaction(txBytes, privateKey);

      // 发送交易
      const signature = await provider.sendTransaction(
        Buffer.from(signedTx).toString('base64'),
        {
          skipPreflight: request.skipPreflight,
          preflightCommitment: request.commitment,
          maxRetries: request.maxRetries,
        }
      );

      signatures.push(signature);
    }

    // 发送回调响应
    await this.sendCallbackResponse(pending.callbackUrl, {
      signatures: signatures.join(','),
    });

    this.pendingRequest = null;

    return { signatures };
  }

  /**
   * 拒绝请求
   */
  async rejectRequest(
    requestId: string,
    errorCode: MWAErrorCode = MWAErrorCode.USER_DECLINED
  ): Promise<void> {
    const pending = this.pendingRequest;

    if (pending?.id === requestId) {
      // 发送错误回调
      await this.sendErrorCallback(
        pending.callbackUrl,
        errorCode,
        this.getErrorMessage(errorCode)
      );

      this.pendingRequest = null;
    }
  }

  /**
   * 获取错误消息
   */
  private getErrorMessage(errorCode: MWAErrorCode): string {
    switch (errorCode) {
      case MWAErrorCode.USER_DECLINED:
        return 'User declined the request';
      case MWAErrorCode.INVALID_INPUT:
        return 'Invalid input provided';
      case MWAErrorCode.AUTHORIZATION_NOT_GRANTED:
        return 'Authorization not granted';
      case MWAErrorCode.INTERNAL_ERROR:
        return 'Internal wallet error';
      case MWAErrorCode.METHOD_NOT_SUPPORTED:
        return 'Method not supported';
      case MWAErrorCode.CLUSTER_NOT_SUPPORTED:
        return 'Cluster not supported';
      case MWAErrorCode.TOO_MANY_PAYLOADS:
        return 'Too many payloads';
      default:
        return 'Unknown error';
    }
  }

  // ============================================
  // Session Management
  // ============================================

  /**
   * 获取所有会话
   */
  getSessions(): MWASession[] {
    return Array.from(this.sessions.values());
  }

  /**
   * 获取会话
   */
  getSession(sessionId: string): MWASession | undefined {
    return this.sessions.get(sessionId);
  }

  /**
   * 删除会话
   */
  removeSession(sessionId: string): void {
    this.sessions.delete(sessionId);
    this.saveSessions();
  }

  /**
   * 清除所有会话
   */
  clearAllSessions(): void {
    this.sessions.clear();
    this.saveSessions();
  }

  // ============================================
  // Getters
  // ============================================

  getPendingRequest(): MWAPendingRequest | null {
    return this.pendingRequest;
  }

  setCallbacks(callbacks: MWAEventCallbacks): void {
    this.callbacks = callbacks;
  }
}

// ============================================
// Export Singleton
// ============================================
export const mwaManager = MWAManager.getInstance();

