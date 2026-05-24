/**
 * EIP-6963 multi-wallet discovery announce script.
 *
 * Implements the spec from https://eips.ethereum.org/EIPS/eip-6963:
 *   1. On load, dispatch `eip6963:announceProvider` once with our frozen
 *      ProviderInfo + provider reference.
 *   2. Listen for `eip6963:requestProvider` and re-announce when fired.
 *
 * dApps use this to differentiate the 1024 Wallet provider from any
 * other injected EVM providers (Coinbase Wallet, OKX, Phantom EVM, ...).
 */
import { LOGO_DATA_URI, WALLET_NAME, WALLET_RDNS } from '../../../assets/wallet1024Logo';

export function eip6963Script(): string {
  return `
(function() {
  'use strict';

  if (window.top !== window.self) return;
  if (window.__w1024Eip6963Announced) return;
  window.__w1024Eip6963Announced = true;

  var provider = window.__w1024EVM;
  if (!provider) {
    try { console.warn('[1024 Wallet] EVM provider missing, skipping EIP-6963 announce'); } catch(_) {}
    return;
  }

  // crypto.randomUUID() is available in WKWebView / Android WebView (since
  // recent OS releases); fall back to a v4-ish manual UUID otherwise.
  function uuid() {
    if (window.crypto && typeof window.crypto.randomUUID === 'function') {
      return window.crypto.randomUUID();
    }
    var bytes = new Uint8Array(16);
    if (window.crypto && window.crypto.getRandomValues) window.crypto.getRandomValues(bytes);
    bytes[6] = (bytes[6] & 0x0f) | 0x40;
    bytes[8] = (bytes[8] & 0x3f) | 0x80;
    var hex = '';
    for (var i = 0; i < 16; i++) { hex += (bytes[i] + 0x100).toString(16).slice(1); }
    return hex.slice(0,8) + '-' + hex.slice(8,12) + '-' + hex.slice(12,16) + '-' + hex.slice(16,20) + '-' + hex.slice(20,32);
  }

  var info = Object.freeze({
    uuid: uuid(),
    name: ${JSON.stringify(WALLET_NAME)},
    icon: ${JSON.stringify(LOGO_DATA_URI)},
    rdns: ${JSON.stringify(WALLET_RDNS)},
  });

  var detail = Object.freeze({ info: info, provider: provider });

  function announce() {
    try {
      window.dispatchEvent(new CustomEvent('eip6963:announceProvider', { detail: detail }));
    } catch (e) {}
  }

  window.addEventListener('eip6963:requestProvider', announce);
  announce();
})();
`;
}
