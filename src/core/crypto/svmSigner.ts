/**
 * Solana Signer (dApp browser).
 *
 * 修正 dApp 场景下 Solana 交易签名的正确性问题：
 *
 *   - 把入站的 base64 字节解析回 `VersionedTransaction` (v0) 或 legacy
 *     `Transaction`。
 *   - 取 **message** 字节 (不是整笔交易) 用 Ed25519 签名。
 *   - 把 64 字节签名按 signer 在 message.staticAccountKeys 中的位置插回。
 *   - 重新 `serialize()` 后回传给 dApp（base64）。
 *
 * `signAndSendTransaction` 在 `signTransaction` 基础上再通过当前 SVM cluster
 * 的 RPC 广播。
 *
 * 用户传入的 message 字节直接用 Ed25519 签名，不加任何前缀，符合
 * Phantom / Wallet Standard 约定。
 */

import { Transaction, VersionedTransaction, PublicKey } from '@solana/web3.js';
import bs58 from 'bs58';
import { Buffer } from 'buffer';
import nacl from 'tweetnacl';

import { chainManager } from '../chains';
import { keyVault } from './KeyVault';
import { SVMProvider } from '../rpc';

// ============================================
// Helpers
// ============================================

function base64ToBytes(b64: string): Uint8Array {
  return new Uint8Array(Buffer.from(b64, 'base64'));
}

function bytesToBase64(bytes: Uint8Array): string {
  return Buffer.from(bytes).toString('base64');
}

function hexToBytes(hex: string): Uint8Array {
  const stripped = hex.startsWith('0x') ? hex.slice(2) : hex;
  const out = new Uint8Array(stripped.length / 2);
  for (let i = 0; i < out.length; i++) {
    out[i] = parseInt(stripped.slice(i * 2, i * 2 + 2), 16);
  }
  return out;
}

function getKeypairForAccount(accountId: string): nacl.SignKeyPair {
  const privHex = keyVault.getSolanaPrivateKey(accountId);
  const seed = hexToBytes(privHex).slice(0, 32);
  return nacl.sign.keyPair.fromSeed(seed);
}

function tryDeserializeTx(bytes: Uint8Array): { tx: VersionedTransaction; isVersioned: true } | { tx: Transaction; isVersioned: false } {
  // Versioned transactions encode `versionByte` in the high bit of the
  // first byte of the message (after the signature array). We try v0 first
  // because that's the modern default.
  try {
    const versioned = VersionedTransaction.deserialize(bytes);
    return { tx: versioned, isVersioned: true };
  } catch {
    // Fall through to legacy
  }
  const legacy = Transaction.from(bytes);
  return { tx: legacy, isVersioned: false };
}

// ============================================
// Public API
// ============================================

/**
 * Sign an arbitrary message (no Ethereum-style prefix). Returns the raw
 * 64-byte Ed25519 signature.
 */
export function signMessage(message: Uint8Array, accountId: string): Uint8Array {
  const keypair = getKeypairForAccount(accountId);
  return nacl.sign.detached(message, keypair.secretKey);
}

/**
 * Sign a transaction (legacy or VersionedTransaction). Returns the fully
 * serialised, signed transaction bytes ready to broadcast.
 *
 * The signing flow is identical for both legacy and v0:
 *   1. Serialize the message bytes.
 *   2. Sign with Ed25519.
 *   3. Inject the 64-byte signature at the signer's slot in the static
 *      account keys (legacy: tx.signatures[i].signature; v0: tx.signatures[i]).
 *   4. Serialize the whole transaction.
 */
export function signTransaction(txBytes: Uint8Array, accountId: string): Uint8Array {
  const account = keyVault.getAccounts().find(a => a.id === accountId);
  if (!account || account.type !== 'SVM') {
    throw new Error('Invalid SVM account');
  }
  const keypair = getKeypairForAccount(accountId);
  const ourPublicKey = new PublicKey(bs58.decode(account.address));

  const parsed = tryDeserializeTx(txBytes);

  if (parsed.isVersioned) {
    const tx = parsed.tx;
    const messageBytes = tx.message.serialize();
    const signature = nacl.sign.detached(messageBytes, keypair.secretKey);
    // Find our slot in staticAccountKeys
    const accountKeys = tx.message.staticAccountKeys;
    const idx = accountKeys.findIndex(k => k.equals(ourPublicKey));
    if (idx < 0) {
      throw new Error('Account not in transaction signer list');
    }
    tx.signatures[idx] = signature;
    return tx.serialize();
  } else {
    const tx = parsed.tx;
    const messageBytes = tx.serializeMessage();
    const signature = nacl.sign.detached(messageBytes, keypair.secretKey);
    tx.addSignature(ourPublicKey, Buffer.from(signature));
    return tx.serialize({ requireAllSignatures: false, verifySignatures: false });
  }
}

/**
 * Convenience: accepts/returns base64 strings (matches the WebView wire
 * format used by the bridge).
 */
export function signTransactionBase64(txBase64: string, accountId: string): string {
  const bytes = base64ToBytes(txBase64);
  const signed = signTransaction(bytes, accountId);
  return bytesToBase64(signed);
}

/**
 * Sign and broadcast a transaction against the wallet's current SVM cluster
 * (or a provided override). Returns the base58 transaction signature.
 */
export async function signAndSendTransactionBase64(
  txBase64: string,
  accountId: string,
  svmChainId: string,
  options?: { skipPreflight?: boolean; preflightCommitment?: 'processed' | 'confirmed' | 'finalized'; maxRetries?: number }
): Promise<string> {
  const cluster = chainManager.getChain(svmChainId);
  if (!cluster || cluster.family !== 'SVM') {
    throw new Error('Invalid SVM cluster: ' + svmChainId);
  }
  const signedBase64 = signTransactionBase64(txBase64, accountId);
  const provider = new SVMProvider(svmChainId);
  return await provider.sendTransaction(signedBase64, {
    skipPreflight: options?.skipPreflight,
    maxRetries: options?.maxRetries,
  });
}

/**
 * Decode a base64 transaction to a human-readable summary for the approval
 * modal. Used to render the recipient + amount preview for system program
 * transfers; non-transfer instructions fall back to a generic "program call".
 */
export interface TxPreview {
  isVersioned: boolean;
  numInstructions: number;
  // High-level summary lines, one per instruction.
  instructions: Array<
    | { kind: 'system-transfer'; from: string; to: string; lamports: string }
    | { kind: 'spl-transfer'; from: string; to: string; mint?: string; amount: string }
    | { kind: 'program-call'; programId: string }
  >;
  feePayer: string | null;
  recentBlockhash: string | null;
}

const SYSTEM_PROGRAM_ID = '11111111111111111111111111111111';
const SPL_TOKEN_PROGRAM_ID = 'TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA';

export function previewTransactionBase64(txBase64: string): TxPreview {
  const bytes = base64ToBytes(txBase64);
  const parsed = tryDeserializeTx(bytes);

  if (parsed.isVersioned) {
    const tx = parsed.tx;
    const accountKeys = tx.message.staticAccountKeys.map(k => k.toBase58());
    const ixs = tx.message.compiledInstructions.map(ix => describeInstruction(
      accountKeys[ix.programIdIndex],
      Array.from(ix.accountKeyIndexes).map(i => accountKeys[i]),
      ix.data,
    ));
    return {
      isVersioned: true,
      numInstructions: ixs.length,
      instructions: ixs,
      feePayer: accountKeys[0] ?? null,
      recentBlockhash: tx.message.recentBlockhash,
    };
  }

  const tx = parsed.tx;
  const accountKeys = tx.instructions.flatMap(ix => ix.keys.map(k => k.pubkey.toBase58()));
  const ixs = tx.instructions.map(ix => describeInstruction(
    ix.programId.toBase58(),
    ix.keys.map(k => k.pubkey.toBase58()),
    new Uint8Array(ix.data),
  ));
  return {
    isVersioned: false,
    numInstructions: ixs.length,
    instructions: ixs,
    feePayer: tx.feePayer?.toBase58() ?? accountKeys[0] ?? null,
    recentBlockhash: tx.recentBlockhash ?? null,
  };
}

function describeInstruction(
  programId: string,
  keys: string[],
  data: Uint8Array
): TxPreview['instructions'][number] {
  if (programId === SYSTEM_PROGRAM_ID) {
    // System Program transfer instruction discriminator = 2
    if (data.length >= 12 && data[0] === 2 && data[1] === 0 && data[2] === 0 && data[3] === 0) {
      let lamports = 0n;
      for (let i = 4; i < 12; i++) {
        lamports |= BigInt(data[i]) << BigInt((i - 4) * 8);
      }
      return {
        kind: 'system-transfer',
        from: keys[0] ?? '?',
        to: keys[1] ?? '?',
        lamports: lamports.toString(),
      };
    }
  }
  if (programId === SPL_TOKEN_PROGRAM_ID) {
    // Token Transfer: opcode 3
    // Token TransferChecked: opcode 12
    if (data.length >= 9 && (data[0] === 3 || data[0] === 12)) {
      let amount = 0n;
      for (let i = 1; i < 9; i++) {
        amount |= BigInt(data[i]) << BigInt((i - 1) * 8);
      }
      return {
        kind: 'spl-transfer',
        from: keys[0] ?? '?',
        to: keys[1] ?? '?',
        amount: amount.toString(),
      };
    }
  }
  return { kind: 'program-call', programId };
}
