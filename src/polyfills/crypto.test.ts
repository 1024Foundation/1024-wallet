/**
 * Crypto Smoke Test
 *
 * 验证加密相关的 polyfills 是否正常工作
 * 这个测试必须通过才能保证 Web3 功能正常
 */

import { verifyPolyfills } from './index';

describe('Crypto Polyfills Smoke Test', () => {
  beforeAll(() => {
    // 确保 polyfills 已加载
    require('./index');
  });

  it('should verify all polyfills are loaded', () => {
    expect(verifyPolyfills()).toBe(true);
  });

  it('should have Buffer available', () => {
     
    expect((global as any).Buffer).toBeDefined();
    expect(Buffer.from('hello')).toBeDefined();
    expect(Buffer.from('hello').toString('hex')).toBe('68656c6c6f');
  });

  it('should have process available', () => {
     
    expect((global as any).process).toBeDefined();
     
    expect((global as any).process.env).toBeDefined();
  });

  it('should have TextEncoder/TextDecoder available', () => {
    expect(global.TextEncoder).toBeDefined();
    expect(global.TextDecoder).toBeDefined();

    const encoder = new TextEncoder();
    const decoder = new TextDecoder();

    const encoded = encoder.encode('hello');
    expect(encoded).toBeInstanceOf(Uint8Array);

    const decoded = decoder.decode(encoded);
    expect(decoded).toBe('hello');
  });

  // 以下测试在安装 react-native-quick-crypto 后启用
  // it('should be able to generate random bytes', () => {
  //   const randomBytes = crypto.getRandomValues(new Uint8Array(32));
  //   expect(randomBytes).toHaveLength(32);
  //   expect(randomBytes.some(b => b !== 0)).toBe(true);
  // });

  // it('should be able to compute SHA256', async () => {
  //   const data = new TextEncoder().encode('hello');
  //   const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  //   const hashArray = Array.from(new Uint8Array(hashBuffer));
  //   const hashHex = hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
  //   expect(hashHex).toBe('2cf24dba5fb0a30e26e83b2ac5b9e29e1b161e5c1fa7425e73043362938b9824');
  // });
});
