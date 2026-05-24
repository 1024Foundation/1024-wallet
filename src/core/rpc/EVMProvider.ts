/**
 * EVM Provider
 *
 * EVM 链的 JSON-RPC 接口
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

// ============================================
// EVM Provider Class
// ============================================
export class EVMProvider {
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
   * 获取账户余额 (wei)
   */
  async getBalance(address: string): Promise<string> {
    const result = await this.request<string>('eth_getBalance', [address, 'latest']);
    return result;
  }

  /**
   * 获取账户余额 (ETH)
   */
  async getBalanceFormatted(address: string): Promise<string> {
    const weiBalance = await this.getBalance(address);
    const wei = BigInt(weiBalance);
    const eth = Number(wei) / 1e18;
    return eth.toFixed(6);
  }

  /**
   * 获取交易数量 (nonce)
   */
  async getTransactionCount(address: string): Promise<number> {
    const result = await this.request<string>('eth_getTransactionCount', [
      address,
      'latest',
    ]);
    return parseInt(result, 16);
  }

  // ============================================
  // Chain Methods
  // ============================================

  /**
   * 获取链 ID
   */
  async getChainId(): Promise<number> {
    const result = await this.request<string>('eth_chainId', []);
    return parseInt(result, 16);
  }

  /**
   * 获取当前区块号
   */
  async getBlockNumber(): Promise<number> {
    const result = await this.request<string>('eth_blockNumber', []);
    return parseInt(result, 16);
  }

  /**
   * 获取 Gas 价格
   */
  async getGasPrice(): Promise<string> {
    return await this.request<string>('eth_gasPrice', []);
  }

  /**
   * 估算 Gas
   */
  async estimateGas(tx: {
    from: string;
    to: string;
    value?: string;
    data?: string;
  }): Promise<string> {
    return await this.request<string>('eth_estimateGas', [tx]);
  }

  // ============================================
  // Transaction Methods
  // ============================================

  /**
   * 发送已签名交易
   */
  async sendRawTransaction(signedTx: string): Promise<string> {
    return await this.request<string>('eth_sendRawTransaction', [signedTx]);
  }

  /**
   * 获取交易回执
   */
  async getTransactionReceipt(txHash: string): Promise<unknown> {
    return await this.request('eth_getTransactionReceipt', [txHash]);
  }

  /**
   * 获取交易详情
   */
  async getTransaction(txHash: string): Promise<unknown> {
    return await this.request('eth_getTransactionByHash', [txHash]);
  }

  // ============================================
  // ERC-20 Token Methods
  // ============================================

  /**
   * 获取 ERC-20 代币余额
   */
  async getTokenBalance(tokenAddress: string, walletAddress: string): Promise<string> {
    // balanceOf(address) 函数签名
    const data = `0x70a08231000000000000000000000000${walletAddress.slice(2)}`;

    const result = await this.request<string>('eth_call', [
      {
        to: tokenAddress,
        data,
      },
      'latest',
    ]);

    return result;
  }

  /**
   * 获取 ERC-20 代币信息
   */
  async getTokenInfo(tokenAddress: string): Promise<{
    name: string;
    symbol: string;
    decimals: number;
  }> {
    // name()
    const nameData = '0x06fdde03';
    // symbol()
    const symbolData = '0x95d89b41';
    // decimals()
    const decimalsData = '0x313ce567';

    const [nameResult, symbolResult, decimalsResult] = await Promise.all([
      this.request<string>('eth_call', [{ to: tokenAddress, data: nameData }, 'latest']),
      this.request<string>('eth_call', [{ to: tokenAddress, data: symbolData }, 'latest']),
      this.request<string>('eth_call', [{ to: tokenAddress, data: decimalsData }, 'latest']),
    ]);

    return {
      name: this.decodeString(nameResult),
      symbol: this.decodeString(symbolResult),
      decimals: parseInt(decimalsResult, 16),
    };
  }

  /**
   * 解码 ABI 编码的字符串
   */
  private decodeString(hex: string): string {
    try {
      // 移除 0x
      const data = hex.slice(2);
      // 偏移量 (前 32 字节)
      const offset = parseInt(data.slice(0, 64), 16) * 2;
      // 长度 (偏移后 32 字节)
      const length = parseInt(data.slice(offset, offset + 64), 16);
      // 字符串内容
      const strHex = data.slice(offset + 64, offset + 64 + length * 2);
      // 转换为 UTF-8
      let str = '';
      for (let i = 0; i < strHex.length; i += 2) {
        str += String.fromCharCode(parseInt(strHex.slice(i, i + 2), 16));
      }
      return str;
    } catch {
      return '';
    }
  }
}

