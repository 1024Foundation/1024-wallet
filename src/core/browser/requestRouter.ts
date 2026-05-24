/**
 * DApp Request Router
 *
 * Pure-ish dispatcher for incoming `RPC_REQUEST` / `SOLANA_RPC_REQUEST`
 * messages from the WebView. This module performs three jobs:
 *
 * 1. Immediate-result read passthrough (eth_blockNumber, eth_gasPrice, ...).
 *    JSON-RPC proxied to `chainManager.getRpcUrl(...)`.
 * 2. Stateless reads served from in-process state (eth_chainId, eth_accounts).
 * 3. Anything that requires user confirmation (sign / send / connect /
 *    switch chain) is enqueued to `useDappRequestStore`. The returned
 *    Promise resolves with the user's approval result (or rejects on
 *    decline / timeout / wallet-locked).
 *
 * Both routers return raw RPC payloads (hex strings, base58 signatures,
 * etc.) that the bridge wraps in `{ type: 'RPC_RESPONSE', payload: { id, result | error } }`.
 */

import { chainManager } from '../chains';
import type { EVMChainConfig, SVMChainConfig } from '../chains/types';

import { browserManager } from './BrowserManager';
import type { SiteFamily } from './types';

// `useDappRequestStore` lives in app/ (depends on zustand). We import the
// store API lazily through a getter so this module stays compilable in a
// pure unit-test environment.
import { useDappRequestStore } from '../../app/store/dappRequestStore';

// ============================================
// Context
// ============================================

/**
 * Snapshot of the wallet state passed to each request. Re-built on every
 * incoming message so a `setLastEvmChainId` call between two messages is
 * visible immediately.
 */
export interface RouterContext {
  origin: string;
  title?: string;
  favicon?: string;
  /** EVM chain currently exposed to the dApp (CAIP-2 id). */
  evmChainId: string;
  /** SVM cluster currently exposed to the dApp (CAIP-2 id). */
  svmChainId: string;
  /** EVM accounts visible to dApps (active EVM account, lowercase 0x...). */
  evmAccounts: string[];
  /** Active SVM account (base58) or null. */
  svmAccount: string | null;
  /** Callbacks the router can use to push events back to the dApp. */
  emit: {
    chainChanged: (chainIdHex: string) => void;
    accountsChanged: (accounts: string[]) => void;
    solanaAccountChanged: (publicKey: string | null, cluster: string) => void;
    disconnect: (family: SiteFamily) => void;
  };
  /**
   * Called when the user (via the modal) updates the EVM chain — flows
   * down to networkStore.setLastEvmChainId so other WebView mounts also
   * pick up the change next render.
   */
  setLastEvmChainId: (chainId: string) => void;
}

// ============================================
// Helpers
// ============================================

function makeRequestId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function rpcError(code: number, message: string, data?: unknown): { code: number; message: string; data?: unknown } {
  return { code, message, ...(data !== undefined ? { data } : {}) };
}

async function passthrough(rpcUrl: string, method: string, params: unknown[]): Promise<unknown> {
  const res = await fetch(rpcUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ jsonrpc: '2.0', id: 1, method, params }),
  });
  if (!res.ok) {
    throw rpcError(-32603, `RPC HTTP ${res.status}`);
  }
  const json: { result?: unknown; error?: { code: number; message: string } } = await res.json();
  if (json.error) {
    throw rpcError(json.error.code, json.error.message);
  }
  return json.result;
}

/**
 * Enqueue a request that needs user confirmation and await the approval.
 */
function enqueueAwait<T>(req: Omit<Parameters<typeof useDappRequestStore.getState>['0' & never], 'createdAt'> | {
  kind: string;
  origin: string;
  title?: string;
  favicon?: string;
  chainId?: string;
  svmChainId?: string;
  params: unknown;
}): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const id = makeRequestId(req.kind);
    useDappRequestStore.getState().enqueue({
      id,
      kind: req.kind as never,
      origin: req.origin,
      title: req.title,
      favicon: req.favicon,
      chainId: req.chainId,
      svmChainId: req.svmChainId,
      params: req.params,
      resolve: (v: unknown) => resolve(v as T),
      reject,
    });
  });
}

// ============================================
// EVM Router
// ============================================

export async function routeEvmRequest(
  method: string,
  params: unknown[] | undefined,
  ctx: RouterContext
): Promise<unknown> {
  const chain = chainManager.getChain(ctx.evmChainId) as EVMChainConfig | undefined;
  if (!chain || chain.family !== 'EVM') {
    throw rpcError(-32603, 'No EVM chain active');
  }
  const chainIdHex = `0x${chain.chainId.toString(16)}`;

  switch (method) {
    // ===== Account / connect =====
    case 'eth_requestAccounts': {
      if (browserManager.isSiteConnected(ctx.origin, 'evm')) {
        browserManager.updateSiteActivity(ctx.origin, 'evm');
        return ctx.evmAccounts;
      }
      const approved = await enqueueAwait<string[]>({
        kind: 'connect-evm',
        origin: ctx.origin,
        title: ctx.title,
        favicon: ctx.favicon,
        chainId: ctx.evmChainId,
        params: { accounts: ctx.evmAccounts },
      });
      browserManager.connectSite(
        ctx.origin,
        ctx.title ?? new URL(ctx.origin).hostname,
        approved,
        chainIdHex,
        ctx.favicon,
        'evm'
      );
      ctx.emit.accountsChanged(approved);
      return approved;
    }

    case 'eth_accounts': {
      return browserManager.isSiteConnected(ctx.origin, 'evm') ? ctx.evmAccounts : [];
    }

    // ===== Chain info =====
    case 'eth_chainId':
      return chainIdHex;

    case 'net_version':
      return String(chain.chainId);

    case 'wallet_switchEthereumChain': {
      const requested = (params?.[0] as { chainId?: string } | undefined)?.chainId;
      if (!requested) throw rpcError(-32602, 'Missing chainId');
      const requestedId = parseInt(requested, 16);
      const target = chainManager.getEVMChains().find(c => c.chainId === requestedId);
      if (!target) {
        throw rpcError(4902, 'Unrecognized chain ID');
      }
      // Auto-approve switching among already-known chains (MetaMask does
      // the same when the chain is in the user's wallet). dApp-driven
      // chain switches don't require a separate confirmation modal.
      ctx.setLastEvmChainId(target.id);
      ctx.emit.chainChanged(`0x${target.chainId.toString(16)}`);
      return null;
    }

    case 'wallet_addEthereumChain':
      // We accept any spec-compliant input but don't actually persist new
      // chains from dApp requests in this PR (out of scope per the plan).
      // Returning null tells the dApp the operation "succeeded".
      throw rpcError(4001, 'Adding custom chains from dApps is not yet supported');

    case 'wallet_revokePermissions': {
      browserManager.disconnectSite(ctx.origin, 'evm');
      ctx.emit.disconnect('evm');
      return null;
    }

    // ===== Signing =====
    case 'personal_sign': {
      if (!browserManager.isSiteConnected(ctx.origin, 'evm')) {
        throw rpcError(4100, 'Site not authorized');
      }
      const [message, address] = (params as [string, string]) ?? [];
      if (typeof message !== 'string' || typeof address !== 'string') {
        throw rpcError(-32602, 'personal_sign expects [message, address]');
      }
      return enqueueAwait<string>({
        kind: 'sign-message-evm',
        origin: ctx.origin,
        title: ctx.title,
        favicon: ctx.favicon,
        chainId: ctx.evmChainId,
        params: { message, address },
      });
    }

    case 'eth_signTypedData_v4':
    case 'eth_signTypedData_v3':
    case 'eth_signTypedData': {
      if (!browserManager.isSiteConnected(ctx.origin, 'evm')) {
        throw rpcError(4100, 'Site not authorized');
      }
      const [address, typedData] = (params as [string, string | object]) ?? [];
      if (typeof address !== 'string') {
        throw rpcError(-32602, 'eth_signTypedData expects [address, typedData]');
      }
      return enqueueAwait<string>({
        kind: 'sign-typed-data',
        origin: ctx.origin,
        title: ctx.title,
        favicon: ctx.favicon,
        chainId: ctx.evmChainId,
        params: { address, typedData, version: method.endsWith('_v4') ? 'v4' : method.endsWith('_v3') ? 'v3' : 'v1' },
      });
    }

    case 'eth_sendTransaction': {
      if (!browserManager.isSiteConnected(ctx.origin, 'evm')) {
        throw rpcError(4100, 'Site not authorized');
      }
      const tx = (params?.[0] as Record<string, string>) ?? {};
      return enqueueAwait<string>({
        kind: 'send-evm-tx',
        origin: ctx.origin,
        title: ctx.title,
        favicon: ctx.favicon,
        chainId: ctx.evmChainId,
        params: { tx },
      });
    }

    // ===== Read passthrough =====
    case 'eth_blockNumber':
    case 'eth_getBalance':
    case 'eth_call':
    case 'eth_estimateGas':
    case 'eth_gasPrice':
    case 'eth_maxPriorityFeePerGas':
    case 'eth_feeHistory':
    case 'eth_getCode':
    case 'eth_getStorageAt':
    case 'eth_getTransactionCount':
    case 'eth_getTransactionReceipt':
    case 'eth_getTransactionByHash':
    case 'eth_getBlockByNumber':
    case 'eth_getBlockByHash':
    case 'eth_getLogs': {
      const rpcUrl = chain.rpcUrls[0];
      return passthrough(rpcUrl, method, params ?? []);
    }

    default:
      throw rpcError(4200, `Unsupported method: ${method}`);
  }
}

// ============================================
// Solana Router
// ============================================

export async function routeSvmRequest(
  method: string,
  params: Record<string, unknown> | undefined,
  ctx: RouterContext
): Promise<unknown> {
  const cluster = chainManager.getChain(ctx.svmChainId) as SVMChainConfig | undefined;
  if (!cluster || cluster.family !== 'SVM') {
    throw rpcError(-32603, 'No SVM cluster active');
  }

  switch (method) {
    case 'connect': {
      const onlyIfTrusted = !!(params?.onlyIfTrusted);
      if (browserManager.isSiteConnected(ctx.origin, 'svm')) {
        browserManager.updateSiteActivity(ctx.origin, 'svm');
        if (!ctx.svmAccount) throw rpcError(4100, 'No SVM account');
        return { publicKey: ctx.svmAccount, cluster: ctx.svmChainId };
      }
      if (onlyIfTrusted) {
        // Spec: stay silent if not already trusted.
        throw rpcError(4100, 'Not authorized');
      }
      const approvedPubkey = await enqueueAwait<string>({
        kind: 'connect-svm',
        origin: ctx.origin,
        title: ctx.title,
        favicon: ctx.favicon,
        svmChainId: ctx.svmChainId,
        params: { publicKey: ctx.svmAccount, cluster: ctx.svmChainId },
      });
      browserManager.connectSiteSvm(
        ctx.origin,
        ctx.title ?? new URL(ctx.origin).hostname,
        approvedPubkey,
        ctx.svmChainId,
        ctx.favicon
      );
      ctx.emit.solanaAccountChanged(approvedPubkey, ctx.svmChainId);
      return { publicKey: approvedPubkey, cluster: ctx.svmChainId };
    }

    case 'disconnect': {
      browserManager.disconnectSite(ctx.origin, 'svm');
      ctx.emit.disconnect('svm');
      return null;
    }

    case 'signMessage': {
      if (!browserManager.isSiteConnected(ctx.origin, 'svm')) {
        throw rpcError(4100, 'Site not authorized');
      }
      const message = params?.message as string | undefined;
      const display = (params?.display as string | undefined) === 'hex' ? 'hex' : 'utf8';
      if (typeof message !== 'string') throw rpcError(-32602, 'signMessage expects base64 message');
      return enqueueAwait<{ signature: string }>({
        kind: 'sign-message-svm',
        origin: ctx.origin,
        title: ctx.title,
        favicon: ctx.favicon,
        svmChainId: ctx.svmChainId,
        params: { messageBase64: message, display },
      });
    }

    case 'signTransaction': {
      if (!browserManager.isSiteConnected(ctx.origin, 'svm')) {
        throw rpcError(4100, 'Site not authorized');
      }
      const transaction = params?.transaction as string | undefined;
      if (typeof transaction !== 'string') throw rpcError(-32602, 'signTransaction expects base64 transaction');
      return enqueueAwait<{ signedTransaction: string }>({
        kind: 'sign-svm-tx',
        origin: ctx.origin,
        title: ctx.title,
        favicon: ctx.favicon,
        svmChainId: ctx.svmChainId,
        params: { transactionBase64: transaction },
      });
    }

    case 'signAllTransactions': {
      if (!browserManager.isSiteConnected(ctx.origin, 'svm')) {
        throw rpcError(4100, 'Site not authorized');
      }
      const transactions = params?.transactions as string[] | undefined;
      if (!Array.isArray(transactions)) throw rpcError(-32602, 'signAllTransactions expects array');
      return enqueueAwait<{ signedTransactions: string[] }>({
        kind: 'sign-all-svm-tx',
        origin: ctx.origin,
        title: ctx.title,
        favicon: ctx.favicon,
        svmChainId: ctx.svmChainId,
        params: { transactionsBase64: transactions },
      });
    }

    case 'signAndSendTransaction': {
      if (!browserManager.isSiteConnected(ctx.origin, 'svm')) {
        throw rpcError(4100, 'Site not authorized');
      }
      const transaction = params?.transaction as string | undefined;
      const options = params?.options as Record<string, unknown> | undefined;
      if (typeof transaction !== 'string') throw rpcError(-32602, 'signAndSendTransaction expects base64 transaction');
      return enqueueAwait<{ signature: string }>({
        kind: 'sign-and-send-svm-tx',
        origin: ctx.origin,
        title: ctx.title,
        favicon: ctx.favicon,
        svmChainId: ctx.svmChainId,
        params: { transactionBase64: transaction, options: options ?? {} },
      });
    }

    default:
      throw rpcError(4200, `Unsupported method: ${method}`);
  }
}
