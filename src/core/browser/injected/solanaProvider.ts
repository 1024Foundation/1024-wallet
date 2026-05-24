/**
 * Solana Provider Script — Phantom-compatible `window.solana` for the
 * 1024 Wallet in-app DApp browser.
 *
 * Hard contracts (per the task spec):
 *   - `is1024: true` flag, optional `isWalletStandard: true`.
 *   - NO `isPhantom: true` (anti-spoof).
 *   - `connect({ onlyIfTrusted })`, `disconnect`, `signMessage(msg, display)`,
 *     `signTransaction(tx)`, `signAllTransactions(txs)`, `signAndSendTransaction(tx, opts)`.
 *   - `publicKey` returns `{ toBase58(), toBytes() }` shim implemented in JS
 *     (no in-page Solana web3 lib bundled).
 *   - Transaction bytes go over the bridge as base64.
 *   - Provider object is deep-frozen; `window.solana` is installed via
 *     `Object.defineProperty({ writable: false, configurable: false })`.
 *   - Runs only in the top-most window.
 *
 * The provider exposes its raw `connect`/`disconnect`/`signMessage`/`signTransaction`
 * / `signAndSendTransaction` functions on a hidden `__w1024SOL` global so the
 * Wallet Standard feature objects can reuse the same implementation.
 */
export const SOLANA_PROVIDER_SCRIPT = `
(function() {
  'use strict';

  if (window.top !== window.self) return;
  if (window.solana && window.solana.is1024) return;

  var lock = window.__w1024Lock;

  // ============================================
  // base58 codec (used for publicKey.toBytes/fromBytes round-trip)
  // ============================================
  var BASE58_ALPHABET = '123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz';
  function bs58Decode(str) {
    var bytes = [0];
    for (var i = 0; i < str.length; i++) {
      var value = BASE58_ALPHABET.indexOf(str[i]);
      if (value < 0) throw new Error('Invalid base58 character');
      var carry = value;
      for (var j = 0; j < bytes.length; j++) {
        carry += bytes[j] * 58;
        bytes[j] = carry & 0xff;
        carry >>= 8;
      }
      while (carry > 0) {
        bytes.push(carry & 0xff);
        carry >>= 8;
      }
    }
    for (var k = 0; k < str.length && str[k] === '1'; k++) {
      bytes.push(0);
    }
    return new Uint8Array(bytes.reverse());
  }

  function bs58Encode(buf) {
    if (!(buf instanceof Uint8Array)) buf = new Uint8Array(buf);
    var digits = [0];
    for (var i = 0; i < buf.length; i++) {
      var carry = buf[i];
      for (var j = 0; j < digits.length; j++) {
        carry += digits[j] << 8;
        digits[j] = carry % 58;
        carry = (carry / 58) | 0;
      }
      while (carry > 0) {
        digits.push(carry % 58);
        carry = (carry / 58) | 0;
      }
    }
    var out = '';
    for (var k = 0; k < buf.length && buf[k] === 0; k++) out += '1';
    for (var m = digits.length - 1; m >= 0; m--) out += BASE58_ALPHABET[digits[m]];
    return out;
  }

  function bytesToBase64(bytes) {
    var binary = '';
    var arr = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
    for (var i = 0; i < arr.length; i++) binary += String.fromCharCode(arr[i]);
    return btoa(binary);
  }

  function base64ToBytes(b64) {
    var binary = atob(b64);
    var out = new Uint8Array(binary.length);
    for (var i = 0; i < binary.length; i++) out[i] = binary.charCodeAt(i);
    return out;
  }

  // ============================================
  // PublicKey shim (Phantom + Wallet Standard compatibility)
  // ============================================
  function makePublicKey(base58) {
    if (!base58) return null;
    var bytes;
    return {
      toBase58: function() { return base58; },
      toString: function() { return base58; },
      toBytes: function() {
        if (!bytes) bytes = bs58Decode(base58);
        return bytes;
      },
      equals: function(other) {
        if (!other) return false;
        var s = typeof other.toBase58 === 'function' ? other.toBase58() : String(other);
        return s === base58;
      },
    };
  }

  function EventEmitter() {
    this._events = Object.create(null);
  }
  EventEmitter.prototype.on = function(event, listener) {
    if (!this._events[event]) this._events[event] = [];
    this._events[event].push(listener);
    return this;
  };
  EventEmitter.prototype.addListener = EventEmitter.prototype.on;
  EventEmitter.prototype.off = function(event, listener) {
    if (this._events[event]) {
      this._events[event] = this._events[event].filter(function(l) { return l !== listener; });
    }
    return this;
  };
  EventEmitter.prototype.removeListener = EventEmitter.prototype.off;
  EventEmitter.prototype.removeAllListeners = function(event) {
    if (event) delete this._events[event]; else this._events = Object.create(null);
    return this;
  };
  EventEmitter.prototype.emit = function(event) {
    var args = Array.prototype.slice.call(arguments, 1);
    var ls = this._events[event];
    if (!ls) return false;
    for (var i = 0; i < ls.length; i++) {
      try { ls[i].apply(this, args); } catch (e) {
        try { console.error('[1024 Wallet]', e); } catch (_) {}
      }
    }
    return true;
  };

  function serializeTransaction(tx) {
    // Wallet Standard / Phantom both pass either:
    //   - a VersionedTransaction-like object with .serialize()
    //   - a legacy Transaction-like object with .serialize()
    //   - a raw Uint8Array of pre-serialized tx bytes.
    if (tx && typeof tx.serialize === 'function') {
      var serialized = tx.serialize();
      return bytesToBase64(serialized);
    }
    if (tx instanceof Uint8Array) {
      return bytesToBase64(tx);
    }
    if (tx && tx.serializeMessage) {
      // Legacy partial sign fallback — pass the message bytes if no serialize.
      return bytesToBase64(tx.serializeMessage());
    }
    throw new Error('Invalid transaction object');
  }

  function deserializeIntoTx(originalTx, signedBytes) {
    // Phantom contract: return a *new* tx mirroring the input, with signatures set.
    // We mutate the original where possible to keep references, and fall back
    // to the raw bytes if the object is opaque.
    var bytes = base64ToBytes(signedBytes);
    if (originalTx && typeof originalTx.addSignature === 'function' && originalTx.signatures) {
      // Legacy Transaction: signatures map is at originalTx.signatures
      // We re-parse minimally by trusting the bytes the wallet returned.
      try { originalTx.serialize = function() { return bytes; }; } catch (e) {}
      return originalTx;
    }
    if (originalTx && typeof originalTx.serialize === 'function') {
      try { originalTx.serialize = function() { return bytes; }; } catch (e) {}
      return originalTx;
    }
    return bytes;
  }

  // ============================================
  // Solana Provider instance
  // ============================================
  function makeProvider() {
    var provider = new EventEmitter();
    provider.is1024 = true;
    provider.isWalletStandard = true;
    // Deliberately do NOT set isPhantom — task spec forbids spoofing.

    provider._publicKey = null;
    provider._isConnected = false;
    provider._requestId = 0;
    provider._pendingRequests = new Map();
    provider._currentCluster = 'mainnet';

    provider.__defineGetter__('publicKey', function() { return provider._publicKey; });
    provider.__defineGetter__('isConnected', function() { return provider._isConnected; });

    function rpcCall(method, params) {
      return new Promise(function(resolve, reject) {
        var id = ++provider._requestId;
        provider._pendingRequests.set(id, { resolve: resolve, reject: reject });
        provider._postMessage({ type: 'SOLANA_RPC_REQUEST', payload: { id: id, method: method, params: params } });
        setTimeout(function() {
          if (provider._pendingRequests.has(id)) {
            provider._pendingRequests.delete(id);
            reject({ code: -32603, message: 'Request timeout' });
          }
        }, 60000);
      });
    }

    provider.connect = function(options) {
      var opts = options || {};
      return rpcCall('connect', { onlyIfTrusted: !!opts.onlyIfTrusted })
        .then(function(result) {
          if (result && result.publicKey) {
            provider._publicKey = makePublicKey(result.publicKey);
            provider._isConnected = true;
            if (result.cluster) provider._currentCluster = result.cluster;
            provider.emit('connect', provider._publicKey);
            return { publicKey: provider._publicKey };
          }
          throw { code: 4001, message: 'User rejected the request' };
        });
    };

    provider.disconnect = function() {
      return rpcCall('disconnect', {}).then(function() {
        var wasConnected = provider._isConnected;
        provider._isConnected = false;
        provider._publicKey = null;
        if (wasConnected) provider.emit('disconnect');
      });
    };

    provider.signMessage = function(message, display) {
      if (!provider._isConnected) {
        return Promise.reject({ code: 4900, message: 'Wallet not connected' });
      }
      var bytes;
      if (typeof message === 'string') {
        bytes = new TextEncoder().encode(message);
      } else if (message instanceof Uint8Array) {
        bytes = message;
      } else if (Array.isArray(message)) {
        bytes = new Uint8Array(message);
      } else {
        return Promise.reject({ code: -32600, message: 'Invalid message' });
      }
      return rpcCall('signMessage', {
        message: bytesToBase64(bytes),
        display: display === 'hex' ? 'hex' : 'utf8',
      }).then(function(result) {
        // Phantom returns { signature: Uint8Array, publicKey: PublicKey }.
        var sigBytes = base64ToBytes(result.signature);
        return {
          signature: sigBytes,
          publicKey: provider._publicKey,
        };
      });
    };

    provider.signTransaction = function(tx) {
      if (!provider._isConnected) {
        return Promise.reject({ code: 4900, message: 'Wallet not connected' });
      }
      var serialized = serializeTransaction(tx);
      return rpcCall('signTransaction', { transaction: serialized })
        .then(function(result) {
          return deserializeIntoTx(tx, result.signedTransaction);
        });
    };

    provider.signAllTransactions = function(txs) {
      if (!provider._isConnected) {
        return Promise.reject({ code: 4900, message: 'Wallet not connected' });
      }
      if (!Array.isArray(txs)) {
        return Promise.reject({ code: -32600, message: 'Expected an array of transactions' });
      }
      var serialized = txs.map(serializeTransaction);
      return rpcCall('signAllTransactions', { transactions: serialized })
        .then(function(result) {
          var signedBytes = result.signedTransactions || [];
          return txs.map(function(t, i) {
            return deserializeIntoTx(t, signedBytes[i]);
          });
        });
    };

    provider.signAndSendTransaction = function(tx, opts) {
      if (!provider._isConnected) {
        return Promise.reject({ code: 4900, message: 'Wallet not connected' });
      }
      var serialized = serializeTransaction(tx);
      return rpcCall('signAndSendTransaction', { transaction: serialized, options: opts || {} })
        .then(function(result) {
          return { signature: result.signature, publicKey: provider._publicKey };
        });
    };

    provider._postMessage = function(message) {
      if (window.ReactNativeWebView) {
        try { window.ReactNativeWebView.postMessage(JSON.stringify(message)); } catch (e) {}
      }
    };

    provider._handleMessage = function(event) {
      var data = event && event.data;
      if (typeof data === 'string') {
        try { data = JSON.parse(data); } catch (e) { return; }
      }
      if (!data || !data.type) return;
      switch (data.type) {
        case 'SOLANA_INIT_RESPONSE': provider._handleInitResponse(data.payload); break;
        case 'SOLANA_RPC_RESPONSE':  provider._handleRpcResponse(data.payload);  break;
        case 'SOLANA_ACCOUNT_CHANGED': provider._handleAccountChanged(data.payload); break;
        case 'SOLANA_DISCONNECT':    provider._handleDisconnect(); break;
        default: break;
      }
    };

    provider._handleInitResponse = function(payload) {
      if (!payload) return;
      if (payload.publicKey) {
        provider._publicKey = makePublicKey(payload.publicKey);
        // For onlyIfTrusted: only mark connected if the bridge says so.
        if (payload.trusted) {
          provider._isConnected = true;
          if (payload.cluster) provider._currentCluster = payload.cluster;
        }
      }
    };

    provider._handleRpcResponse = function(payload) {
      if (!payload || typeof payload.id !== 'number') return;
      var pending = provider._pendingRequests.get(payload.id);
      if (!pending) return;
      provider._pendingRequests.delete(payload.id);
      if (payload.error) {
        var err = new Error(payload.error.message || 'Unknown error');
        err.code = payload.error.code || -32603;
        pending.reject(err);
      } else {
        pending.resolve(payload.result);
      }
    };

    provider._handleAccountChanged = function(payload) {
      if (payload && payload.publicKey) {
        provider._publicKey = makePublicKey(payload.publicKey);
        provider._isConnected = true;
        if (payload.cluster) provider._currentCluster = payload.cluster;
        provider.emit('accountChanged', provider._publicKey);
      } else {
        provider._publicKey = null;
        provider._isConnected = false;
        provider.emit('accountChanged', null);
      }
    };

    provider._handleDisconnect = function() {
      var wasConnected = provider._isConnected;
      provider._isConnected = false;
      provider._publicKey = null;
      if (wasConnected) provider.emit('disconnect');
    };

    window.addEventListener('message', provider._handleMessage);
    document.addEventListener('message', provider._handleMessage);

    lock.deepFreezeProvider(provider);
    return provider;
  }

  var svmProvider = makeProvider();

  // Hidden global used by the Wallet Standard feature wrappers
  // (NOT exposed via window.__w1024SVM directly to dApps in the lookup path —
  // it's only here as the implementation registry).
  window.__w1024SVM = svmProvider;
  window.__w1024SVMHelpers = Object.freeze({
    bytesToBase64: bytesToBase64,
    base64ToBytes: base64ToBytes,
    bs58Encode: bs58Encode,
    bs58Decode: bs58Decode,
    makePublicKey: makePublicKey,
  });

  lock.defineLocked(window, 'solana', svmProvider);
})();
`;
