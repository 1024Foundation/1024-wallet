/**
 * Unified `window.tenTwentyFour` namespace.
 *
 * Hard contract (per the task spec):
 *   - `is1024: true`.
 *   - `ethereum === window.ethereum` (same reference).
 *   - `solana === window.solana` (same reference).
 *   - `version` matches the package.
 *   - Whole object frozen + non-writable + non-configurable.
 *
 * dApps use this both to detect "this is 1024 Wallet" and to enumerate which
 * chains the wallet supports without sniffing brittle UA strings.
 */
import { WALLET_VERSION } from '../../../assets/wallet1024Logo';

export function unifiedNamespaceScript(): string {
  return `
(function() {
  'use strict';

  if (window.top !== window.self) return;
  if (window.tenTwentyFour && window.tenTwentyFour.is1024) return;

  var lock = window.__w1024Lock;
  if (!lock) return;

  var evm = window.__w1024EVM || null;
  var svm = window.__w1024SVM || null;

  var ns = Object.freeze({
    is1024: true,
    version: ${JSON.stringify(WALLET_VERSION)},
    ethereum: evm,
    solana: svm,
  });

  lock.defineLocked(window, 'tenTwentyFour', ns);
})();
`;
}
