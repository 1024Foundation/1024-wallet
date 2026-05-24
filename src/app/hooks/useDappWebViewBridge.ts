/**
 * useDappWebViewBridge
 *
 * Shared WebView bridge for the DApp browser screens (`DappBrowserScreen`
 * and `EXBrowserScreen`). Returns:
 *
 *   - `injectedScript`     – the full inject payload to pass into
 *                            `<WebView injectedJavaScriptBeforeContentLoaded={...} />`.
 *   - `handleMessage(e)`   – the WebView `onMessage` handler. Parses RPC envelopes,
 *                            invokes the EVM / SVM router, then `injectJavaScript`s
 *                            the response back.
 *   - `postChainChanged`   – push EIP-1193 `chainChanged` to the dApp.
 *   - `postAccountsChanged`– push EIP-1193 `accountsChanged` to the dApp.
 *   - `postSolanaAccountChanged` – push Wallet Standard accountChanged.
 *   - `postDisconnect`     – push EIP-1193 `disconnect` + matching SVM event.
 *
 * Caller passes a `webViewRef`, the current navigation URL, and (optionally)
 * the document title and favicon URL captured from the WebView. Everything
 * else (active accounts, last EVM/SVM chain, dApp request store) is read
 * from Zustand stores so this hook stays declarative and re-runs naturally
 * when state changes.
 */

import { useCallback, useEffect, useMemo, useRef } from 'react';
import type WebView from 'react-native-webview';
import type { WebViewMessageEvent } from 'react-native-webview';

import { useAccountStore } from '../store/accountStore';
import { useDappRequestStore } from '../store/dappRequestStore';
import { useNetworkStore } from '../store/networkStore';

import {
  getInjectedScript,
  type InjectedInitState,
  type SvmClusterId,
} from '@core/browser';
import { browserManager } from '@core/browser';
import type { RouterContext } from '@core/browser/requestRouter';
import {
  routeEvmRequest,
  routeSvmRequest,
} from '@core/browser/requestRouter';
import { chainManager } from '@core/chains';
import type { EVMChainConfig } from '@core/chains/types';

// ============================================
// Types
// ============================================

export interface UseDappWebViewBridgeParams {
  webViewRef: React.RefObject<WebView | null>;
  /** Current navigation URL (raw, including path/query). */
  currentUrl: string;
  /** Optional WebView title (used in the approval modal). */
  title?: string;
  /** Optional favicon URL (used in the approval modal). */
  favicon?: string;
}

export interface UseDappWebViewBridgeResult {
  injectedScript: string;
  handleMessage: (event: WebViewMessageEvent) => void;
  postChainChanged: (chainIdHex: string) => void;
  postAccountsChanged: (accounts: string[]) => void;
  postSolanaAccountChanged: (publicKey: string | null, cluster: string) => void;
  postDisconnect: (family: 'evm' | 'svm') => void;
}

// ============================================
// Helpers
// ============================================

function clusterIdToWalletStandard(svmChainId: string): SvmClusterId {
  if (svmChainId.startsWith('1024:')) return '1024chain';
  if (svmChainId === 'solana:devnet') return 'devnet';
  return 'mainnet';
}

function safeOrigin(url: string): string {
  try {
    return new URL(url).origin;
  } catch {
    return url;
  }
}

// ============================================
// Hook
// ============================================

export function useDappWebViewBridge(params: UseDappWebViewBridgeParams): UseDappWebViewBridgeResult {
  const { webViewRef, currentUrl, title, favicon } = params;

  // Subscribe to relevant state slices so injects update on chain / account
  // changes without a manual remount of the WebView.
  const lastEvmChainId = useNetworkStore(s => s.lastEvmChainId);
  const lastSvmChainId = useNetworkStore(s => s.lastSvmChainId);
  const setLastEvmChainId = useNetworkStore(s => s.setLastEvmChainId);
  const activeEVMAccount = useAccountStore(s => s.activeEVMAccount);
  const activeSVMAccount = useAccountStore(s => s.activeSVMAccount);

  // Snapshot-only mirror of currentUrl/title/favicon for the message handler.
  // The handler is debounced via useCallback so message latency stays low —
  // we always read the latest snapshot via a ref instead of re-creating the
  // callback every render.
  const snapshotRef = useRef({ currentUrl, title, favicon });
  snapshotRef.current = { currentUrl, title, favicon };

  // ----- Inject script -----
  const injectedScript = useMemo(() => {
    const origin = safeOrigin(currentUrl);
    const evmChain = chainManager.getChain(lastEvmChainId) as EVMChainConfig | undefined;
    const evmChainIdHex = evmChain ? `0x${evmChain.chainId.toString(16)}` : '0x1';

    const evmConnected = browserManager.isSiteConnected(origin, 'evm');
    const svmConnected = browserManager.isSiteConnected(origin, 'svm');

    const evmAddress = activeEVMAccount?.address?.toLowerCase();
    const svmAddress = activeSVMAccount?.address;

    const state: InjectedInitState = {
      evmChainIdHex,
      evmAccounts: evmConnected && evmAddress ? [evmAddress] : [],
      svmAccounts: svmConnected && svmAddress ? [svmAddress] : [],
      svmCluster: clusterIdToWalletStandard(lastSvmChainId),
      connectedOrigin: (evmConnected || svmConnected) ? origin : null,
      hasEvmAccount: !!evmAddress,
      hasSvmAccount: !!svmAddress,
    };
    return getInjectedScript(state);
  }, [currentUrl, lastEvmChainId, lastSvmChainId, activeEVMAccount, activeSVMAccount]);

  // ----- Outbound injection helpers -----
  const injectJs = useCallback((script: string) => {
    webViewRef.current?.injectJavaScript(`${script}\ntrue;`);
  }, [webViewRef]);

  const postChainChanged = useCallback((chainIdHex: string) => {
    injectJs(`if (window.ethereum && window.ethereum._handleChainChanged) { window.ethereum._handleChainChanged(${JSON.stringify(chainIdHex)}); }`);
  }, [injectJs]);

  const postAccountsChanged = useCallback((accounts: string[]) => {
    injectJs(`if (window.ethereum && window.ethereum._handleAccountsChanged) { window.ethereum._handleAccountsChanged(${JSON.stringify(accounts)}); }`);
  }, [injectJs]);

  const postSolanaAccountChanged = useCallback((publicKey: string | null, cluster: string) => {
    const payload = JSON.stringify({ publicKey, cluster });
    injectJs(`window.dispatchEvent(new MessageEvent('message', { data: JSON.stringify({ type: 'SOLANA_ACCOUNT_CHANGED', payload: ${payload} }) }));`);
  }, [injectJs]);

  const postDisconnect = useCallback((family: 'evm' | 'svm') => {
    if (family === 'evm') {
      injectJs(`if (window.ethereum && window.ethereum._handleDisconnect) { window.ethereum._handleDisconnect(); }`);
    } else {
      injectJs(`window.dispatchEvent(new MessageEvent('message', { data: JSON.stringify({ type: 'SOLANA_DISCONNECT' }) }));`);
    }
  }, [injectJs]);

  // ----- Response helpers -----
  const sendEvmResult = useCallback((id: number, result: unknown) => {
    injectJs(`if (window.ethereum && window.ethereum._handleRpcResponse) { window.ethereum._handleRpcResponse(${JSON.stringify({ id, result })}); }`);
  }, [injectJs]);

  const sendEvmError = useCallback((id: number, error: { code: number; message: string; data?: unknown }) => {
    injectJs(`if (window.ethereum && window.ethereum._handleRpcResponse) { window.ethereum._handleRpcResponse(${JSON.stringify({ id, error })}); }`);
  }, [injectJs]);

  const sendSvmResult = useCallback((id: number, result: unknown) => {
    injectJs(`if (window.solana && window.solana._handleRpcResponse) { window.solana._handleRpcResponse(${JSON.stringify({ id, result })}); }`);
  }, [injectJs]);

  const sendSvmError = useCallback((id: number, error: { code: number; message: string }) => {
    injectJs(`if (window.solana && window.solana._handleRpcResponse) { window.solana._handleRpcResponse(${JSON.stringify({ id, error })}); }`);
  }, [injectJs]);

  // ----- Router context -----
  // Built inside handleMessage so it always reads the freshest store snapshot.
  const buildContext = useCallback((): RouterContext => {
    const snap = snapshotRef.current;
    return {
      origin: safeOrigin(snap.currentUrl),
      title: snap.title,
      favicon: snap.favicon,
      evmChainId: useNetworkStore.getState().lastEvmChainId,
      svmChainId: useNetworkStore.getState().lastSvmChainId,
      evmAccounts: (() => {
        const addr = useAccountStore.getState().activeEVMAccount?.address?.toLowerCase();
        return addr ? [addr] : [];
      })(),
      svmAccount: useAccountStore.getState().activeSVMAccount?.address ?? null,
      emit: {
        chainChanged: postChainChanged,
        accountsChanged: postAccountsChanged,
        solanaAccountChanged: postSolanaAccountChanged,
        disconnect: postDisconnect,
      },
      setLastEvmChainId,
    };
  }, [postChainChanged, postAccountsChanged, postSolanaAccountChanged, postDisconnect, setLastEvmChainId]);

  // ----- handleMessage -----
  const handleMessage = useCallback(async (event: WebViewMessageEvent) => {
    let envelope: { type?: string; payload?: { id?: number; method?: string; params?: unknown } };
    try {
      envelope = JSON.parse(event.nativeEvent.data);
    } catch {
      return; // not for us
    }
    if (!envelope || typeof envelope.type !== 'string') return;

    const ctx = buildContext();
    const payload = envelope.payload ?? {};
    const id = typeof payload.id === 'number' ? payload.id : -1;
    const method = typeof payload.method === 'string' ? payload.method : '';

    switch (envelope.type) {
      case 'INIT_REQUEST': {
        // The inject bootstrap pre-seeds state, but we still answer in case
        // the page reloads after the bootstrap ran. Idempotent.
        const evmChain = chainManager.getChain(ctx.evmChainId) as EVMChainConfig | undefined;
        const evmChainIdHex = evmChain ? `0x${evmChain.chainId.toString(16)}` : '0x1';
        injectJs(`if (window.ethereum && window.ethereum._handleInitResponse) { window.ethereum._handleInitResponse(${JSON.stringify({ chainId: evmChainIdHex, accounts: browserManager.isSiteConnected(ctx.origin, 'evm') ? ctx.evmAccounts : [] })}); }`);
        return;
      }

      case 'SOLANA_INIT_REQUEST': {
        const trusted = browserManager.isSiteConnected(ctx.origin, 'svm');
        injectJs(`if (window.solana && window.solana._handleInitResponse) { window.solana._handleInitResponse(${JSON.stringify({ publicKey: trusted ? ctx.svmAccount : null, trusted, cluster: ctx.svmChainId })}); }`);
        return;
      }

      case 'RPC_REQUEST': {
        try {
          const result = await routeEvmRequest(method, payload.params as unknown[] | undefined, ctx);
          sendEvmResult(id, result);
        } catch (err) {
          const e = err as { code?: number; message?: string; data?: unknown };
          sendEvmError(id, { code: e.code ?? -32603, message: e.message ?? 'Unknown error', data: e.data });
        }
        return;
      }

      case 'SOLANA_RPC_REQUEST': {
        try {
          const result = await routeSvmRequest(method, payload.params as Record<string, unknown> | undefined, ctx);
          sendSvmResult(id, result);
        } catch (err) {
          const e = err as { code?: number; message?: string };
          sendSvmError(id, { code: e.code ?? -32603, message: e.message ?? 'Unknown error' });
        }
        return;
      }

      default:
        return;
    }
  }, [buildContext, injectJs, sendEvmResult, sendEvmError, sendSvmResult, sendSvmError]);

  // Cleanup pending request on WebView teardown so a dApp Promise doesn't
  // hang forever. The dApp will see a `4900 Disconnected` error.
  useEffect(() => {
    return () => {
      useDappRequestStore.getState().clear();
    };
  }, []);

  return {
    injectedScript,
    handleMessage,
    postChainChanged,
    postAccountsChanged,
    postSolanaAccountChanged,
    postDisconnect,
  };
}
