/**
 * SVM Transaction Builder
 *
 * Solana / 1024Chain 交易构建与签名
 * 使用 ed25519 签名算法
 */

import bs58 from 'bs58';
import nacl from 'tweetnacl';

import { keyVault } from '../crypto/KeyVault';
import { SVMProvider } from '../rpc';

import type { GasEstimate } from './types';

// ============================================
// Constants
// ============================================
const SYSTEM_PROGRAM_ID = '11111111111111111111111111111111';
const LAMPORTS_PER_SOL = 1_000_000_000;

// ============================================
// Types
// ============================================
export interface SVMTransferRequest {
  /** 接收方地址 (base58) */
  to: string;
  /** 转账金额 (SOL/1024) */
  amount: string;
  /** 备注 (可选) */
  memo?: string;
}

export interface SVMTransactionResult {
  /** 交易签名 (base58) */
  signature: string;
  /** 区块哈希 */
  blockhash: string;
}

// ============================================
// SVM Transaction Builder
// ============================================
export class SVMTransactionBuilder {
  private provider: SVMProvider;

  constructor(chainId: string) {
    this.provider = new SVMProvider(chainId);
  }

  /**
   * 估算转账费用
   * Solana 的基础费用相对固定 (5000 lamports = 0.000005 SOL)
   */
  async estimateTransferFee(): Promise<GasEstimate> {
    // Solana 基础转账费用约 5000 lamports
    const baseFee = 5000;
    const feeInSol = baseFee / LAMPORTS_PER_SOL;

    return {
      gasLimit: baseFee.toString(),
      gasPrice: '1',
      estimatedFee: feeInSol.toFixed(9),
      estimatedFeeUsd: '$0.00', // TODO: 价格 API
    };
  }

  /**
   * 发送原生代币转账
   */
  async transfer(
    request: SVMTransferRequest,
    accountId: string
  ): Promise<SVMTransactionResult> {
    // 获取账户信息
    const account = keyVault.getAccounts().find(a => a.id === accountId);
    if (!account || account.type !== 'SVM') {
      throw new Error('Invalid SVM account');
    }

    // 获取私钥
    const privateKeyHex = keyVault.getSolanaPrivateKey(accountId);
    const privateKeyBytes = this.hexToBytes(privateKeyHex);

    // 使用 nacl 的 keypair 格式 (64 bytes: 32 private + 32 public)
    const keypair = nacl.sign.keyPair.fromSeed(privateKeyBytes.slice(0, 32));

    // 解析地址
    const fromPubkey = bs58.decode(account.address);
    const toPubkey = bs58.decode(request.to);

    // 转换金额为 lamports
    const lamports = this.parseAmount(request.amount);

    // 获取最新区块哈希
    const { blockhash } = await this.provider.getLatestBlockhash();

    // 构建交易
    const transaction = this.buildTransferTransaction(
      fromPubkey,
      toPubkey,
      lamports,
      blockhash
    );

    // 签名交易
    const signature = nacl.sign.detached(transaction.message, keypair.secretKey);

    // 组装完整交易
    const signedTx = this.serializeTransaction(transaction, [signature], [fromPubkey]);

    // 发送交易
    const txSignature = await this.provider.sendTransaction(
      Buffer.from(signedTx).toString('base64'),
      { skipPreflight: false }
    );

    return {
      signature: txSignature,
      blockhash,
    };
  }

  /**
   * 构建转账交易消息
   */
  private buildTransferTransaction(
    fromPubkey: Uint8Array,
    toPubkey: Uint8Array,
    lamports: bigint,
    blockhash: string
  ): { message: Uint8Array; numSignatures: number } {
    // 系统程序 ID
    const systemProgramId = bs58.decode(SYSTEM_PROGRAM_ID);

    // 指令数据: transfer 指令 (index 2) + lamports (8 bytes little-endian)
    const instructionData = new Uint8Array(12);
    instructionData.set([2, 0, 0, 0]); // Transfer instruction index
    const lamportBytes = this.toLittleEndian(lamports, 8);
    instructionData.set(lamportBytes, 4);

    // 构建消息
    const message = this.buildMessage({
      recentBlockhash: blockhash,
      accounts: [fromPubkey, toPubkey, systemProgramId],
      instructions: [
        {
          programIdIndex: 2, // systemProgramId 在 accounts 中的索引
          accountIndices: [0, 1], // from, to
          data: instructionData,
        },
      ],
      numRequiredSignatures: 1,
      numReadonlySignedAccounts: 0,
      numReadonlyUnsignedAccounts: 1, // systemProgramId
    });

    return { message, numSignatures: 1 };
  }

  /**
   * 构建交易消息
   */
  private buildMessage(params: {
    recentBlockhash: string;
    accounts: Uint8Array[];
    instructions: {
      programIdIndex: number;
      accountIndices: number[];
      data: Uint8Array;
    }[];
    numRequiredSignatures: number;
    numReadonlySignedAccounts: number;
    numReadonlyUnsignedAccounts: number;
  }): Uint8Array {
    const parts: Uint8Array[] = [];

    // Header (3 bytes)
    parts.push(
      new Uint8Array([
        params.numRequiredSignatures,
        params.numReadonlySignedAccounts,
        params.numReadonlyUnsignedAccounts,
      ])
    );

    // Account addresses
    parts.push(this.encodeCompactArrayLength(params.accounts.length));
    for (const account of params.accounts) {
      parts.push(account);
    }

    // Recent blockhash (32 bytes)
    parts.push(bs58.decode(params.recentBlockhash));

    // Instructions
    parts.push(this.encodeCompactArrayLength(params.instructions.length));
    for (const ix of params.instructions) {
      // Program ID index
      parts.push(new Uint8Array([ix.programIdIndex]));
      // Account indices
      parts.push(this.encodeCompactArrayLength(ix.accountIndices.length));
      parts.push(new Uint8Array(ix.accountIndices));
      // Data
      parts.push(this.encodeCompactArrayLength(ix.data.length));
      parts.push(ix.data);
    }

    return this.concatBytes(...parts);
  }

  /**
   * 序列化签名后的交易
   */
  private serializeTransaction(
    tx: { message: Uint8Array; numSignatures: number },
    signatures: Uint8Array[],
    _signers: Uint8Array[]
  ): Uint8Array {
    const parts: Uint8Array[] = [];

    // Signatures
    parts.push(this.encodeCompactArrayLength(signatures.length));
    for (const sig of signatures) {
      parts.push(sig);
    }

    // Message
    parts.push(tx.message);

    return this.concatBytes(...parts);
  }

  // ============================================
  // Utilities
  // ============================================

  private parseAmount(amount: string): bigint {
    const [intPart, decPart = ''] = amount.split('.');
    const paddedDec = decPart.padEnd(9, '0').slice(0, 9);
    return BigInt(intPart + paddedDec);
  }

  private hexToBytes(hex: string): Uint8Array {
    const cleanHex = hex.startsWith('0x') ? hex.slice(2) : hex;
    const bytes = new Uint8Array(cleanHex.length / 2);
    for (let i = 0; i < bytes.length; i++) {
      bytes[i] = parseInt(cleanHex.slice(i * 2, i * 2 + 2), 16);
    }
    return bytes;
  }

  private toLittleEndian(value: bigint, bytes: number): Uint8Array {
    const result = new Uint8Array(bytes);
    let remaining = value;
    for (let i = 0; i < bytes; i++) {
      result[i] = Number(remaining & 0xffn);
      remaining >>= 8n;
    }
    return result;
  }

  private encodeCompactArrayLength(length: number): Uint8Array {
    if (length < 128) {
      return new Uint8Array([length]);
    } else if (length < 16384) {
      return new Uint8Array([(length & 0x7f) | 0x80, length >> 7]);
    } else {
      return new Uint8Array([
        (length & 0x7f) | 0x80,
        ((length >> 7) & 0x7f) | 0x80,
        length >> 14,
      ]);
    }
  }

  private concatBytes(...arrays: Uint8Array[]): Uint8Array {
    const totalLength = arrays.reduce((sum, arr) => sum + arr.length, 0);
    const result = new Uint8Array(totalLength);
    let offset = 0;
    for (const arr of arrays) {
      result.set(arr, offset);
      offset += arr.length;
    }
    return result;
  }

  // ============================================
  // Static Methods for MWA
  // ============================================

  /**
   * 签名交易（静态方法，用于 MWA）
   * @param txBytes - 交易字节
   * @param privateKey - 私钥（32 字节）
   * @returns 签名后的交易
   */
  static async signTransaction(
    txBytes: Uint8Array,
    privateKey: Uint8Array
  ): Promise<Uint8Array> {
    // 使用 nacl 签名
    const keypair = nacl.sign.keyPair.fromSeed(privateKey.slice(0, 32));
    const signature = nacl.sign.detached(txBytes, keypair.secretKey);

    // 返回签名
    return signature;
  }

  /**
   * 签名消息（静态方法，用于 MWA）
   * @param messageBytes - 消息字节
   * @param privateKey - 私钥（32 字节）
   * @returns 签名
   */
  static async signMessage(
    messageBytes: Uint8Array,
    privateKey: Uint8Array
  ): Promise<Uint8Array> {
    // 使用 nacl 签名
    const keypair = nacl.sign.keyPair.fromSeed(privateKey.slice(0, 32));
    const signature = nacl.sign.detached(messageBytes, keypair.secretKey);

    return signature;
  }
}

