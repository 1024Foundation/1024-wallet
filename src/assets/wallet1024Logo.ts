/**
 * 1024 Wallet Brand Assets
 *
 * Constants for the in-app DApp browser provider injection
 * (EIP-6963 + Solana Wallet Standard icons, RDNS, UA).
 */

const LOGO_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="64" height="64"><rect width="64" height="64" rx="14" fill="#111111"/><g fill="#4CF8F0" font-family="-apple-system, BlinkMacSystemFont, Helvetica, Arial, sans-serif" font-weight="700" font-size="22" text-anchor="middle"><text x="32" y="29">10</text><text x="32" y="51">24</text></g></svg>`;

function toBase64(input: string): string {
  if (typeof Buffer !== 'undefined') {
    return Buffer.from(input, 'utf8').toString('base64');
  }
  // RN runtime fallback (always has Buffer via polyfill, kept for safety).
  // eslint-disable-next-line no-undef
  return (globalThis as { btoa?: (s: string) => string }).btoa?.(input) ?? '';
}

/**
 * data: URI embedded into the injected provider for EIP-6963 + Wallet Standard
 * Both protocols accept any RFC-2397 data URI; SVG keeps the payload small
 * (under 600 bytes) so injection cost stays well below the 5ms budget.
 */
export const LOGO_DATA_URI = `data:image/svg+xml;base64,${toBase64(LOGO_SVG)}`;

/**
 * Reverse-DNS identifier exposed via EIP-6963 announce. dApps key on this
 * to differentiate the 1024 Wallet provider from other injected providers.
 */
export const WALLET_RDNS = 'chain.1024.wallet';

/**
 * Human-readable wallet name surfaced in EIP-6963 + Wallet Standard.
 */
export const WALLET_NAME = '1024 Wallet';

/**
 * Wallet version reported on injection (must match user-agent suffix).
 */
export const WALLET_VERSION = '1.0.0';

/**
 * User-Agent suffix appended to every dApp WebView. dApps match
 * /1024Wallet/i to enable "Detected · One-tap" tiles.
 */
export const WALLET_UA_SUFFIX = `1024Wallet/${WALLET_VERSION} (EVM+SVM)`;

/**
 * Solana Wallet Standard chain identifier reserved for 1024 Chain native
 * accounts. Generic Solana wallets do not announce this chain, so the dApp
 * uses it as the sole signal to render the "1024 Chain (native)" tile.
 */
export const SOLANA_1024CHAIN_ID = 'solana:1024chain';
