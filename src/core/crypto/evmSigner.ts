/**
 * EVM Signer
 *
 * 提供 dApp 浏览器需要的 EVM 签名能力：
 *   - `signPersonalMessage` (personal_sign / EIP-191)
 *   - `signTypedDataV4`     (EIP-712 v4)
 *
 * 这两个签名方法都不会涉及链上 RPC，纯本地操作。EIP-1559 与 legacy 交易
 * 签名（eth_sendTransaction）由 `EVMTransactionBuilder` 提供。
 *
 * Reference:
 *   - EIP-191: https://eips.ethereum.org/EIPS/eip-191
 *   - EIP-712: https://eips.ethereum.org/EIPS/eip-712
 */

import { keyVault } from './KeyVault';

// noble curves/hashes are CommonJS in this repo (cf. EVMTransactionBuilder).
// eslint-disable-next-line @typescript-eslint/no-require-imports
const { secp256k1 } = require('@noble/curves/secp256k1');
// eslint-disable-next-line @typescript-eslint/no-require-imports
const { keccak_256 } = require('@noble/hashes/sha3.js');
// eslint-disable-next-line @typescript-eslint/no-require-imports
const { bytesToHex, hexToBytes } = require('@noble/hashes/utils.js');

// ============================================
// Helpers
// ============================================

function toUtf8Bytes(input: string): Uint8Array {
  return new TextEncoder().encode(input);
}

function isHexString(s: string): boolean {
  return /^0x[0-9a-fA-F]*$/.test(s);
}

function hexToUtf8(hex: string): string {
  const stripped = hex.startsWith('0x') ? hex.slice(2) : hex;
  const bytes = hexToBytes(stripped.length % 2 === 0 ? stripped : '0' + stripped);
  return new TextDecoder('utf-8', { fatal: false }).decode(bytes as Uint8Array);
}

function decodeMessage(message: string): Uint8Array {
  // personal_sign accepts either hex (0x...) or raw utf-8.
  if (isHexString(message)) {
    const stripped = message.slice(2);
    return hexToBytes(stripped.length % 2 === 0 ? stripped : '0' + stripped) as Uint8Array;
  }
  return toUtf8Bytes(message);
}

function concatBytes(...arrays: Uint8Array[]): Uint8Array {
  const total = arrays.reduce((sum, a) => sum + a.length, 0);
  const out = new Uint8Array(total);
  let off = 0;
  for (const a of arrays) {
    out.set(a, off);
    off += a.length;
  }
  return out;
}

function packSignature(r: bigint, s: bigint, v: number): `0x${string}` {
  const rHex = r.toString(16).padStart(64, '0');
  const sHex = s.toString(16).padStart(64, '0');
  const vHex = v.toString(16).padStart(2, '0');
  return `0x${rHex}${sHex}${vHex}`;
}

// ============================================
// EIP-191 (personal_sign)
// ============================================

/**
 * Decode a personal_sign payload into a UTF-8 preview suitable for display.
 * Falls back to the raw hex string if the bytes aren't valid UTF-8.
 */
export function previewPersonalMessage(message: string): string {
  if (!isHexString(message)) return message;
  try {
    const decoded = hexToUtf8(message);
    // If the decoded string contains many replacement chars, fall back to hex.
    const replacementCount = (decoded.match(/\uFFFD/g) ?? []).length;
    if (replacementCount > Math.max(2, decoded.length * 0.1)) return message;
    return decoded;
  } catch {
    return message;
  }
}

export function signPersonalMessage(message: string, accountId: string): `0x${string}` {
  const messageBytes = decodeMessage(message);
  const prefix = toUtf8Bytes(`\x19Ethereum Signed Message:\n${messageBytes.length}`);
  const digest = keccak_256(concatBytes(prefix, messageBytes));

  const privateKeyHex = keyVault.getEVMPrivateKey(accountId);
  const privateKey = hexToBytes(privateKeyHex) as Uint8Array;
  const sig = secp256k1.sign(digest, privateKey);
  const v = 27 + sig.recovery;
  return packSignature(sig.r, sig.s, v);
}

// ============================================
// EIP-712 (eth_signTypedData_v4)
// ============================================

type TypedDataField = { name: string; type: string };
type TypedDataDomain = {
  name?: string;
  version?: string;
  chainId?: number | string;
  verifyingContract?: string;
  salt?: string;
};
export interface TypedDataV4 {
  types: Record<string, TypedDataField[]>;
  primaryType: string;
  domain: TypedDataDomain;
  message: Record<string, unknown>;
}

function asTypedData(input: string | object): TypedDataV4 {
  if (typeof input === 'string') {
    return JSON.parse(input) as TypedDataV4;
  }
  return input as TypedDataV4;
}

function findDependencies(types: TypedDataV4['types'], primary: string, found: Set<string>): void {
  if (found.has(primary)) return;
  const fields = types[primary];
  if (!fields) return;
  found.add(primary);
  for (const field of fields) {
    // strip array brackets for nested struct recursion
    const baseType = field.type.replace(/\[[^\]]*\]/g, '');
    if (types[baseType]) findDependencies(types, baseType, found);
  }
}

function encodeType(types: TypedDataV4['types'], primary: string): string {
  const deps = new Set<string>();
  findDependencies(types, primary, deps);
  deps.delete(primary);
  const sortedDeps = Array.from(deps).sort();
  const allTypes = [primary, ...sortedDeps];
  return allTypes
    .map(name => `${name}(${(types[name] ?? []).map(f => `${f.type} ${f.name}`).join(',')})`)
    .join('');
}

function typeHash(types: TypedDataV4['types'], primary: string): Uint8Array {
  return keccak_256(toUtf8Bytes(encodeType(types, primary))) as Uint8Array;
}

function encodeData(types: TypedDataV4['types'], primary: string, data: Record<string, unknown>): Uint8Array {
  const encoded: Uint8Array[] = [typeHash(types, primary)];
  const fields = types[primary] ?? [];
  for (const field of fields) {
    encoded.push(encodeValue(types, field.type, data[field.name]));
  }
  return concatBytes(...encoded);
}

function pad32(bytes: Uint8Array): Uint8Array {
  if (bytes.length === 32) return bytes;
  const out = new Uint8Array(32);
  out.set(bytes, 32 - bytes.length);
  return out;
}

function pad32Right(bytes: Uint8Array): Uint8Array {
  if (bytes.length === 32) return bytes;
  const out = new Uint8Array(32);
  out.set(bytes, 0);
  return out;
}

function toBigInt(value: unknown): bigint {
  if (typeof value === 'bigint') return value;
  if (typeof value === 'number') return BigInt(value);
  if (typeof value === 'string') {
    return value.startsWith('0x') ? BigInt(value) : BigInt(value);
  }
  if (typeof value === 'boolean') return BigInt(value ? 1 : 0);
  throw new Error('Cannot convert to bigint: ' + String(value));
}

function bigintToBytes32(value: bigint): Uint8Array {
  let v = value;
  if (v < 0n) {
    // Two's complement for int types
    v = (1n << 256n) + v;
  }
  const hex = v.toString(16).padStart(64, '0');
  return hexToBytes(hex) as Uint8Array;
}

function encodeValue(types: TypedDataV4['types'], type: string, value: unknown): Uint8Array {
  // Custom struct
  if (types[type]) {
    return keccak_256(encodeData(types, type, value as Record<string, unknown>)) as Uint8Array;
  }

  // Arrays
  const arrayMatch = type.match(/^(.+?)(\[[^\]]*\])$/);
  if (arrayMatch) {
    const itemType = arrayMatch[1];
    const arr = (value ?? []) as unknown[];
    const encoded = arr.map(item => encodeValue(types, itemType, item));
    return keccak_256(concatBytes(...encoded)) as Uint8Array;
  }

  if (type === 'string') {
    return keccak_256(toUtf8Bytes(String(value ?? ''))) as Uint8Array;
  }
  if (type === 'bytes') {
    const v = String(value ?? '');
    const stripped = v.startsWith('0x') ? v.slice(2) : v;
    const bytes = stripped ? (hexToBytes(stripped.length % 2 === 0 ? stripped : '0' + stripped) as Uint8Array) : new Uint8Array();
    return keccak_256(bytes) as Uint8Array;
  }
  if (type === 'address') {
    const v = String(value ?? '0x0000000000000000000000000000000000000000');
    const stripped = v.startsWith('0x') ? v.slice(2) : v;
    return pad32(hexToBytes(stripped) as Uint8Array);
  }
  if (type === 'bool') {
    return pad32(new Uint8Array([value ? 1 : 0]));
  }
  if (type.startsWith('bytes')) {
    // bytesN: right-pad
    const v = String(value ?? '0x');
    const stripped = v.startsWith('0x') ? v.slice(2) : v;
    return pad32Right(hexToBytes(stripped.length % 2 === 0 ? stripped : '0' + stripped) as Uint8Array);
  }
  if (type.startsWith('uint') || type.startsWith('int')) {
    return bigintToBytes32(toBigInt(value));
  }
  throw new Error('Unsupported EIP-712 type: ' + type);
}

function hashDomain(domain: TypedDataDomain): Uint8Array {
  const types: TypedDataField[] = [];
  const values: Record<string, unknown> = {};
  if (domain.name !== undefined) { types.push({ name: 'name', type: 'string' }); values.name = domain.name; }
  if (domain.version !== undefined) { types.push({ name: 'version', type: 'string' }); values.version = domain.version; }
  if (domain.chainId !== undefined) { types.push({ name: 'chainId', type: 'uint256' }); values.chainId = domain.chainId; }
  if (domain.verifyingContract !== undefined) { types.push({ name: 'verifyingContract', type: 'address' }); values.verifyingContract = domain.verifyingContract; }
  if (domain.salt !== undefined) { types.push({ name: 'salt', type: 'bytes32' }); values.salt = domain.salt; }
  const eip712Types: TypedDataV4['types'] = { EIP712Domain: types };
  return keccak_256(encodeData(eip712Types, 'EIP712Domain', values)) as Uint8Array;
}

export function signTypedDataV4(input: string | object, accountId: string): `0x${string}` {
  const typed = asTypedData(input);
  const domainSeparator = hashDomain(typed.domain ?? {});
  const messageHash = keccak_256(encodeData(typed.types, typed.primaryType, typed.message ?? {})) as Uint8Array;
  const digest = keccak_256(concatBytes(new Uint8Array([0x19, 0x01]), domainSeparator, messageHash)) as Uint8Array;

  const privateKeyHex = keyVault.getEVMPrivateKey(accountId);
  const privateKey = hexToBytes(privateKeyHex) as Uint8Array;
  const sig = secp256k1.sign(digest, privateKey);
  const v = 27 + sig.recovery;
  return packSignature(sig.r, sig.s, v);
}

// ============================================
// Helpers for the modal preview
// ============================================

/**
 * Render a typed-data object into a compact human-readable summary used in the
 * approval modal preview. Falls back to JSON.stringify for unknown shapes.
 */
export function previewTypedData(input: string | object): { domain: string; primaryType: string; messagePretty: string } {
  try {
    const typed = asTypedData(input);
    const domainParts: string[] = [];
    if (typed.domain?.name) domainParts.push(typed.domain.name);
    if (typed.domain?.version) domainParts.push(`v${typed.domain.version}`);
    if (typed.domain?.chainId !== undefined) domainParts.push(`chain ${typed.domain.chainId}`);
    return {
      domain: domainParts.join(' · ') || '(unspecified)',
      primaryType: typed.primaryType,
      messagePretty: JSON.stringify(typed.message ?? {}, null, 2),
    };
  } catch {
    return { domain: '(unspecified)', primaryType: 'Unknown', messagePretty: typeof input === 'string' ? input : JSON.stringify(input, null, 2) };
  }
}

/**
 * Convenience: bytes -> 0x hex, suitable for display.
 */
export function bytesToHexString(bytes: Uint8Array): string {
  return '0x' + bytesToHex(bytes);
}
