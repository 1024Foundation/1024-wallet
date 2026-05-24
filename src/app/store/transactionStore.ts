/**
 * Transaction Store
 *
 * 交易状态管理
 */

import { create } from 'zustand';

import {
  EVMTransactionBuilder,
  SVMTransactionBuilder,
  transactionHistory,
  GasEstimate,
} from '../../core';

import { useAccountStore } from './accountStore';
import { useNetworkStore } from './networkStore';

// ============================================
// Types
// ============================================
export type SendStep = 'input' | 'review' | 'sending' | 'success' | 'error';

interface SendState {
  step: SendStep;
  recipientAddress: string;
  amount: string;
  gasEstimate: GasEstimate | null;
  txHash: string | null;
  error: string | null;
  isEstimating: boolean;
  isSending: boolean;
}

interface TransactionState extends SendState {
  // Actions
  setRecipient: (address: string) => void;
  setAmount: (amount: string) => void;
  estimateGas: () => Promise<void>;
  confirmAndSend: () => Promise<void>;
  reset: () => void;
  goToReview: () => void;
  goBack: () => void;
}

const initialState: SendState = {
  step: 'input',
  recipientAddress: '',
  amount: '',
  gasEstimate: null,
  txHash: null,
  error: null,
  isEstimating: false,
  isSending: false,
};

// ============================================
// Store
// ============================================
export const useTransactionStore = create<TransactionState>((set, get) => ({
  ...initialState,

  setRecipient: (address: string) => {
    set({ recipientAddress: address, error: null });
  },

  setAmount: (amount: string) => {
    set({ amount, error: null });
  },

  estimateGas: async () => {
    const { recipientAddress, amount } = get();
    const activeChain = useNetworkStore.getState().activeChain;
    const { activeEVMAccount, activeSVMAccount } = useAccountStore.getState();
    const activeAccount = activeChain?.family === 'EVM' ? activeEVMAccount : activeSVMAccount;

    if (!activeChain || !activeAccount) {
      set({ error: '请先选择网络和账户' });
      return;
    }

    if (!recipientAddress || !amount) {
      set({ error: '请填写收款地址和金额' });
      return;
    }

    // 验证地址格式
    if (activeChain.family === 'EVM') {
      if (!/^0x[a-fA-F0-9]{40}$/.test(recipientAddress)) {
        set({ error: '无效的 EVM 地址' });
        return;
      }
    } else if (activeChain.family === 'SVM') {
      // Solana 地址是 base58 编码，长度 32-44 字符
      if (!/^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(recipientAddress)) {
        set({ error: '无效的 Solana/1024 地址' });
        return;
      }
    }

    // 验证金额
    const numAmount = parseFloat(amount);
    if (isNaN(numAmount) || numAmount <= 0) {
      set({ error: '请输入有效金额' });
      return;
    }

    set({ isEstimating: true, error: null });

    try {
      if (activeChain.family === 'EVM') {
        const builder = new EVMTransactionBuilder(activeChain.id);
        const estimate = await builder.estimateGas(
          { to: recipientAddress, value: amount },
          activeAccount.address
        );
        set({ gasEstimate: estimate, isEstimating: false });
      } else {
        // SVM Gas 估算
        const builder = new SVMTransactionBuilder(activeChain.id);
        const estimate = await builder.estimateTransferFee();
        set({ gasEstimate: estimate, isEstimating: false });
      }
    } catch (error) {
      console.error('Gas estimation failed:', error);
      set({
        error: error instanceof Error ? error.message : '估算 Gas 失败',
        isEstimating: false,
      });
    }
  },

  goToReview: async () => {
    const { recipientAddress, amount, gasEstimate } = get();

    if (!recipientAddress || !amount) {
      set({ error: '请填写收款地址和金额' });
      return;
    }

    // 如果还没有估算 Gas，先估算
    if (!gasEstimate) {
      await get().estimateGas();
      const { error } = get();
      if (error) return;
    }

    set({ step: 'review' });
  },

  goBack: () => {
    const { step } = get();
    if (step === 'review') {
      set({ step: 'input' });
    }
  },

  confirmAndSend: async () => {
    const { recipientAddress, amount, gasEstimate } = get();
    const activeChain = useNetworkStore.getState().activeChain;
    const { activeEVMAccount, activeSVMAccount } = useAccountStore.getState();
    const activeAccount = activeChain?.family === 'EVM' ? activeEVMAccount : activeSVMAccount;

    if (!activeChain || !activeAccount || !gasEstimate) {
      set({ error: '参数不完整' });
      return;
    }

    set({ step: 'sending', isSending: true, error: null });

    try {
      if (activeChain.family === 'EVM') {
        const builder = new EVMTransactionBuilder(activeChain.id);
        const txHash = await builder.send(
          { to: recipientAddress, value: amount },
          activeAccount.id,
          {
            gasLimit: gasEstimate.gasLimit,
            gasPrice: gasEstimate.gasPrice,
          }
        );

        // 记录交易历史
        const record = transactionHistory.createSendRecord({
          chainId: activeChain.id,
          hash: txHash,
          from: activeAccount.address,
          to: recipientAddress,
          value: amount,
          symbol: activeChain.nativeCurrency.symbol,
          fee: gasEstimate.estimatedFee,
        });
        await transactionHistory.addTransaction(record);

        set({
          step: 'success',
          txHash,
          isSending: false,
        });
      } else {
        // SVM 转账
        const builder = new SVMTransactionBuilder(activeChain.id);
        const result = await builder.transfer(
          { to: recipientAddress, amount },
          activeAccount.id
        );

        // 记录交易历史
        const record = transactionHistory.createSendRecord({
          chainId: activeChain.id,
          hash: result.signature,
          from: activeAccount.address,
          to: recipientAddress,
          value: amount,
          symbol: activeChain.nativeCurrency.symbol,
          fee: gasEstimate.estimatedFee,
        });
        await transactionHistory.addTransaction(record);

        set({
          step: 'success',
          txHash: result.signature,
          isSending: false,
        });
      }
    } catch (error) {
      console.error('Send transaction failed:', error);
      set({
        step: 'error',
        error: error instanceof Error ? error.message : '发送交易失败',
        isSending: false,
      });
    }
  },

  reset: () => {
    set(initialState);
  },
}));

