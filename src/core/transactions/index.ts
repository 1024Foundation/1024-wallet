/**
 * Transactions Module
 *
 * 交易构建、签名和历史管理
 */

export * from './types';
export { EVMTransactionBuilder } from './EVMTransactionBuilder';
export { SVMTransactionBuilder } from './SVMTransactionBuilder';
export type { SVMTransferRequest, SVMTransactionResult } from './SVMTransactionBuilder';
export { transactionHistory } from './TransactionHistoryManager';

