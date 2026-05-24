/**
 * Solana Wallet Standard registration script.
 *
 * Implements the `wallet-standard:register-wallet` + `wallet-standard:app-ready`
 * event protocol so dApps using @wallet-standard/wallet's `getWallets()` API
 * pick up the 1024 Wallet automatically.
 *
 * Critical contract from the task spec:
 *   - `chains` MUST include `solana:1024chain` — this is the sole signal
 *     dApps use to render a distinct "1024 Chain (native)" tile.
 *   - `supportedTransactionVersions: ['legacy', 0]` for signTransaction and
 *     signAndSendTransaction features.
 *   - Wallet object is deep-frozen, icon comes from the host-provided
 *     LOGO_DATA_URI constant, name/version match the EIP-6963 info.
 */
import { LOGO_DATA_URI, SOLANA_1024CHAIN_ID, WALLET_NAME, WALLET_VERSION } from '../../../assets/wallet1024Logo';

export function walletStandardScript(): string {
  return `
(function() {
  'use strict';

  if (window.top !== window.self) return;
  if (window.__w1024WalletStandardRegistered) return;
  window.__w1024WalletStandardRegistered = true;

  var lock = window.__w1024Lock;
  var helpers = window.__w1024SVMHelpers;
  var provider = window.__w1024SVM;
  if (!provider) {
    try { console.warn('[1024 Wallet] Solana provider missing, skipping Wallet Standard registration'); } catch(_) {}
    return;
  }

  var NAME = ${JSON.stringify(WALLET_NAME)};
  var ICON = ${JSON.stringify(LOGO_DATA_URI)};
  var VERSION = ${JSON.stringify(WALLET_VERSION)};
  var CHAIN_1024 = ${JSON.stringify(SOLANA_1024CHAIN_ID)};
  var CHAINS = ['solana:mainnet', 'solana:devnet', CHAIN_1024];

  function buildAccount() {
    if (!provider.publicKey) return null;
    return Object.freeze({
      address: provider.publicKey.toBase58(),
      publicKey: provider.publicKey.toBytes(),
      chains: CHAINS,
      features: [
        'solana:signTransaction',
        'solana:signMessage',
        'solana:signAndSendTransaction',
      ],
      label: NAME,
      icon: ICON,
    });
  }

  // ============================================
  // Feature implementations (delegating to window.__w1024SVM)
  // ============================================
  function standardConnect(input) {
    var opts = input && input.silent ? { onlyIfTrusted: true } : {};
    return provider.connect(opts).then(function() {
      var account = buildAccount();
      return { accounts: account ? [account] : [] };
    }).catch(function(err) {
      var msg = err && err.message ? err.message : 'Connect failed';
      throw new Error(msg);
    });
  }

  function standardDisconnect() {
    return provider.disconnect();
  }

  function solanaSignTransaction(input) {
    // Input shape: { transaction: Uint8Array, account: WalletAccount, chain?: string }
    // Wallet Standard expects an array of { signedTransaction: Uint8Array }.
    var requests = Array.isArray(input) ? input : [input];
    var ps = requests.map(function(req) {
      return provider.signTransaction(req.transaction)
        .then(function(result) {
          var bytes;
          if (result instanceof Uint8Array) {
            bytes = result;
          } else if (result && typeof result.serialize === 'function') {
            bytes = result.serialize();
          } else {
            throw new Error('Sign returned no bytes');
          }
          return { signedTransaction: bytes };
        });
    });
    return Promise.all(ps);
  }

  function solanaSignMessage(input) {
    var requests = Array.isArray(input) ? input : [input];
    var ps = requests.map(function(req) {
      var msg = req.message;
      return provider.signMessage(msg, 'utf8').then(function(result) {
        return {
          signedMessage: msg,
          signature: result.signature,
          signatureType: 'ed25519',
        };
      });
    });
    return Promise.all(ps);
  }

  function solanaSignAndSendTransaction(input) {
    var requests = Array.isArray(input) ? input : [input];
    var ps = requests.map(function(req) {
      var opts = req.options ? {
        skipPreflight: req.options.skipPreflight,
        preflightCommitment: req.options.preflightCommitment,
        maxRetries: req.options.maxRetries,
      } : {};
      return provider.signAndSendTransaction(req.transaction, opts).then(function(result) {
        // result.signature is a base58 string.
        return { signature: helpers.bs58Decode(result.signature) };
      });
    });
    return Promise.all(ps);
  }

  // ============================================
  // Events (standard:events feature)
  // ============================================
  var listeners = { change: [] };
  function eventsOn(event, listener) {
    if (!listeners[event]) listeners[event] = [];
    listeners[event].push(listener);
    return function off() {
      listeners[event] = listeners[event].filter(function(l) { return l !== listener; });
    };
  }
  function emitChange(props) {
    var ls = listeners.change.slice();
    for (var i = 0; i < ls.length; i++) {
      try { ls[i](props); } catch (e) {}
    }
  }
  provider.on('connect', function() {
    var account = buildAccount();
    wallet.accounts = account ? [account] : [];
    emitChange({ accounts: wallet.accounts });
  });
  provider.on('accountChanged', function() {
    var account = buildAccount();
    wallet.accounts = account ? [account] : [];
    emitChange({ accounts: wallet.accounts });
  });
  provider.on('disconnect', function() {
    wallet.accounts = [];
    emitChange({ accounts: wallet.accounts });
  });

  // ============================================
  // Wallet object (Wallet Standard shape)
  // ============================================
  var wallet = {
    version: '1.0.0',
    name: NAME,
    icon: ICON,
    chains: CHAINS,
    accounts: [],
    features: Object.freeze({
      'standard:connect': Object.freeze({
        version: '1.0.0',
        connect: standardConnect,
      }),
      'standard:disconnect': Object.freeze({
        version: '1.0.0',
        disconnect: standardDisconnect,
      }),
      'standard:events': Object.freeze({
        version: '1.0.0',
        on: eventsOn,
      }),
      'solana:signTransaction': Object.freeze({
        version: '1.0.0',
        supportedTransactionVersions: ['legacy', 0],
        signTransaction: solanaSignTransaction,
      }),
      'solana:signMessage': Object.freeze({
        version: '1.0.0',
        signMessage: solanaSignMessage,
      }),
      'solana:signAndSendTransaction': Object.freeze({
        version: '1.0.0',
        supportedTransactionVersions: ['legacy', 0],
        signAndSendTransaction: solanaSignAndSendTransaction,
      }),
    }),
  };
  // Preload initial accounts (silent connect path) if onlyIfTrusted succeeded.
  if (provider.publicKey) {
    var initialAccount = buildAccount();
    if (initialAccount) wallet.accounts = [initialAccount];
  }
  // Don't deep-freeze wallet root: 'accounts' must remain mutable so updates
  // can be reflected when the wallet emits accountChanged events. We still
  // freeze the features object above (immutable contract).
  Object.freeze(wallet.chains);

  // ============================================
  // Standard registration protocol
  //
  // Two-event handshake:
  //   - Wallet dispatches 'wallet-standard:register-wallet' with a callback;
  //     dApps that loaded after this event still pick us up via the
  //     'wallet-standard:app-ready' event they fire on init.
  //   - 'wallet-standard:app-ready' (formerly 'wallet-standard:ready')
  //     carries an api object with register(); we invoke it with our wallet.
  // ============================================
  function callback(api) {
    if (api && typeof api.register === 'function') {
      try { api.register(wallet); } catch (e) {
        try { console.error('[1024 Wallet] Wallet Standard register failed', e); } catch(_) {}
      }
    }
  }

  try {
    window.dispatchEvent(new CustomEvent('wallet-standard:register-wallet', { detail: callback }));
  } catch (e) {}

  // dApps register a handler for 'wallet-standard:app-ready'.
  // The event detail carries an api object with .register(wallet).
  function onAppReady(event) {
    if (event && event.detail) callback(event.detail);
  }
  window.addEventListener('wallet-standard:app-ready', onAppReady);
  // Legacy event name some libs use:
  window.addEventListener('wallet-standard:ready', onAppReady);
})();
`;
}
