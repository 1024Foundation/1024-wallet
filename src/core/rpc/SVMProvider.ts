/**
 * SVM Provider
 *
 * Solana / 1024 Chain 的 JSON-RPC 接口
 */

import { chainManager } from '../chains';

// ============================================
// Types
// ============================================
interface JsonRpcRequest {
  jsonrpc: '2.0';
  id: number | string;
  method: string;
  params: unknown[];
}

interface JsonRpcResponse<T = unknown> {
  jsonrpc: '2.0';
  id: number | string;
  result?: T;
  error?: {
    code: number;
    message: string;
    data?: unknown;
  };
}

interface AccountInfo {
  lamports: number;
  owner: string;
  data: string | { program: string; parsed: unknown };
  executable: boolean;
  rentEpoch: number;
}

interface SignatureInfo {
  signature: string;
  slot: number;
  err: unknown | null;
  memo: string | null;
  blockTime: number | null;
}

// ============================================
// SVM Provider Class
// ============================================
export class SVMProvider {
  private rpcUrl: string;
  private requestId = 0;

  constructor(chainId: string) {
    const rpcUrl = chainManager.getRpcUrl(chainId);
    if (!rpcUrl) {
      throw new Error(`No RPC URL found for chain: ${chainId}`);
    }
    this.rpcUrl = rpcUrl;
  }

  /**
   * 发送 JSON-RPC 请求
   */
  private async request<T>(method: string, params: unknown[] = []): Promise<T> {
    const request: JsonRpcRequest = {
      jsonrpc: '2.0',
      id: ++this.requestId,
      method,
      params,
    };

    const response = await fetch(this.rpcUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(request),
    });

    if (!response.ok) {
      throw new Error(`HTTP error: ${response.status}`);
    }

    const json: JsonRpcResponse<T> = await response.json();

    if (json.error) {
      throw new Error(`RPC error: ${json.error.message}`);
    }

    return json.result as T;
  }

  // ============================================
  // Account Methods
  // ============================================

  /**
   * 获取账户余额 (lamports)
   */
  async getBalance(address: string): Promise<number> {
    const result = await this.request<{ value: number }>('getBalance', [
      address,
      { commitment: 'confirmed' },
    ]);
    return result.value;
  }

  /**
   * 获取账户余额 (SOL/1024)
   */
  async getBalanceFormatted(address: string): Promise<string> {
    const lamports = await this.getBalance(address);
    const sol = lamports / 1e9;
    return sol.toFixed(6);
  }

  /**
   * 获取账户信息
   */
  async getAccountInfo(address: string): Promise<AccountInfo | null> {
    const result = await this.request<{ value: AccountInfo | null }>('getAccountInfo', [
      address,
      { encoding: 'base64', commitment: 'confirmed' },
    ]);
    return result.value;
  }

  /**
   * 获取多个账户信息
   */
  async getMultipleAccounts(addresses: string[]): Promise<(AccountInfo | null)[]> {
    const result = await this.request<{ value: (AccountInfo | null)[] }>(
      'getMultipleAccounts',
      [addresses, { encoding: 'base64', commitment: 'confirmed' }]
    );
    return result.value;
  }

  // ============================================
  // Chain Methods
  // ============================================

  /**
   * 获取当前 slot
   */
  async getSlot(): Promise<number> {
    return await this.request<number>('getSlot', [{ commitment: 'confirmed' }]);
  }

  /**
   * 获取当前区块高度
   */
  async getBlockHeight(): Promise<number> {
    return await this.request<number>('getBlockHeight', [{ commitment: 'confirmed' }]);
  }

  /**
   * 获取最新区块哈希
   */
  async getLatestBlockhash(): Promise<{ blockhash: string; lastValidBlockHeight: number }> {
    const result = await this.request<{
      value: { blockhash: string; lastValidBlockHeight: number };
    }>('getLatestBlockhash', [{ commitment: 'confirmed' }]);
    return result.value;
  }

  /**
   * 获取 Cluster 版本
   */
  async getVersion(): Promise<{ 'solana-core': string; 'feature-set': number }> {
    return await this.request('getVersion', []);
  }

  /**
   * 获取健康状态
   */
  async getHealth(): Promise<string> {
    return await this.request<string>('getHealth', []);
  }

  // ============================================
  // Transaction Methods
  // ============================================

  /**
   * 发送交易
   */
  async sendTransaction(
    signedTx: string,
    options?: { skipPreflight?: boolean; maxRetries?: number }
  ): Promise<string> {
    return await this.request<string>('sendTransaction', [
      signedTx,
      {
        encoding: 'base64',
        skipPreflight: options?.skipPreflight ?? false,
        maxRetries: options?.maxRetries,
        preflightCommitment: 'confirmed',
      },
    ]);
  }

  /**
   * 获取交易详情
   */
  async getTransaction(signature: string): Promise<unknown> {
    return await this.request('getTransaction', [
      signature,
      { encoding: 'json', maxSupportedTransactionVersion: 0 },
    ]);
  }

  /**
   * 获取签名状态
   */
  async getSignatureStatuses(
    signatures: string[]
  ): Promise<({ slot: number; confirmations: number | null; err: unknown | null } | null)[]> {
    const result = await this.request<{
      value: ({ slot: number; confirmations: number | null; err: unknown | null } | null)[];
    }>('getSignatureStatuses', [signatures, { searchTransactionHistory: true }]);
    return result.value;
  }

  /**
   * 获取账户的签名历史
   */
  async getSignaturesForAddress(
    address: string,
    options?: { limit?: number; before?: string }
  ): Promise<SignatureInfo[]> {
    return await this.request<SignatureInfo[]>('getSignaturesForAddress', [
      address,
      {
        limit: options?.limit ?? 20,
        before: options?.before,
        commitment: 'confirmed',
      },
    ]);
  }

  // ============================================
  // Token Methods (SPL Token)
  // ============================================

  /**
   * 获取账户的所有 Token 账户
   */
  async getTokenAccountsByOwner(
    ownerAddress: string
  ): Promise<
    { pubkey: string; account: { lamports: number; data: { parsed: unknown } } }[]
  > {
    const result = await this.request<{
      value: { pubkey: string; account: { lamports: number; data: { parsed: unknown } } }[];
    }>('getTokenAccountsByOwner', [
      ownerAddress,
      { programId: 'TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA' },
      { encoding: 'jsonParsed' },
    ]);
    return result.value;
  }

  /**
   * 获取 Token 余额
   */
  async getTokenBalance(tokenAccountAddress: string): Promise<{
    amount: string;
    decimals: number;
    uiAmount: number;
    uiAmountString: string;
  }> {
    const result = await this.request<{
      value: {
        amount: string;
        decimals: number;
        uiAmount: number;
        uiAmountString: string;
      };
    }>('getTokenAccountBalance', [tokenAccountAddress]);
    return result.value;
  }

  // ============================================
  // Fees
  // ============================================

  /**
   * 获取费用估算
   */
  async getFeeForMessage(message: string): Promise<number | null> {
    const result = await this.request<{ value: number | null }>('getFeeForMessage', [
      message,
      { commitment: 'confirmed' },
    ]);
    return result.value;
  }

  /**
   * 获取最低租金豁免余额
   */
  async getMinimumBalanceForRentExemption(dataLength: number): Promise<number> {
    return await this.request<number>('getMinimumBalanceForRentExemption', [dataLength]);
  }
}

