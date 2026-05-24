/**
 * EVM Provider Script — EIP-1193 compliant `window.ethereum` for the
 * 1024 Wallet in-app DApp browser.
 *
 * Hard contracts (per the task spec):
 *   - `is1024: true` and `is1024Wallet: true` flags.
 *   - NO `isMetaMask` (anti-spoof).
 *   - `request({ method, params })` covers personal_sign,
 *     eth_signTypedData_v4, eth_sendTransaction, wallet_switchEthereumChain,
 *     wallet_addEthereumChain, wallet_revokePermissions, plus the standard
 *     read methods.
 *   - `eth_sign` is rejected outright (deprecated, security risk).
 *   - Provider object is deep-frozen; `window.ethereum` is installed via
 *     `Object.defineProperty({ writable: false, configurable: false })`.
 *   - Runs only in the top-most window (no iframe injection).
 */
export const EVM_PROVIDER_SCRIPT = `
(function() {
  'use strict';

  // Top window guard — never expose providers to nested iframes.
  if (window.top !== window.self) return;
  if (window.ethereum && window.ethereum.is1024) return;

  var lock = window.__w1024Lock;

  function EventEmitter() {
    this._events = Object.create(null);
  }
  EventEmitter.prototype.on = function(event, listener) {
    if (!this._events[event]) this._events[event] = [];
    this._events[event].push(listener);
    return this;
  };
  EventEmitter.prototype.addListener = EventEmitter.prototype.on;
  EventEmitter.prototype.once = function(event, listener) {
    var self = this;
    var wrap = function() {
      self.removeListener(event, wrap);
      listener.apply(self, arguments);
    };
    return this.on(event, wrap);
  };
  EventEmitter.prototype.removeListener = function(event, listener) {
    if (this._events[event]) {
      this._events[event] = this._events[event].filter(function(l) { return l !== listener; });
    }
    return this;
  };
  EventEmitter.prototype.off = EventEmitter.prototype.removeListener;
  EventEmitter.prototype.removeAllListeners = function(event) {
    if (event) {
      delete this._events[event];
    } else {
      this._events = Object.create(null);
    }
    return this;
  };
  EventEmitter.prototype.emit = function(event) {
    var args = Array.prototype.slice.call(arguments, 1);
    var listeners = this._events[event];
    if (!listeners) return false;
    for (var i = 0; i < listeners.length; i++) {
      try { listeners[i].apply(this, args); } catch (e) {
        try { console.error('[1024 Wallet]', e); } catch (_) {}
      }
    }
    return true;
  };

  function makeProvider() {
    var provider = new EventEmitter();
    provider.is1024 = true;
    provider.is1024Wallet = true;
    // Deliberately do NOT set isMetaMask — task spec forbids spoofing.

    provider._chainId = null;
    provider._networkVersion = null;
    provider._accounts = [];
    provider._connected = false;
    provider._requestId = 0;
    provider._pendingRequests = new Map();

    provider.__defineGetter__('chainId', function() { return provider._chainId; });
    provider.__defineGetter__('networkVersion', function() { return provider._networkVersion; });
    provider.__defineGetter__('selectedAddress', function() { return provider._accounts[0] || null; });
    provider.__defineGetter__('isConnected', function() { return provider._connected; });

    provider.request = function(args) {
      if (!args || typeof args !== 'object') {
        return Promise.reject({ code: -32600, message: 'Invalid request: args object required' });
      }
      var method = args.method;
      var params = args.params;
      if (typeof method !== 'string') {
        return Promise.reject({ code: -32600, message: 'Invalid request: method must be a string' });
      }
      // Reject deprecated eth_sign outright — security risk, never honour.
      if (method === 'eth_sign') {
        return Promise.reject({ code: 4200, message: 'eth_sign is deprecated and not supported. Use personal_sign instead.' });
      }
      return new Promise(function(resolve, reject) {
        var id = ++provider._requestId;
        provider._pendingRequests.set(id, { resolve: resolve, reject: reject });
        provider._postMessage({ type: 'RPC_REQUEST', payload: { id: id, method: method, params: params } });
        setTimeout(function() {
          if (provider._pendingRequests.has(id)) {
            provider._pendingRequests.delete(id);
            reject({ code: -32603, message: 'Request timeout' });
          }
        }, 60000);
      });
    };

    // Legacy compatibility surface
    provider.send = function(methodOrPayload, paramsOrCallback) {
      if (typeof methodOrPayload === 'string') {
        return provider.request({ method: methodOrPayload, params: paramsOrCallback });
      }
      if (typeof paramsOrCallback === 'function') {
        provider.request(methodOrPayload)
          .then(function(result) { paramsOrCallback(null, { jsonrpc: '2.0', id: methodOrPayload.id, result: result }); })
          .catch(function(error) { paramsOrCallback(error); });
        return;
      }
      return provider.request(methodOrPayload);
    };
    provider.sendAsync = function(payload, callback) {
      provider.request(payload)
        .then(function(result) { callback(null, { jsonrpc: '2.0', id: payload.id, result: result }); })
        .catch(function(error) { callback(error); });
    };
    provider.enable = function() { return provider.request({ method: 'eth_requestAccounts' }); };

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
        case 'INIT_RESPONSE': provider._handleInitResponse(data.payload); break;
        case 'RPC_RESPONSE':  provider._handleRpcResponse(data.payload);  break;
        case 'ACCOUNTS_CHANGED': provider._handleAccountsChanged(data.payload); break;
        case 'CHAIN_CHANGED': provider._handleChainChanged(data.payload); break;
        case 'DISCONNECT':    provider._handleDisconnect(); break;
        default: break;
      }
    };

    provider._handleInitResponse = function(payload) {
      if (!payload) return;
      provider._chainId = payload.chainId || null;
      provider._networkVersion = provider._chainId ? String(parseInt(provider._chainId, 16)) : null;
      provider._accounts = Array.isArray(payload.accounts) ? payload.accounts : [];
      var wasConnected = provider._connected;
      provider._connected = true;
      if (!wasConnected) {
        provider.emit('connect', { chainId: provider._chainId });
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
        err.data = payload.error.data;
        pending.reject(err);
      } else {
        pending.resolve(payload.result);
      }
    };

    provider._handleAccountsChanged = function(accounts) {
      provider._accounts = Array.isArray(accounts) ? accounts : [];
      provider.emit('accountsChanged', provider._accounts);
    };

    provider._handleChainChanged = function(chainId) {
      if (!chainId || provider._chainId === chainId) return;
      provider._chainId = chainId;
      provider._networkVersion = String(parseInt(chainId, 16));
      provider.emit('chainChanged', chainId);
    };

    provider._handleDisconnect = function() {
      provider._connected = false;
      provider._accounts = [];
      provider.emit('disconnect', { code: 4900, message: 'Disconnected' });
      provider.emit('accountsChanged', []);
    };

    window.addEventListener('message', provider._handleMessage);
    document.addEventListener('message', provider._handleMessage);

    lock.deepFreezeProvider(provider);
    return provider;
  }

  var evmProvider = makeProvider();
  window.__w1024EVM = evmProvider;
  lock.defineLocked(window, 'ethereum', evmProvider);

  // Legacy compat — some older libraries listen for this event before EIP-6963.
  try { window.dispatchEvent(new Event('ethereum#initialized')); } catch (e) {}
})();
`;
