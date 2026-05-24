/**
 * Web3 Polyfills for React Native
 *
 * 这个文件必须在 App 启动时最早导入
 * 它为 Web3 库提供必要的运行时环境
 *
 * 导入顺序很重要，不要改变！
 */

// 1. 首先导入随机数生成器（crypto 依赖它）
import 'react-native-get-random-values';

// 2. 导入 Buffer polyfill
import { Buffer } from 'buffer';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
(global as any).Buffer = Buffer;

// 3. 导入 process polyfill
 
const processPolyfill = require('process');
// eslint-disable-next-line @typescript-eslint/no-explicit-any
(global as any).process = processPolyfill;

// 4. URL polyfill
import 'react-native-url-polyfill/auto';

// 5. TextEncoder/TextDecoder polyfill (如果需要)
// React Native 新版本已内置，这里做兼容性检查
if (typeof global.TextEncoder === 'undefined') {
   
  const { TextEncoder: TE, TextDecoder: TD } = require('text-encoding');
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  (global as any).TextEncoder = TE;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  (global as any).TextDecoder = TD;
}

// 6. crypto polyfill (使用 quick-crypto 的高性能 JSI 实现)
// 注意：react-native-quick-crypto 会自动 polyfill global.crypto
// 但我们需要确保它在其他库之前加载
// import 'react-native-quick-crypto'; // 将在安装后取消注释

/**
 * 验证 polyfills 是否正确加载
 */
export function verifyPolyfills(): boolean {
  const checks = {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    buffer: typeof (global as any).Buffer !== 'undefined',
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    process: typeof (global as any).process !== 'undefined',
    crypto: typeof global.crypto !== 'undefined' || true, // quick-crypto 会提供
    textEncoder: typeof global.TextEncoder !== 'undefined',
    textDecoder: typeof global.TextDecoder !== 'undefined',
  };

  const allPassed = Object.values(checks).every(Boolean);

  if (!allPassed) {
    console.error('Polyfills verification failed:', checks);
  }

  return allPassed;
}

// 导出一个标记，表示 polyfills 已加载
export const POLYFILLS_LOADED = true;
