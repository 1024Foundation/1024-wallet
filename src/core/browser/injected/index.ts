/**
 * Injected Provider Bundle Builder.
 *
 * Composes the EVM + SVM provider injects, the EIP-6963 announce, and the
 * Solana Wallet Standard registration into a single
 * `injectedJavaScriptBeforeContentLoaded` payload.
 *
 * Order matters — providers must exist before EIP-6963 / Wallet Standard
 * scripts can reference them, and the lock helpers must exist before any
 * `Object.defineProperty(window, 'ethereum', ...)` is attempted.
 *
 * Exported entry point: `getInjectedScript(initState)`.
 */

import { LOGO_DATA_URI, WALLET_UA_SUFFIX, WALLET_VERSION } from '../../../assets/wallet1024Logo';

import { EVM_PROVIDER_SCRIPT } from './evmProvider';
import { eip6963Script } from './eip6963';
import { FREEZE_HELPERS_SCRIPT } from './freeze';
import { SOLANA_PROVIDER_SCRIPT } from './solanaProvider';
import { unifiedNamespaceScript } from './unified';
import { walletStandardScript } from './walletStandard';

// ============================================
// Public init-state shape
// ============================================

export type SvmClusterId = 'mainnet' | 'devnet' | '1024chain';

export interface InjectedInitState {
  /** Active EVM chain id as 0x-hex (e.g. `'0x1'` for Ethereum mainnet). */
  evmChainIdHex: string;
  /** EVM accounts the dApp should see for previously-connected origins. */
  evmAccounts: string[];
  /** Base58-encoded SVM account public keys. */
  svmAccounts: string[];
  /** Active SVM cluster (mainnet/devnet/1024chain). */
  svmCluster: SvmClusterId;
  /**
   * Origin that is already connected (for silent reconnect on page reload).
   * The bridge reads this to decide whether to surface accounts via
   * `eth_accounts` and Solana `connect({ onlyIfTrusted: true })`.
   */
  connectedOrigin: string | null;
  /** True when both providers have a real account to expose. */
  hasEvmAccount: boolean;
  hasSvmAccount: boolean;
}

// ============================================
// Helpers
// ============================================

function buildBootstrapScript(state: InjectedInitState): string {
  const evmInit = state.hasEvmAccount && state.connectedOrigin
    ? JSON.stringify({
        chainId: state.evmChainIdHex,
        accounts: state.evmAccounts,
      })
    : JSON.stringify({
        chainId: state.evmChainIdHex,
        accounts: [],
      });

  const svmPublicKey = state.hasSvmAccount && state.connectedOrigin && state.svmAccounts.length > 0
    ? state.svmAccounts[0]
    : null;

  const svmInit = JSON.stringify({
    publicKey: svmPublicKey,
    trusted: !!(state.connectedOrigin && state.hasSvmAccount),
    cluster: state.svmCluster,
  });

  return `
(function bootstrap() {
  if (window.ethereum && window.ethereum._handleInitResponse) {
    try { window.ethereum._handleInitResponse(${evmInit}); } catch (e) {}
  }
  if (window.solana && window.solana._handleInitResponse) {
    try { window.solana._handleInitResponse(${svmInit}); } catch (e) {}
  }
})();
  `;
}

// ============================================
// Entry point
// ============================================

/**
 * Build the full inject string. Pass the result to
 * `<WebView injectedJavaScriptBeforeContentLoaded={...} />`.
 */
export function getInjectedScript(state: InjectedInitState): string {
  // Compose in order. Each script self-guards against double-injection,
  // so re-injecting on navigation is safe.
  return [
    `// 1024 Wallet (v${WALLET_VERSION}) injected providers — ${WALLET_UA_SUFFIX}`,
    `// Logo: ${LOGO_DATA_URI.slice(0, 32)}...`,
    FREEZE_HELPERS_SCRIPT,
    EVM_PROVIDER_SCRIPT,
    SOLANA_PROVIDER_SCRIPT,
    eip6963Script(),
    walletStandardScript(),
    unifiedNamespaceScript(),
    buildBootstrapScript(state),
    'true;', // satisfies WebView injection contract (must end with truthy expr)
  ].join('\n');
}

/**
 * Convenience overload kept for backwards compatibility with the original
 * `injectedProvider.ts` signature. Builds an init state with only EVM data
 * and no SVM connection — used by call sites that haven't migrated yet.
 *
 * @deprecated Use `getInjectedScript({ ...InjectedInitState })` directly.
 */
export function getInjectedScriptLegacy(chainIdHex: string, accounts: string[]): string {
  return getInjectedScript({
    evmChainIdHex: chainIdHex,
    evmAccounts: accounts,
    svmAccounts: [],
    svmCluster: 'mainnet',
    connectedOrigin: null,
    hasEvmAccount: accounts.length > 0,
    hasSvmAccount: false,
  });
}
