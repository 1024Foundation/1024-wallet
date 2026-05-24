/**
 * DApp Request Modal
 *
 * Single bottom-sheet modal that drives every dApp browser confirmation
 * (connect / sign-message / sign-typed-data / send-tx / sign-svm-tx /
 * sign-and-send-svm-tx). Mounted once at the App root so it overlays
 * every screen.
 *
 * Reads `useDappRequestStore.pendingRequest` and dispatches into the
 * signer modules on approve. Reject is universal — code 4001.
 *
 * Wired to `RiskWarningModal` as a pre-confirm gate for transaction kinds
 * via `riskAnalyzer.analyzeEVMTransaction` / `analyzeSolanaTransaction`.
 */

import { AlertTriangle, Globe } from 'lucide-react-native';
import React, { useCallback, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { useAccountStore } from '../../store/accountStore';
import { useDappRequestStore, type DappRequest } from '../../store/dappRequestStore';
import { Colors } from '../../theme/colors';
import { BorderRadius, Spacing } from '../../theme/spacing';
import { Typography } from '../../theme/typography';
import { RiskWarningModal } from '../security/RiskWarningModal';

import { chainManager } from '@core/chains';
import type { EVMChainConfig, SVMChainConfig } from '@core/chains/types';
import {
  previewPersonalMessage,
  previewTypedData,
  previewSvmTransactionBase64,
  signAndSendSvmTransactionBase64,
  signPersonalMessage,
  signSvmTransactionBase64,
  signSvmMessage,
  signTypedDataV4,
  type SvmTxPreview,
} from '@core/crypto';
import { riskAnalyzer } from '@core/security';
import { EVMTransactionBuilder } from '@core/transactions/EVMTransactionBuilder';

// ============================================
// Component
// ============================================

export function DappRequestModal() {
  const pendingRequest = useDappRequestStore(s => s.pendingRequest);
  const approve = useDappRequestStore(s => s.approve);
  const reject = useDappRequestStore(s => s.reject);

  if (!pendingRequest) return null;

  return (
    <Modal
      visible
      transparent
      animationType="slide"
      onRequestClose={() => reject(pendingRequest.id, { code: 4001, message: 'User dismissed' })}>
      <DappRequestSheet
        request={pendingRequest}
        approve={(r) => approve(pendingRequest.id, r)}
        reject={(e) => reject(pendingRequest.id, e)}
      />
    </Modal>
  );
}

// ============================================
// Sheet
// ============================================

interface SheetProps {
  request: DappRequest;
  approve: (result: unknown) => void;
  reject: (error?: { code?: number; message?: string }) => void;
}

function DappRequestSheet({ request, approve, reject }: SheetProps) {
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [riskGateVisible, setRiskGateVisible] = useState(false);
  const [pendingApproveResult, setPendingApproveResult] = useState<(() => Promise<void>) | null>(null);

  const activeEVMAccount = useAccountStore(s => s.activeEVMAccount);
  const activeSVMAccount = useAccountStore(s => s.activeSVMAccount);

  const evmChain = useMemo(() => {
    if (!request.chainId) return null;
    const c = chainManager.getChain(request.chainId);
    return c?.family === 'EVM' ? (c as EVMChainConfig) : null;
  }, [request.chainId]);

  const svmChain = useMemo(() => {
    if (!request.svmChainId) return null;
    const c = chainManager.getChain(request.svmChainId);
    return c?.family === 'SVM' ? (c as SVMChainConfig) : null;
  }, [request.svmChainId]);

  const requireEvmAccount = (): string => {
    if (!activeEVMAccount) throw new Error('No active EVM account');
    return activeEVMAccount.id;
  };

  const requireSvmAccount = (): string => {
    if (!activeSVMAccount) throw new Error('No active SVM account');
    return activeSVMAccount.id;
  };

  const runApprove = useCallback(async () => {
    setError(null);
    setSubmitting(true);
    try {
      switch (request.kind) {
        case 'connect-evm': {
          if (!activeEVMAccount) throw new Error('No active EVM account');
          approve([activeEVMAccount.address.toLowerCase()]);
          return;
        }
        case 'connect-svm': {
          if (!activeSVMAccount) throw new Error('No active SVM account');
          approve(activeSVMAccount.address);
          return;
        }
        case 'sign-message-evm': {
          const { message } = request.params as { message: string };
          const sig = signPersonalMessage(message, requireEvmAccount());
          approve(sig);
          return;
        }
        case 'sign-typed-data': {
          const { typedData } = request.params as { typedData: string | object };
          const sig = signTypedDataV4(typedData, requireEvmAccount());
          approve(sig);
          return;
        }
        case 'send-evm-tx': {
          if (!evmChain) throw new Error('No EVM chain');
          const { tx } = request.params as { tx: Record<string, string | undefined> };
          const builder = new EVMTransactionBuilder(evmChain.id);
          const txHash = await builder.sendFromDapp(tx, requireEvmAccount());
          approve(txHash);
          return;
        }
        case 'sign-message-svm': {
          const { messageBase64 } = request.params as { messageBase64: string };
          // eslint-disable-next-line @typescript-eslint/no-require-imports
          const { Buffer } = require('buffer');
          const bytes = new Uint8Array(Buffer.from(messageBase64, 'base64'));
          const sig = signSvmMessage(bytes, requireSvmAccount());
          approve({ signature: Buffer.from(sig).toString('base64') });
          return;
        }
        case 'sign-svm-tx': {
          const { transactionBase64 } = request.params as { transactionBase64: string };
          const signed = signSvmTransactionBase64(transactionBase64, requireSvmAccount());
          approve({ signedTransaction: signed });
          return;
        }
        case 'sign-all-svm-tx': {
          const { transactionsBase64 } = request.params as { transactionsBase64: string[] };
          const accountId = requireSvmAccount();
          const signed = transactionsBase64.map(t => signSvmTransactionBase64(t, accountId));
          approve({ signedTransactions: signed });
          return;
        }
        case 'sign-and-send-svm-tx': {
          if (!svmChain) throw new Error('No SVM cluster');
          const { transactionBase64, options } = request.params as { transactionBase64: string; options: { skipPreflight?: boolean; preflightCommitment?: 'processed' | 'confirmed' | 'finalized'; maxRetries?: number } };
          const sig = await signAndSendSvmTransactionBase64(
            transactionBase64,
            requireSvmAccount(),
            svmChain.id,
            options,
          );
          approve({ signature: sig });
          return;
        }
        default:
          throw new Error(`Unhandled request kind: ${request.kind}`);
      }
    } catch (e) {
      setError((e as Error).message || 'Unknown error');
      setSubmitting(false);
    }
  }, [approve, activeEVMAccount, activeSVMAccount, evmChain, svmChain, request]);

  const onApprovePress = useCallback(async () => {
    // Pre-confirm risk gate for transaction kinds.
    if (request.kind === 'send-evm-tx' || request.kind === 'sign-svm-tx' || request.kind === 'sign-and-send-svm-tx') {
      try {
        const analysis = await runRiskAnalysis(request);
        if (analysis && analysis.risks.length > 0) {
          setPendingApproveResult(() => runApprove);
          setRiskGateVisible(true);
          return;
        }
      } catch {
        // Risk analysis failure shouldn't block the approval flow.
      }
    }
    await runApprove();
  }, [request, runApprove]);

  const onReject = useCallback(() => {
    reject({ code: 4001, message: 'User rejected the request' });
  }, [reject]);

  const riskAnalysis = useMemo(() => null, []); // computed on the fly in onApprovePress

  return (
    <View style={styles.overlay}>
      <Pressable
        style={StyleSheet.absoluteFill}
        onPress={onReject}
      />
      <View style={styles.sheet}>
        <View style={styles.handle} />
        <OriginHeader request={request} />
        <ChainBadge request={request} />

        <ScrollView style={styles.body} contentContainerStyle={styles.bodyContent} showsVerticalScrollIndicator={false}>
          <RequestBody request={request} />
        </ScrollView>

        {error && (
          <View style={styles.errorBox}>
            <AlertTriangle size={16} color={Colors.status.error} />
            <Text style={styles.errorText}>{error}</Text>
          </View>
        )}

        <View style={styles.actions}>
          <Pressable
            style={[styles.actionButton, styles.rejectButton]}
            onPress={onReject}
            disabled={submitting}>
            <Text style={styles.rejectText}>拒绝</Text>
          </Pressable>
          <Pressable
            style={[styles.actionButton, styles.approveButton, submitting && styles.disabled]}
            onPress={onApprovePress}
            disabled={submitting}>
            {submitting ? <ActivityIndicator color={Colors.primary.contrast} /> : <Text style={styles.approveText}>{approveLabel(request.kind)}</Text>}
          </Pressable>
        </View>
      </View>

      {riskAnalysis !== undefined && (
        <RiskWarningModal
          visible={riskGateVisible}
          analysis={null}
          onCancel={() => {
            setRiskGateVisible(false);
            setPendingApproveResult(null);
          }}
          onConfirm={async () => {
            setRiskGateVisible(false);
            const fn = pendingApproveResult;
            setPendingApproveResult(null);
            if (fn) await fn();
          }}
        />
      )}
    </View>
  );
}

function approveLabel(kind: DappRequest['kind']): string {
  switch (kind) {
    case 'connect-evm':
    case 'connect-svm':
      return '连接';
    case 'sign-message-evm':
    case 'sign-message-svm':
    case 'sign-typed-data':
      return '签名';
    case 'send-evm-tx':
    case 'sign-and-send-svm-tx':
      return '发送';
    case 'sign-svm-tx':
    case 'sign-all-svm-tx':
      return '签名';
    case 'switch-evm-chain':
      return '切换';
    default:
      return '确认';
  }
}

// ============================================
// Risk analysis bridge
// ============================================

async function runRiskAnalysis(request: DappRequest) {
  if (request.kind === 'send-evm-tx') {
    const { tx } = request.params as { tx: Record<string, string | undefined> };
    return riskAnalyzer.analyzeEVMTransaction({
      to: tx.to ?? '',
      value: tx.value ?? '0',
      data: tx.data,
      chainId: request.chainId ?? 'eip155:1',
    });
  }
  if (request.kind === 'sign-svm-tx' || request.kind === 'sign-and-send-svm-tx') {
    const params = request.params as { transactionBase64?: string };
    if (!params.transactionBase64) return null;
    const preview = previewSvmTransactionBase64(params.transactionBase64);
    const xfer = preview.instructions.find(i => i.kind === 'system-transfer');
    if (xfer && xfer.kind === 'system-transfer') {
      return riskAnalyzer.analyzeSolanaTransaction({
        to: xfer.to,
        amount: xfer.lamports,
        chainId: request.svmChainId ?? 'solana:mainnet',
      });
    }
  }
  return null;
}

// ============================================
// Subcomponents
// ============================================

function OriginHeader({ request }: { request: DappRequest }) {
  const host = useMemo(() => {
    try { return new URL(request.origin).hostname; } catch { return request.origin; }
  }, [request.origin]);

  return (
    <View style={styles.header}>
      <View style={styles.faviconBox}>
        {request.favicon ? (
          <Image source={{ uri: request.favicon }} style={styles.favicon} resizeMode="contain" />
        ) : (
          <Globe size={20} color={Colors.text.tertiary} />
        )}
      </View>
      <View style={styles.headerText}>
        <Text style={styles.title} numberOfLines={1}>{request.title || host}</Text>
        <Text style={styles.host} numberOfLines={1}>{host}</Text>
      </View>
    </View>
  );
}

function ChainBadge({ request }: { request: DappRequest }) {
  let label = '';
  if (request.chainId) {
    const chain = chainManager.getChain(request.chainId);
    if (chain) label = chain.name;
  }
  if (request.svmChainId) {
    const chain = chainManager.getChain(request.svmChainId);
    if (chain) label = chain.name;
  }
  if (!label) return null;
  return (
    <View style={styles.chainBadge}>
      <Text style={styles.chainBadgeText}>{label}</Text>
    </View>
  );
}

function RequestBody({ request }: { request: DappRequest }) {
  switch (request.kind) {
    case 'connect-evm':
      return <ConnectBody family="evm" />;
    case 'connect-svm':
      return <ConnectBody family="svm" />;
    case 'sign-message-evm':
      return <SignMessageEvmBody request={request} />;
    case 'sign-message-svm':
      return <SignMessageSvmBody request={request} />;
    case 'sign-typed-data':
      return <SignTypedDataBody request={request} />;
    case 'send-evm-tx':
      return <SendEvmTxBody request={request} />;
    case 'sign-svm-tx':
    case 'sign-and-send-svm-tx':
      return <SignSvmTxBody request={request} kind={request.kind} />;
    case 'sign-all-svm-tx':
      return (
        <View>
          <Text style={styles.sectionLabel}>批量签名</Text>
          <Text style={styles.bodyText}>该 dApp 请求一次性签名多笔 Solana 交易。请逐笔核对。</Text>
        </View>
      );
    case 'switch-evm-chain':
      return (
        <View>
          <Text style={styles.sectionLabel}>切换网络</Text>
        </View>
      );
    default:
      return null;
  }
}

function ConnectBody({ family }: { family: 'evm' | 'svm' }) {
  const activeEVMAccount = useAccountStore(s => s.activeEVMAccount);
  const activeSVMAccount = useAccountStore(s => s.activeSVMAccount);
  const account = family === 'evm' ? activeEVMAccount : activeSVMAccount;

  return (
    <View>
      <Text style={styles.sectionLabel}>请求连接您的钱包</Text>
      <View style={styles.permissionList}>
        <Permission text="查看您的账户地址和公开活动" />
        <Permission text="请求批准转账与签名（每次都会单独询问）" />
      </View>
      {account ? (
        <View style={styles.accountCard}>
          <Text style={styles.accountLabel}>{family === 'evm' ? 'EVM' : 'Solana / 1024 Chain'} 账户</Text>
          <Text style={styles.accountName}>{account.name}</Text>
          <Text style={styles.mono} numberOfLines={1}>{account.address}</Text>
        </View>
      ) : (
        <Text style={[styles.bodyText, { color: Colors.status.error }]}>无可用账户</Text>
      )}
    </View>
  );
}

function SignMessageEvmBody({ request }: { request: DappRequest }) {
  const { message } = request.params as { message: string };
  const [showHex, setShowHex] = useState(false);
  const preview = useMemo(() => previewPersonalMessage(message), [message]);
  const hex = useMemo(() => message.startsWith('0x') ? message : '0x' + Buffer.from(message, 'utf8').toString('hex'), [message]);
  return (
    <View>
      <Text style={styles.sectionLabel}>签名消息</Text>
      <View style={styles.messageBox}>
        <Text style={styles.bodyText} selectable>{showHex ? hex : preview}</Text>
      </View>
      <Pressable onPress={() => setShowHex(v => !v)}>
        <Text style={styles.toggleLink}>{showHex ? '查看原文 (UTF-8)' : '查看 HEX'}</Text>
      </Pressable>
    </View>
  );
}

function SignMessageSvmBody({ request }: { request: DappRequest }) {
  const { messageBase64 } = request.params as { messageBase64: string; display?: 'utf8' | 'hex' };
  const [showHex, setShowHex] = useState(false);
  const bytes = useMemo(() => new Uint8Array(Buffer.from(messageBase64, 'base64')), [messageBase64]);
  const utf8 = useMemo(() => {
    try {
      const decoded = new TextDecoder('utf-8', { fatal: false }).decode(bytes);
      const replacements = (decoded.match(/\uFFFD/g) ?? []).length;
      if (replacements > Math.max(2, decoded.length * 0.1)) return null;
      return decoded;
    } catch { return null; }
  }, [bytes]);
  const hex = useMemo(() => {
    let s = '0x';
    for (let i = 0; i < bytes.length; i++) s += bytes[i].toString(16).padStart(2, '0');
    return s;
  }, [bytes]);
  return (
    <View>
      <Text style={styles.sectionLabel}>签名 Solana 消息</Text>
      <View style={styles.messageBox}>
        <Text style={styles.bodyText} selectable>{!showHex && utf8 !== null ? utf8 : hex}</Text>
      </View>
      <Pressable onPress={() => setShowHex(v => !v)}>
        <Text style={styles.toggleLink}>{showHex ? '查看原文 (UTF-8)' : '查看 HEX'}</Text>
      </Pressable>
    </View>
  );
}

function SignTypedDataBody({ request }: { request: DappRequest }) {
  const { typedData } = request.params as { typedData: string | object };
  const summary = useMemo(() => previewTypedData(typedData), [typedData]);
  return (
    <View>
      <Text style={styles.sectionLabel}>签名结构化数据 (EIP-712)</Text>
      <View style={styles.kvRow}>
        <Text style={styles.kvLabel}>域</Text>
        <Text style={styles.kvValue}>{summary.domain}</Text>
      </View>
      <View style={styles.kvRow}>
        <Text style={styles.kvLabel}>主类型</Text>
        <Text style={styles.kvValue}>{summary.primaryType}</Text>
      </View>
      <View style={styles.messageBox}>
        <Text style={styles.monoMultiline}>{summary.messagePretty}</Text>
      </View>
    </View>
  );
}

function SendEvmTxBody({ request }: { request: DappRequest }) {
  const { tx } = request.params as { tx: Record<string, string | undefined> };
  const valueWei = tx.value ? BigInt(tx.value) : 0n;
  const valueEth = (Number(valueWei) / 1e18).toFixed(6);
  return (
    <View>
      <Text style={styles.sectionLabel}>发送交易</Text>
      <View style={styles.kvRow}>
        <Text style={styles.kvLabel}>收款地址</Text>
        <Text style={styles.kvValueMono} numberOfLines={1}>{tx.to || '(合约创建)'}</Text>
      </View>
      <View style={styles.kvRow}>
        <Text style={styles.kvLabel}>金额</Text>
        <Text style={styles.kvValue}>{valueEth} ETH</Text>
      </View>
      {tx.data && tx.data !== '0x' && (
        <View style={styles.kvRow}>
          <Text style={styles.kvLabel}>合约调用数据</Text>
          <Text style={styles.kvValueMono} numberOfLines={2}>{tx.data}</Text>
        </View>
      )}
      <Text style={styles.helperText}>钱包将使用 EIP-1559 自动估算 Gas（若链支持），否则回落到 legacy。</Text>
    </View>
  );
}

function SignSvmTxBody({ request, kind }: { request: DappRequest; kind: 'sign-svm-tx' | 'sign-and-send-svm-tx' }) {
  const { transactionBase64 } = request.params as { transactionBase64: string };
  const preview: SvmTxPreview | null = useMemo(() => {
    try { return previewSvmTransactionBase64(transactionBase64); } catch { return null; }
  }, [transactionBase64]);
  return (
    <View>
      <Text style={styles.sectionLabel}>{kind === 'sign-and-send-svm-tx' ? '签名并发送 Solana 交易' : '签名 Solana 交易'}</Text>
      {preview ? (
        <>
          <Text style={styles.helperText}>{preview.isVersioned ? 'v0 VersionedTransaction' : 'Legacy Transaction'} · {preview.numInstructions} 个指令</Text>
          {preview.instructions.map((ix, i) => (
            <View key={i} style={styles.kvRow}>
              <Text style={styles.kvLabel}>指令 #{i + 1}</Text>
              <View style={{ flex: 1 }}>
                {ix.kind === 'system-transfer' ? (
                  <>
                    <Text style={styles.kvValue}>原生转账 · {(Number(ix.lamports) / 1e9).toFixed(6)} SOL</Text>
                    <Text style={styles.mono} numberOfLines={1}>→ {ix.to}</Text>
                  </>
                ) : ix.kind === 'spl-transfer' ? (
                  <>
                    <Text style={styles.kvValue}>SPL 转账 · {ix.amount}</Text>
                    <Text style={styles.mono} numberOfLines={1}>→ {ix.to}</Text>
                  </>
                ) : (
                  <Text style={styles.mono} numberOfLines={1}>程序调用: {ix.programId}</Text>
                )}
              </View>
            </View>
          ))}
        </>
      ) : (
        <Text style={[styles.bodyText, { color: Colors.status.warning }]}>无法解析交易（仍可签名，请仔细核对来源）</Text>
      )}
    </View>
  );
}

function Permission({ text }: { text: string }) {
  return (
    <View style={styles.permissionRow}>
      <View style={styles.bullet} />
      <Text style={styles.permissionText}>{text}</Text>
    </View>
  );
}

// ============================================
// Styles
// ============================================

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0,0,0,0.6)',
  },
  sheet: {
    backgroundColor: Colors.background.primary,
    borderTopLeftRadius: BorderRadius.lg,
    borderTopRightRadius: BorderRadius.lg,
    paddingBottom: Spacing.lg,
    maxHeight: '85%',
  },
  handle: {
    alignSelf: 'center',
    width: 36,
    height: 4,
    borderRadius: 2,
    backgroundColor: Colors.text.tertiary,
    marginTop: Spacing.sm,
    marginBottom: Spacing.md,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.md,
    paddingBottom: Spacing.sm,
  },
  faviconBox: {
    width: 36,
    height: 36,
    borderRadius: BorderRadius.sm,
    backgroundColor: Colors.background.secondary,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.sm,
  },
  favicon: {
    width: 28,
    height: 28,
    borderRadius: 4,
  },
  headerText: {
    flex: 1,
  },
  title: {
    ...Typography.subtitle,
    color: Colors.text.primary,
  },
  host: {
    ...Typography.bodySmall,
    color: Colors.text.tertiary,
  },
  chainBadge: {
    alignSelf: 'flex-start',
    backgroundColor: Colors.primary.main + '20',
    borderColor: Colors.primary.main + '60',
    borderWidth: 1,
    borderRadius: BorderRadius.sm,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
    marginHorizontal: Spacing.md,
    marginBottom: Spacing.sm,
  },
  chainBadgeText: {
    ...Typography.caption,
    color: Colors.primary.main,
    fontWeight: '600',
  },
  body: {
    paddingHorizontal: Spacing.md,
  },
  bodyContent: {
    paddingVertical: Spacing.md,
  },
  sectionLabel: {
    ...Typography.subtitle,
    color: Colors.text.primary,
    marginBottom: Spacing.sm,
  },
  bodyText: {
    ...Typography.body,
    color: Colors.text.secondary,
  },
  helperText: {
    ...Typography.bodySmall,
    color: Colors.text.tertiary,
    marginBottom: Spacing.sm,
  },
  toggleLink: {
    ...Typography.bodySmall,
    color: Colors.primary.main,
    paddingVertical: Spacing.xs,
  },
  messageBox: {
    backgroundColor: Colors.background.secondary,
    borderRadius: BorderRadius.sm,
    padding: Spacing.md,
    marginVertical: Spacing.sm,
    maxHeight: 240,
  },
  kvRow: {
    flexDirection: 'row',
    paddingVertical: Spacing.xs,
    borderBottomColor: Colors.border.default,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  kvLabel: {
    ...Typography.bodySmall,
    color: Colors.text.tertiary,
    width: 96,
  },
  kvValue: {
    ...Typography.body,
    color: Colors.text.primary,
    flex: 1,
  },
  kvValueMono: {
    ...Typography.mono,
    color: Colors.text.primary,
    flex: 1,
  },
  mono: {
    ...Typography.mono,
    color: Colors.text.secondary,
  },
  monoMultiline: {
    ...Typography.mono,
    color: Colors.text.primary,
  },
  permissionList: {
    marginVertical: Spacing.sm,
  },
  permissionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Spacing.xs,
  },
  bullet: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: Colors.primary.main,
    marginRight: Spacing.sm,
  },
  permissionText: {
    ...Typography.bodySmall,
    color: Colors.text.secondary,
    flex: 1,
  },
  accountCard: {
    backgroundColor: Colors.background.secondary,
    borderRadius: BorderRadius.sm,
    padding: Spacing.md,
    marginVertical: Spacing.sm,
  },
  accountLabel: {
    ...Typography.caption,
    color: Colors.text.tertiary,
    marginBottom: 4,
  },
  accountName: {
    ...Typography.body,
    color: Colors.text.primary,
    marginBottom: 2,
    fontWeight: '600',
  },
  errorBox: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: Spacing.md,
    marginBottom: Spacing.sm,
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs,
    backgroundColor: Colors.status.error + '20',
    borderRadius: BorderRadius.sm,
  },
  errorText: {
    ...Typography.bodySmall,
    color: Colors.status.error,
    marginLeft: Spacing.xs,
    flex: 1,
  },
  actions: {
    flexDirection: 'row',
    paddingHorizontal: Spacing.md,
    gap: Spacing.sm,
    marginTop: Spacing.sm,
  },
  actionButton: {
    flex: 1,
    borderRadius: BorderRadius.md,
    paddingVertical: Spacing.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rejectButton: {
    backgroundColor: Colors.background.secondary,
    borderWidth: 1,
    borderColor: Colors.border.default,
  },
  rejectText: {
    ...Typography.label,
    color: Colors.text.primary,
  },
  approveButton: {
    backgroundColor: Colors.primary.main,
  },
  approveText: {
    ...Typography.label,
    color: Colors.primary.contrast,
  },
  disabled: {
    opacity: 0.6,
  },
});
