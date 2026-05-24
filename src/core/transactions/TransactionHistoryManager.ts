/**
 * Transaction History Manager
 *
 * 管理交易历史记录
 */

import { AppStorage } from '../storage';

import type { TransactionRecord, TransactionStatus } from './types';

const HISTORY_STORAGE_KEY = 'transaction_history';

class TransactionHistoryManager {
  private history: TransactionRecord[] = [];
  private loaded = false;

  /**
   * 加载历史记录
   */
  async load(): Promise<void> {
    if (this.loaded) return;

    const data = AppStorage.getObject<TransactionRecord[]>(HISTORY_STORAGE_KEY);
    this.history = data || [];
    this.loaded = true;
  }

  /**
   * 保存历史记录
   */
  private save(): void {
    AppStorage.setObject(HISTORY_STORAGE_KEY, this.history);
  }

  /**
   * 添加交易记录
   */
  async addTransaction(record: TransactionRecord): Promise<void> {
    await this.load();

    // 检查是否已存在
    const existing = this.history.findIndex(
      tx => tx.hash === record.hash && tx.chainId === record.chainId
    );

    if (existing >= 0) {
      // 更新现有记录
      this.history[existing] = record;
    } else {
      // 添加新记录到头部
      this.history.unshift(record);
    }

    this.save();
  }

  /**
   * 更新交易状态
   */
  async updateStatus(
    chainId: string,
    hash: string,
    status: TransactionStatus,
    blockNumber?: number,
    confirmations?: number
  ): Promise<void> {
    await this.load();

    const tx = this.history.find(t => t.hash === hash && t.chainId === chainId);
    if (tx) {
      tx.status = status;
      if (blockNumber) tx.blockNumber = blockNumber;
      if (confirmations) tx.confirmations = confirmations;
      this.save();
    }
  }

  /**
   * 获取所有交易
   */
  async getAll(): Promise<TransactionRecord[]> {
    await this.load();
    return [...this.history];
  }

  /**
   * 获取指定链的交易
   */
  async getByChain(chainId: string): Promise<TransactionRecord[]> {
    await this.load();
    return this.history.filter(tx => tx.chainId === chainId);
  }

  /**
   * 获取指定地址的交易
   */
  async getByAddress(address: string): Promise<TransactionRecord[]> {
    await this.load();
    const lowerAddress = address.toLowerCase();
    return this.history.filter(
      tx => tx.from.toLowerCase() === lowerAddress || tx.to.toLowerCase() === lowerAddress
    );
  }

  /**
   * 获取待处理的交易
   */
  async getPending(): Promise<TransactionRecord[]> {
    await this.load();
    return this.history.filter(tx => tx.status === 'pending');
  }

  /**
   * 获取交易详情
   */
  async getByHash(chainId: string, hash: string): Promise<TransactionRecord | undefined> {
    await this.load();
    return this.history.find(tx => tx.hash === hash && tx.chainId === chainId);
  }

  /**
   * 清除历史记录
   */
  async clear(): Promise<void> {
    this.history = [];
    AppStorage.delete(HISTORY_STORAGE_KEY);
  }

  /**
   * 创建发送交易记录
   */
  createSendRecord(params: {
    chainId: string;
    hash: string;
    from: string;
    to: string;
    value: string;
    symbol: string;
    fee: string;
  }): TransactionRecord {
    return {
      id: `${params.chainId}-${params.hash}`,
      chainId: params.chainId,
      hash: params.hash,
      type: 'send',
      status: 'pending',
      from: params.from,
      to: params.to,
      value: params.value,
      symbol: params.symbol,
      fee: params.fee,
      timestamp: Date.now(),
    };
  }
}

export const transactionHistory = new TransactionHistoryManager();

