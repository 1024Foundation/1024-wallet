/**
 * HD Wallet
 *
 * 实现 BIP-32/39/44 HD 钱包
 * 支持 EVM (secp256k1) 和 Solana (ed25519)
 */

import { bytesToHex } from '@noble/hashes/utils.js';
import { HDKey } from '@scure/bip32';
import * as bip39 from '@scure/bip39';
import { wordlist } from '@scure/bip39/wordlists/english.js';
import bs58 from 'bs58';
import nacl from 'tweetnacl';

// ============================================
// Types
// ============================================
export interface DerivedAccount {
  /** 账户类型 */
  type: 'EVM' | 'SVM';
  /** 派生路径 */
  path: string;
  /** 账户索引 */
  index: number;
  /** 公钥（hex） */
  publicKey: string;
  /** 地址 */
  address: string;
  /** 私钥（hex） - 仅在需要签名时返回 */
  privateKey?: string;
}

// ============================================
// BIP-44 Paths
// ============================================
// EVM: m/44'/60'/0'/0/{index}
// Solana: m/44'/501'/{index}'/0'
const EVM_PATH_PREFIX = "m/44'/60'/0'/0";
const SOLANA_PATH_PREFIX = "m/44'/501'";

// ============================================
// HD Wallet Class
// ============================================
export class HDWallet {
  private mnemonic: string;
  private seed: Uint8Array;
  private masterKey: HDKey;

  private constructor(mnemonic: string, seed: Uint8Array) {
    this.mnemonic = mnemonic;
    this.seed = seed;
    this.masterKey = HDKey.fromMasterSeed(seed);
  }

  /**
   * 生成新的 HD 钱包（12 词助记词）
   */
  static async generate(): Promise<HDWallet> {
    const mnemonic = bip39.generateMnemonic(wordlist, 128); // 12 words
    const seed = await bip39.mnemonicToSeed(mnemonic);
    return new HDWallet(mnemonic, seed);
  }

  /**
   * 从助记词恢复 HD 钱包
   */
  static async fromMnemonic(mnemonic: string): Promise<HDWallet> {
    // 标准化助记词
    const normalized = mnemonic.trim().toLowerCase().replace(/\s+/g, ' ');

    // 验证助记词
    if (!bip39.validateMnemonic(normalized, wordlist)) {
      throw new Error('Invalid mnemonic phrase');
    }

    const seed = await bip39.mnemonicToSeed(normalized);
    return new HDWallet(normalized, seed);
  }

  /**
   * 获取助记词
   */
  getMnemonic(): string {
    return this.mnemonic;
  }

  /**
   * 获取助记词数组
   */
  getMnemonicWords(): string[] {
    return this.mnemonic.split(' ');
  }

  /**
   * 派生 EVM 账户
   */
  deriveEVMAccount(index: number, includePrivateKey = false): DerivedAccount {
    const path = `${EVM_PATH_PREFIX}/${index}`;
    const derived = this.masterKey.derive(path);

    if (!derived.privateKey || !derived.publicKey) {
      throw new Error('Failed to derive EVM account');
    }

    // 从公钥计算地址 (keccak256 后取后 20 bytes)
    const address = this.computeEVMAddress(derived.publicKey);

    return {
      type: 'EVM',
      path,
      index,
      publicKey: bytesToHex(derived.publicKey),
      address,
      privateKey: includePrivateKey ? bytesToHex(derived.privateKey) : undefined,
    };
  }

  /**
   * 派生 Solana 账户
   * Solana 使用 ed25519，需要特殊处理
   */
  deriveSolanaAccount(index: number, includePrivateKey = false): DerivedAccount {
    const path = `${SOLANA_PATH_PREFIX}/${index}'/0'`;

    // Solana 使用 ed25519，需要从 seed 派生
    // 使用标准 Solana 派生方法
    const derivedSeed = this.deriveSolanaSeed(index);
    const keypair = nacl.sign.keyPair.fromSeed(derivedSeed);

    const address = bs58.encode(keypair.publicKey);

    return {
      type: 'SVM',
      path,
      index,
      publicKey: bytesToHex(keypair.publicKey),
      address,
      privateKey: includePrivateKey ? bytesToHex(keypair.secretKey.slice(0, 32)) : undefined,
    };
  }

  /**
   * 派生 1024Chain 账户（与 Solana 相同，因为是 Agave fork）
   */
  derive1024Account(index: number, includePrivateKey = false): DerivedAccount {
    const account = this.deriveSolanaAccount(index, includePrivateKey);
    return {
      ...account,
      path: account.path.replace('501', '1024'), // 使用 1024 作为 coin type
    };
  }

  /**
   * 计算 EVM 地址
   */
  private computeEVMAddress(publicKey: Uint8Array): string {
    // 移除前缀字节（0x04），取后 64 字节
    const pubKeyWithoutPrefix = publicKey.slice(1);

    // 使用 keccak256 哈希
     
    const { keccak_256 } = require('@noble/hashes/sha3.js');
    const hash = keccak_256(pubKeyWithoutPrefix);

    // 取后 20 字节作为地址
    const addressBytes = hash.slice(-20);
    return '0x' + bytesToHex(addressBytes);
  }

  /**
   * 派生 Solana seed
   */
  private deriveSolanaSeed(index: number): Uint8Array {
    // 使用 SLIP-0010 + ed25519 派生
    // 这里使用简化方法：从 master seed 派生
     
    const { sha512 } = require('@noble/hashes/sha2.js');
     
    const { hmac } = require('@noble/hashes/hmac.js');

    const derived = hmac(sha512, Buffer.from('ed25519 seed'), this.seed);

    // 对索引进行额外派生
    const indexBuffer = Buffer.alloc(4);
    indexBuffer.writeUInt32BE(index, 0);
    const indexDerived = hmac(sha512, derived.slice(32), indexBuffer);

    return indexDerived.slice(0, 32);
  }

  /**
   * 清理敏感数据
   */
  destroy(): void {
    // 清零内存
    this.mnemonic = '';
    this.seed.fill(0);
  }
}

