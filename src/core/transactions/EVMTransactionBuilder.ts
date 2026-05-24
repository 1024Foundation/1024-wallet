/**
 * EVM Transaction Builder
 *
 * 构建和签名 EVM 交易。
 *
 * 支持两种签名格式：
 *   - Legacy (type 0) — 老链 / 不报 baseFee 的 RPC
 *   - EIP-1559 (type 2) — `maxFeePerGas` + `maxPriorityFeePerGas`
 *
 * 默认走 EIP-1559；若链不支持（`eth_getBlockByNumber latest` 没有
 * `baseFeePerGas`），自动回落到 legacy。
 */

import { chainManager } from '../chains';
import type { EVMChainConfig } from '../chains/types';
import { keyVault } from '../crypto/KeyVault';
import { EVMProvider } from '../rpc';

import type {
  EVMTransaction,
  EVMTransactionRequest,
  SignedEVMTransaction,
  GasEstimate,
} from './types';

// eslint-disable-next-line @typescript-eslint/no-require-imports
const { secp256k1 } = require('@noble/curves/secp256k1');
// eslint-disable-next-line @typescript-eslint/no-require-imports
const { keccak_256 } = require('@noble/hashes/sha3.js');
// eslint-disable-next-line @typescript-eslint/no-require-imports
const { bytesToHex, hexToBytes } = require('@noble/hashes/utils.js');

// ============================================
// RLP Encoding
// ============================================
function encodeRLP(input: unknown): Uint8Array {
  if (typeof input === 'string') {
    if (input.startsWith('0x')) {
      const hex = input.slice(2);
      if (hex.length === 0) {
        return new Uint8Array([0x80]);
      }
      const bytes = hexToBytes(hex.length % 2 === 0 ? hex : '0' + hex);
      if (bytes.length === 1 && bytes[0] < 0x80) {
        return bytes;
      }
      return concatBytes(encodeLength(bytes.length, 0x80), bytes);
    }
    const bytes = new TextEncoder().encode(input);
    if (bytes.length === 1 && bytes[0] < 0x80) {
      return bytes;
    }
    return concatBytes(encodeLength(bytes.length, 0x80), bytes);
  }

  if (input instanceof Uint8Array) {
    if (input.length === 1 && input[0] < 0x80) {
      return input;
    }
    return concatBytes(encodeLength(input.length, 0x80), input);
  }

  if (typeof input === 'number' || typeof input === 'bigint') {
    if (input === 0 || input === 0n) {
      return new Uint8Array([0x80]);
    }
    const hex = input.toString(16);
    return encodeRLP('0x' + (hex.length % 2 === 0 ? hex : '0' + hex));
  }

  if (Array.isArray(input)) {
    const encoded = input.map(item => encodeRLP(item));
    const concatenated = concatBytes(...encoded);
    return concatBytes(encodeLength(concatenated.length, 0xc0), concatenated);
  }

  throw new Error('Unsupported RLP input type');
}

function encodeLength(length: number, offset: number): Uint8Array {
  if (length < 56) {
    return new Uint8Array([offset + length]);
  }
  const hexLength = length.toString(16);
  const lengthBytes = hexToBytes(hexLength.length % 2 === 0 ? hexLength : '0' + hexLength);
  return concatBytes(new Uint8Array([offset + 55 + lengthBytes.length]), lengthBytes);
}

function concatBytes(...arrays: Uint8Array[]): Uint8Array {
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
// EVM Transaction Builder
// ============================================
export class EVMTransactionBuilder {
  private chainId: string;
  private provider: EVMProvider;

  constructor(chainId: string) {
    this.chainId = chainId;
    this.provider = new EVMProvider(chainId);
  }

  /**
   * 估算 Gas
   */
  async estimateGas(request: EVMTransactionRequest, from: string): Promise<GasEstimate> {
    const [gasLimit, gasPrice] = await Promise.all([
      this.provider.estimateGas({
        from,
        to: request.to,
        value: this.toHex(this.parseEther(request.value)),
        data: request.data,
      }),
      this.provider.getGasPrice(),
    ]);

    const gasLimitBN = BigInt(gasLimit);
    const gasPriceBN = BigInt(gasPrice);

    // 增加 10% 的 buffer
    const adjustedGasLimit = (gasLimitBN * 110n) / 100n;
    const estimatedFee = adjustedGasLimit * gasPriceBN;

    return {
      gasLimit: '0x' + adjustedGasLimit.toString(16),
      gasPrice,
      estimatedFee: this.formatEther(estimatedFee),
      estimatedFeeUsd: '$0.00', // TODO: 价格 API
    };
  }

  /**
   * 构建交易
   */
  async buildTransaction(
    request: EVMTransactionRequest,
    from: string,
    gasSettings?: { gasLimit?: string; gasPrice?: string }
  ): Promise<EVMTransaction> {
    const chain = chainManager.getChain(this.chainId);
    if (!chain || chain.family !== 'EVM') {
      throw new Error('Invalid EVM chain');
    }

    const evmChainId = (chain as EVMChainConfig).chainId;

    // 获取 nonce
    const nonce = await this.provider.getTransactionCount(from);

    // 获取 gas 参数
    let gasLimit = gasSettings?.gasLimit;
    let gasPrice = gasSettings?.gasPrice;

    if (!gasLimit || !gasPrice) {
      const estimate = await this.estimateGas(request, from);
      gasLimit = gasLimit || estimate.gasLimit;
      gasPrice = gasPrice || estimate.gasPrice;
    }

    return {
      from,
      to: request.to,
      value: this.toHex(this.parseEther(request.value)),
      data: request.data || '0x',
      nonce,
      gasLimit,
      gasPrice,
      chainId: evmChainId,
    };
  }

  /**
   * 签名交易
   */
  async signTransaction(
    tx: EVMTransaction,
    accountId: string
  ): Promise<SignedEVMTransaction> {
    // 获取私钥
    const privateKeyHex = keyVault.getEVMPrivateKey(accountId);
    const privateKey = hexToBytes(privateKeyHex);

    // 构建待签名数据 (Legacy Transaction)
    const txForSigning = [
      tx.nonce,
      BigInt(tx.gasPrice || '0'),
      BigInt(tx.gasLimit),
      tx.to,
      BigInt(tx.value),
      tx.data || '0x',
      tx.chainId,
      0,
      0,
    ];

    const rlpEncoded = encodeRLP(txForSigning);
    const hash = keccak_256(rlpEncoded);

    // 签名
    const signature = secp256k1.sign(hash, privateKey);
    const r = signature.r;
    const s = signature.s;
    const v = BigInt(tx.chainId * 2 + 35 + signature.recovery);

    // 构建签名后的交易
    const signedTxData = [
      tx.nonce,
      BigInt(tx.gasPrice || '0'),
      BigInt(tx.gasLimit),
      tx.to,
      BigInt(tx.value),
      tx.data || '0x',
      v,
      r,
      s,
    ];

    const rawTransaction = '0x' + bytesToHex(encodeRLP(signedTxData));
    const txHash = '0x' + bytesToHex(keccak_256(encodeRLP(signedTxData)));

    return {
      rawTransaction,
      hash: txHash,
    };
  }

  /**
   * 发送交易
   */
  async sendTransaction(signedTx: string): Promise<string> {
    return await this.provider.sendRawTransaction(signedTx);
  }

  /**
   * 构建、签名并发送交易
   */
  async send(
    request: EVMTransactionRequest,
    accountId: string,
    gasSettings?: { gasLimit?: string; gasPrice?: string }
  ): Promise<string> {
    const account = keyVault.getAccounts().find(a => a.id === accountId);
    if (!account) {
      throw new Error('Account not found');
    }

    const tx = await this.buildTransaction(request, account.address, gasSettings);
    const signedTx = await this.signTransaction(tx, accountId);
    return await this.sendTransaction(signedTx.rawTransaction);
  }

  // ============================================
  // EIP-1559 (type-2) signing
  // ============================================

  /**
   * Build, sign, and broadcast an EIP-1559 transaction.
   *
   * `fees` 中所有字段都是可选的；缺失项从 RPC 拉取并使用合理默认：
   *   - `maxPriorityFeePerGas` ← `eth_maxPriorityFeePerGas` (fallback 1 gwei)
   *   - `baseFeePerGas`        ← `eth_getBlockByNumber latest`
   *   - `maxFeePerGas`         ← baseFee * 2 + maxPriorityFeePerGas
   *   - `gasLimit`             ← `eth_estimateGas` × 1.1
   *   - `nonce`                ← `eth_getTransactionCount`
   *
   * 链没有 baseFee（rpc 返回的 block.baseFeePerGas == null）→ 抛出，
   * 由调用方回落到 `send()` 走 legacy 路径。
   */
  async sendEip1559(
    rawTx: { from?: string; to?: string; value?: string; data?: string; gas?: string; gasLimit?: string; maxFeePerGas?: string; maxPriorityFeePerGas?: string; nonce?: string },
    accountId: string
  ): Promise<string> {
    const chain = chainManager.getChain(this.chainId);
    if (!chain || chain.family !== 'EVM') {
      throw new Error('Invalid EVM chain');
    }
    const evmChainId = (chain as EVMChainConfig).chainId;

    const account = keyVault.getAccounts().find(a => a.id === accountId);
    if (!account) throw new Error('Account not found');
    const from = (rawTx.from ?? account.address).toLowerCase();

    const to = rawTx.to ?? '';
    const value = rawTx.value ? BigInt(rawTx.value) : 0n;
    const data = rawTx.data ?? '0x';

    // Fetch missing fee data
    const baseFee = await this.fetchBaseFee();
    if (baseFee === null) {
      throw new Error('Chain does not report baseFeePerGas; use legacy send() instead');
    }
    const priorityFee = rawTx.maxPriorityFeePerGas
      ? BigInt(rawTx.maxPriorityFeePerGas)
      : await this.fetchPriorityFee();
    const maxFeePerGas = rawTx.maxFeePerGas
      ? BigInt(rawTx.maxFeePerGas)
      : baseFee * 2n + priorityFee;

    const nonce = rawTx.nonce !== undefined ? Number(BigInt(rawTx.nonce)) : await this.provider.getTransactionCount(from);
    let gasLimit = rawTx.gas ?? rawTx.gasLimit;
    if (!gasLimit) {
      const est = await this.provider.estimateGas({ from, to, value: this.toHex(value), data });
      gasLimit = '0x' + ((BigInt(est) * 110n) / 100n).toString(16);
    }

    // RLP payload (no signature yet)
    const txPayload = [
      evmChainId,
      nonce,
      priorityFee,
      maxFeePerGas,
      BigInt(gasLimit),
      to,
      value,
      data,
      [], // accessList
    ];
    const rlpEncoded = encodeRLP(txPayload);
    // Tx type prefix 0x02 + rlp(payload)
    const preHash = concatBytes(new Uint8Array([0x02]), rlpEncoded);
    const hash = keccak_256(preHash);

    // Sign
    const privateKeyHex = keyVault.getEVMPrivateKey(accountId);
    const privateKey = hexToBytes(privateKeyHex);
    const signature = secp256k1.sign(hash, privateKey);

    const signed = [
      evmChainId,
      nonce,
      priorityFee,
      maxFeePerGas,
      BigInt(gasLimit),
      to,
      value,
      data,
      [],
      BigInt(signature.recovery), // yParity (0 or 1, not 27/28 for type-2)
      signature.r,
      signature.s,
    ];
    const signedRlp = encodeRLP(signed);
    const rawTransaction = '0x' + bytesToHex(concatBytes(new Uint8Array([0x02]), signedRlp));
    return await this.provider.sendRawTransaction(rawTransaction);
  }

  // ============================================
  // dApp helper — auto-pick EIP-1559 vs Legacy
  // ============================================

  /**
   * Wired from the dApp browser approval flow. Accepts the raw EIP-1193
   * `eth_sendTransaction` params and picks the right signing path:
   *   - If chain reports `baseFeePerGas` → EIP-1559.
   *   - Else → legacy `send()`.
   */
  async sendFromDapp(
    rawTx: Record<string, string | undefined>,
    accountId: string
  ): Promise<string> {
    const baseFee = await this.fetchBaseFee().catch(() => null);
    if (baseFee !== null) {
      try {
        return await this.sendEip1559(rawTx, accountId);
      } catch (e) {
        // Fall through to legacy on EIP-1559 errors (e.g. user-supplied
        // gasPrice instead of maxFeePerGas).
        // eslint-disable-next-line no-console
        console.warn('[1024 Wallet] EIP-1559 send failed, falling back to legacy', e);
      }
    }
    // Legacy
    const req: EVMTransactionRequest = {
      to: rawTx.to ?? '',
      value: rawTx.value ? this.fromWei(rawTx.value) : '0',
      data: rawTx.data,
      gasLimit: rawTx.gas ?? rawTx.gasLimit,
    };
    const gas = rawTx.gas ?? rawTx.gasLimit;
    const gasSettings = (gas || rawTx.gasPrice) ? {
      gasLimit: gas,
      gasPrice: rawTx.gasPrice,
    } : undefined;
    return await this.send(req, accountId, gasSettings);
  }

  // ============================================
  // RPC helpers (EIP-1559)
  // ============================================

  private async fetchBaseFee(): Promise<bigint | null> {
    try {
      const rpcUrl = chainManager.getRpcUrl(this.chainId);
      if (!rpcUrl) return null;
      const res = await fetch(rpcUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'eth_getBlockByNumber', params: ['latest', false] }),
      });
      const json: { result?: { baseFeePerGas?: string }; error?: { message: string } } = await res.json();
      if (json.error) return null;
      const hex = json.result?.baseFeePerGas;
      return hex ? BigInt(hex) : null;
    } catch {
      return null;
    }
  }

  private async fetchPriorityFee(): Promise<bigint> {
    try {
      const rpcUrl = chainManager.getRpcUrl(this.chainId);
      if (!rpcUrl) return 1_000_000_000n;
      const res = await fetch(rpcUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'eth_maxPriorityFeePerGas', params: [] }),
      });
      const json: { result?: string; error?: { message: string } } = await res.json();
      if (json.error || !json.result) return 1_000_000_000n;
      return BigInt(json.result);
    } catch {
      return 1_000_000_000n;
    }
  }

  // ============================================
  // Utilities
  // ============================================

  private parseEther(value: string): bigint {
    const [intPart, decPart = ''] = value.split('.');
    const paddedDec = decPart.padEnd(18, '0').slice(0, 18);
    return BigInt(intPart + paddedDec);
  }

  private formatEther(wei: bigint): string {
    const str = wei.toString().padStart(19, '0');
    const intPart = str.slice(0, -18) || '0';
    const decPart = str.slice(-18).replace(/0+$/, '') || '0';
    return `${intPart}.${decPart}`;
  }

  private fromWei(weiHexOrDec: string): string {
    const v = weiHexOrDec.startsWith('0x') ? BigInt(weiHexOrDec) : BigInt(weiHexOrDec);
    return this.formatEther(v);
  }

  private toHex(value: bigint): string {
    if (value === 0n) return '0x0';
    return '0x' + value.toString(16);
  }
}

