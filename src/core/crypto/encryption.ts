/**
 * Encryption Utilities
 *
 * 使用 AES-GCM 进行数据加密/解密
 * 使用 PBKDF2 派生密钥
 *
 * 注意：使用 @noble/ciphers 纯 JavaScript 实现，兼容 React Native
 */

import { gcm } from '@noble/ciphers/aes';
import { pbkdf2 } from '@noble/hashes/pbkdf2.js';
import { sha256 } from '@noble/hashes/sha2.js';
import { bytesToHex, hexToBytes, utf8ToBytes } from '@noble/hashes/utils.js';

// 配置常量
const PBKDF2_ITERATIONS = 100000;
const SALT_LENGTH = 16;
const IV_LENGTH = 12;
const KEY_LENGTH = 32;

/**
 * 从密码派生加密密钥
 */
export function deriveEncryptionKey(password: string, salt: Uint8Array): Uint8Array {
  return pbkdf2(sha256, password, salt, {
    c: PBKDF2_ITERATIONS,
    dkLen: KEY_LENGTH,
  });
}

/**
 * 生成随机盐
 */
export function generateSalt(): Uint8Array {
  const salt = new Uint8Array(SALT_LENGTH);
  crypto.getRandomValues(salt);
  return salt;
}

/**
 * 生成随机 IV
 */
export function generateIV(): Uint8Array {
  const iv = new Uint8Array(IV_LENGTH);
  crypto.getRandomValues(iv);
  return iv;
}

/**
 * 加密数据
 *
 * @param data - 要加密的数据
 * @param password - 用户密码
 * @returns 加密后的数据（包含 salt + iv + ciphertext）
 */
export async function encryptData(data: string, password: string): Promise<string> {
  const salt = generateSalt();
  const iv = generateIV();
  const key = deriveEncryptionKey(password, salt);

  // 使用 @noble/ciphers 的 AES-GCM 加密
  const aes = gcm(key, iv);
  const dataBuffer = utf8ToBytes(data);
  const encrypted = aes.encrypt(dataBuffer);

  // 组合 salt + iv + ciphertext
  const result = new Uint8Array(salt.length + iv.length + encrypted.length);
  result.set(salt, 0);
  result.set(iv, salt.length);
  result.set(encrypted, salt.length + iv.length);

  return bytesToHex(result);
}

/**
 * 解密数据
 *
 * @param encryptedHex - 加密的十六进制字符串
 * @param password - 用户密码
 * @returns 解密后的原始数据
 */
export async function decryptData(encryptedHex: string, password: string): Promise<string> {
  const encrypted = hexToBytes(encryptedHex);

  // 提取 salt, iv, ciphertext
  const salt = encrypted.slice(0, SALT_LENGTH);
  const iv = encrypted.slice(SALT_LENGTH, SALT_LENGTH + IV_LENGTH);
  const ciphertext = encrypted.slice(SALT_LENGTH + IV_LENGTH);

  // 派生密钥
  const key = deriveEncryptionKey(password, salt);

  // 使用 @noble/ciphers 的 AES-GCM 解密
  const aes = gcm(key, iv);
  const decrypted = aes.decrypt(ciphertext);

  // 手动将 Uint8Array 转换为 UTF-8 字符串，避免 TextDecoder polyfill 问题
  return decodeUtf8(decrypted);
}

/**
 * 将 Uint8Array 转换为 UTF-8 字符串
 * 避免依赖 TextDecoder polyfill
 */
function decodeUtf8(bytes: Uint8Array): string {
  let result = '';
  let i = 0;
  while (i < bytes.length) {
    const byte1 = bytes[i++];
    if (byte1 < 0x80) {
      result += String.fromCharCode(byte1);
    } else if (byte1 < 0xe0) {
      const byte2 = bytes[i++];
      result += String.fromCharCode(((byte1 & 0x1f) << 6) | (byte2 & 0x3f));
    } else if (byte1 < 0xf0) {
      const byte2 = bytes[i++];
      const byte3 = bytes[i++];
      result += String.fromCharCode(
        ((byte1 & 0x0f) << 12) | ((byte2 & 0x3f) << 6) | (byte3 & 0x3f)
      );
    } else {
      const byte2 = bytes[i++];
      const byte3 = bytes[i++];
      const byte4 = bytes[i++];
      const codePoint =
        ((byte1 & 0x07) << 18) |
        ((byte2 & 0x3f) << 12) |
        ((byte3 & 0x3f) << 6) |
        (byte4 & 0x3f);
      // Convert to surrogate pair
      const surrogate = codePoint - 0x10000;
      result += String.fromCharCode(0xd800 + (surrogate >> 10), 0xdc00 + (surrogate & 0x3ff));
    }
  }
  return result;
}

/**
 * 哈希密码（用于密码验证）
 */
export function hashPassword(password: string, salt: Uint8Array): string {
  const key = deriveEncryptionKey(password, salt);
  return bytesToHex(key);
}

/**
 * 验证密码
 */
export function verifyPassword(password: string, salt: Uint8Array, storedHash: string): boolean {
  const computedHash = hashPassword(password, salt);
  return computedHash === storedHash;
}

