/**
 * Send Screen
 *
 * EVM / SVM 原生代币转账
 */

import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import {
  ArrowLeft,
  Check,
  ChevronDown,
  Loader2,
  QrCode,
  Users,
  X,
} from 'lucide-react-native';
import React, { useCallback, useEffect } from 'react';
import {
  ActivityIndicator,
  Linking,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { Header, Screen } from '@components/common';
import { Colors } from '@theme/colors';
import { BorderRadius, Spacing } from '@theme/spacing';
import { Typography } from '@theme/typography';

import type { WalletStackParamList } from '../../navigation/types';
import { useAccountStore } from '../../store/accountStore';
import { useNetworkStore } from '../../store/networkStore';
import { useTokenStore } from '../../store/tokenStore';
import { useTransactionStore } from '../../store/transactionStore';

type Props = NativeStackScreenProps<WalletStackParamList, 'Send'>;

// ============================================
// Input Step
// ============================================
function InputStep() {
  const activeChain = useNetworkStore(state => state.activeChain);
  const { activeEVMAccount, activeSVMAccount } = useAccountStore();
  const activeAccount = activeChain?.family === 'EVM' ? activeEVMAccount : activeSVMAccount;
  const { tokens, fetchTokens, isLoading: isLoadingTokens } = useTokenStore();
  const {
    recipientAddress,
    amount,
    error,
    isEstimating,
    setRecipient,
    setAmount,
    goToReview,
  } = useTransactionStore();

  // 获取原生代币余额
  const nativeToken = tokens.find(t => t.isNative);
  const balance = nativeToken?.balance?.formattedBalance || '0.00';
  const symbol = activeChain?.nativeCurrency.symbol || 'ETH';

  // 首次加载时获取代币余额
  useEffect(() => {
    if (activeChain && activeAccount) {
      fetchTokens();
    }
  }, [activeChain, activeAccount, fetchTokens]);

  const isValid = recipientAddress.length > 0 && parseFloat(amount) > 0;
  const isEVM = activeChain?.family === 'EVM';
  const addressPlaceholder = isEVM ? '输入地址或 ENS' : '输入 Solana/1024 地址';

  const handleMaxPress = useCallback(() => {
    // 计算最大可发送金额（余额 - 预估 Gas）
    // 为简单起见，EVM 预留 0.01 作为 gas，SVM 预留 0.001
    const gasReserve = activeChain?.family === 'EVM' ? 0.01 : 0.001;
    const maxAmount = Math.max(0, parseFloat(balance) - gasReserve);
    setAmount(maxAmount.toFixed(activeChain?.family === 'EVM' ? 8 : 9));
  }, [balance, setAmount, activeChain]);

  return (
    <>
      <ScrollView style={styles.content}>
        {/* Token Selector */}
        <Pressable style={styles.tokenSelector}>
          <View style={styles.tokenIcon}>
            <Text style={styles.tokenIconText}>{symbol.charAt(0)}</Text>
          </View>
          <View style={styles.tokenInfo}>
            <Text style={styles.tokenName}>{activeChain?.nativeCurrency.name || 'Ethereum'}</Text>
            <Text style={styles.tokenBalance}>
              余额: {isLoadingTokens ? '加载中...' : `${balance} ${symbol}`}
            </Text>
          </View>
          <ChevronDown size={20} color={Colors.text.tertiary} />
        </Pressable>

        {/* Recipient */}
        <Text style={styles.label}>收款地址</Text>
        <View style={[styles.inputContainer, error && styles.inputError]}>
          <TextInput
            style={styles.input}
            placeholder={addressPlaceholder}
            placeholderTextColor={Colors.text.tertiary}
            value={recipientAddress}
            onChangeText={setRecipient}
            autoCapitalize="none"
            autoCorrect={false}
          />
          <View style={styles.inputActions}>
            <Pressable style={styles.inputIcon}>
              <QrCode size={20} color={Colors.text.tertiary} />
            </Pressable>
            <Pressable style={styles.inputIcon}>
              <Users size={20} color={Colors.text.tertiary} />
            </Pressable>
          </View>
        </View>

        {/* Amount */}
        <Text style={styles.label}>金额</Text>
        <View style={styles.inputContainer}>
          <TextInput
            style={styles.input}
            placeholder="0.0"
            placeholderTextColor={Colors.text.tertiary}
            value={amount}
            onChangeText={setAmount}
            keyboardType="decimal-pad"
          />
          <View style={styles.amountSuffix}>
            <Text style={styles.symbolText}>{symbol}</Text>
          </View>
          <Pressable style={styles.maxButton} onPress={handleMaxPress}>
            <Text style={styles.maxText}>MAX</Text>
          </Pressable>
        </View>

        {/* USD Estimate */}
        <Text style={styles.usdEstimate}>≈ $0.00 USD</Text>

        {/* Error Message */}
        {error && (
          <View style={styles.errorContainer}>
            <Text style={styles.errorText}>{error}</Text>
          </View>
        )}

        {/* From Account Info */}
        <View style={styles.infoCard}>
          <Text style={styles.infoLabel}>发送账户</Text>
          <Text style={styles.infoValue} numberOfLines={1}>
            {activeAccount?.name || 'Unknown'}
          </Text>
          <Text style={styles.infoAddress} numberOfLines={1}>
            {activeAccount?.address}
          </Text>
        </View>
      </ScrollView>

      {/* Next Button */}
      <View style={styles.footer}>
        <Pressable
          style={({ pressed }) => [
            styles.primaryButton,
            (!isValid || isEstimating) && styles.disabledButton,
            pressed && isValid && styles.pressed,
          ]}
          disabled={!isValid || isEstimating}
          onPress={goToReview}>
          {isEstimating ? (
            <ActivityIndicator color={Colors.primary.contrast} />
          ) : (
            <Text style={[styles.primaryButtonText, !isValid && styles.disabledText]}>
              下一步
            </Text>
          )}
        </Pressable>
      </View>
    </>
  );
}

// ============================================
// Review Step
// ============================================
function ReviewStep() {
  const activeChain = useNetworkStore(state => state.activeChain);
  const { activeEVMAccount, activeSVMAccount } = useAccountStore();
  const activeAccount = activeChain?.family === 'EVM' ? activeEVMAccount : activeSVMAccount;
  const {
    recipientAddress,
    amount,
    gasEstimate,
    error,
    isSending,
    confirmAndSend,
    goBack,
  } = useTransactionStore();

  const symbol = activeChain?.nativeCurrency.symbol || 'ETH';

  return (
    <>
      <ScrollView style={styles.content}>
        {/* Header */}
        <Pressable style={styles.backRow} onPress={goBack}>
          <ArrowLeft size={20} color={Colors.text.secondary} />
          <Text style={styles.backText}>返回编辑</Text>
        </Pressable>

        {/* Amount Display */}
        <View style={styles.amountDisplay}>
          <Text style={styles.amountLarge}>{amount}</Text>
          <Text style={styles.symbolLarge}>{symbol}</Text>
        </View>
        <Text style={styles.amountUsd}>≈ $0.00 USD</Text>

        {/* Transaction Details */}
        <View style={styles.detailsCard}>
          <DetailRow label="发送方" value={activeAccount?.address || ''} isAddress />
          <DetailRow label="接收方" value={recipientAddress} isAddress />
          <DetailRow
            label="网络"
            value={activeChain?.name || 'Unknown'}
          />
          <DetailRow
            label="Gas 费用"
            value={`${gasEstimate?.estimatedFee || '0'} ${symbol}`}
          />
          <DetailRow
            label="总计"
            value={`${(parseFloat(amount) + parseFloat(gasEstimate?.estimatedFee || '0')).toFixed(8)} ${symbol}`}
            isTotal
          />
        </View>

        {/* Error Message */}
        {error && (
          <View style={styles.errorContainer}>
            <Text style={styles.errorText}>{error}</Text>
          </View>
        )}
      </ScrollView>

      {/* Confirm Button */}
      <View style={styles.footer}>
        <Pressable
          style={({ pressed }) => [
            styles.primaryButton,
            isSending && styles.disabledButton,
            pressed && !isSending && styles.pressed,
          ]}
          disabled={isSending}
          onPress={confirmAndSend}>
          {isSending ? (
            <View style={styles.loadingRow}>
              <Loader2 size={20} color={Colors.primary.contrast} />
              <Text style={styles.primaryButtonText}>发送中...</Text>
            </View>
          ) : (
            <Text style={styles.primaryButtonText}>确认发送</Text>
          )}
        </Pressable>
      </View>
    </>
  );
}

// ============================================
// Success Step
// ============================================
function SuccessStep({ navigation }: { navigation: Props['navigation'] }) {
  const activeChain = useNetworkStore(state => state.activeChain);
  const { amount, txHash, reset } = useTransactionStore();
  const symbol = activeChain?.nativeCurrency.symbol || 'ETH';

  const handleViewExplorer = useCallback(() => {
    const explorerUrl = activeChain?.blockExplorers?.[0]?.url;
    if (explorerUrl && txHash) {
      const url = `${explorerUrl}tx/${txHash}`;
      Linking.openURL(url);
    }
  }, [activeChain, txHash]);

  const handleDone = useCallback(() => {
    reset();
    navigation.goBack();
  }, [reset, navigation]);

  return (
    <View style={styles.centerContent}>
      <View style={styles.successIcon}>
        <Check size={48} color={Colors.status.success} />
      </View>
      <Text style={styles.successTitle}>交易已发送</Text>
      <Text style={styles.successSubtitle}>
        {amount} {symbol} 已发送
      </Text>

      {txHash && (
        <Text style={styles.txHash} numberOfLines={1}>
          交易哈希: {txHash.slice(0, 10)}...{txHash.slice(-8)}
        </Text>
      )}

      <View style={styles.successActions}>
        <Pressable style={styles.outlineButton} onPress={handleViewExplorer}>
          <Text style={styles.outlineButtonText}>查看浏览器</Text>
        </Pressable>
        <Pressable style={styles.primaryButton} onPress={handleDone}>
          <Text style={styles.primaryButtonText}>完成</Text>
        </Pressable>
      </View>
    </View>
  );
}

// ============================================
// Error Step
// ============================================
function ErrorStep({ navigation }: { navigation: Props['navigation'] }) {
  const { error, reset } = useTransactionStore();

  const handleRetry = useCallback(() => {
    reset();
  }, [reset]);

  const handleClose = useCallback(() => {
    reset();
    navigation.goBack();
  }, [reset, navigation]);

  return (
    <View style={styles.centerContent}>
      <View style={styles.errorIcon}>
        <X size={48} color={Colors.status.error} />
      </View>
      <Text style={styles.errorTitle}>交易失败</Text>
      <Text style={styles.errorSubtitle}>{error || '未知错误'}</Text>

      <View style={styles.successActions}>
        <Pressable style={styles.outlineButton} onPress={handleRetry}>
          <Text style={styles.outlineButtonText}>重试</Text>
        </Pressable>
        <Pressable style={styles.primaryButton} onPress={handleClose}>
          <Text style={styles.primaryButtonText}>关闭</Text>
        </Pressable>
      </View>
    </View>
  );
}

// ============================================
// Detail Row Component
// ============================================
function DetailRow({
  label,
  value,
  isAddress = false,
  isTotal = false,
}: {
  label: string;
  value: string;
  isAddress?: boolean;
  isTotal?: boolean;
}) {
  return (
    <View style={[styles.detailRow, isTotal && styles.totalRow]}>
      <Text style={[styles.detailLabel, isTotal && styles.totalLabel]}>{label}</Text>
      <Text
        style={[styles.detailValue, isAddress && styles.addressValue, isTotal && styles.totalValue]}
        numberOfLines={1}>
        {isAddress ? `${value.slice(0, 8)}...${value.slice(-6)}` : value}
      </Text>
    </View>
  );
}

// ============================================
// Main Component
// ============================================
export function SendScreen({ navigation }: Props) {
  const { step, reset } = useTransactionStore();

  // 进入时重置状态
  useEffect(() => {
    return () => {
      reset();
    };
  }, [reset]);

  const renderContent = () => {
    switch (step) {
      case 'input':
        return <InputStep />;
      case 'review':
        return <ReviewStep />;
      case 'sending':
        return <ReviewStep />;
      case 'success':
        return <SuccessStep navigation={navigation} />;
      case 'error':
        return <ErrorStep navigation={navigation} />;
      default:
        return <InputStep />;
    }
  };

  return (
    <Screen>
      <Header
        title={step === 'success' ? '交易完成' : step === 'error' ? '交易失败' : '发送'}
        showBack={step === 'input'}
      />
      {renderContent()}
    </Screen>
  );
}

// ============================================
// Styles
// ============================================
const styles = StyleSheet.create({
  content: {
    flex: 1,
    paddingHorizontal: Spacing.xl,
    paddingTop: Spacing.lg,
  },
  centerContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: Spacing.xl,
  },
  tokenSelector: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.background.secondary,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    marginBottom: Spacing.xl,
    borderWidth: 1,
    borderColor: Colors.border.default,
  },
  tokenIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Colors.background.tertiary,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: Spacing.md,
  },
  tokenIconText: {
    ...Typography.subtitle,
    color: Colors.primary.main,
  },
  tokenInfo: {
    flex: 1,
  },
  tokenName: {
    ...Typography.body,
    color: Colors.text.primary,
  },
  tokenBalance: {
    ...Typography.caption,
    color: Colors.text.tertiary,
  },
  label: {
    ...Typography.labelSmall,
    color: Colors.text.secondary,
    marginBottom: Spacing.xs,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.background.secondary,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    borderColor: Colors.border.default,
    marginBottom: Spacing.md,
  },
  inputError: {
    borderColor: Colors.status.error,
  },
  input: {
    flex: 1,
    height: 56,
    paddingHorizontal: Spacing.md,
    color: Colors.text.primary,
    fontSize: 16,
  },
  inputActions: {
    flexDirection: 'row',
    paddingRight: Spacing.sm,
  },
  inputIcon: {
    padding: Spacing.sm,
  },
  amountSuffix: {
    paddingHorizontal: Spacing.sm,
  },
  symbolText: {
    ...Typography.body,
    color: Colors.text.tertiary,
  },
  maxButton: {
    backgroundColor: Colors.primary.main + '20',
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.sm,
    marginRight: Spacing.sm,
  },
  maxText: {
    ...Typography.labelSmall,
    color: Colors.primary.main,
  },
  usdEstimate: {
    ...Typography.caption,
    color: Colors.text.tertiary,
    marginBottom: Spacing.lg,
  },
  infoCard: {
    backgroundColor: Colors.background.secondary,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    marginTop: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.border.default,
  },
  infoLabel: {
    ...Typography.caption,
    color: Colors.text.tertiary,
    marginBottom: Spacing.xs,
  },
  infoValue: {
    ...Typography.body,
    color: Colors.text.primary,
  },
  infoAddress: {
    ...Typography.caption,
    color: Colors.text.secondary,
    marginTop: Spacing.xs,
  },
  errorContainer: {
    backgroundColor: Colors.status.error + '20',
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    marginTop: Spacing.md,
  },
  errorText: {
    ...Typography.body,
    color: Colors.status.error,
  },
  footer: {
    padding: Spacing.xl,
  },
  primaryButton: {
    height: 56,
    backgroundColor: Colors.primary.main,
    borderRadius: BorderRadius.md,
    justifyContent: 'center',
    alignItems: 'center',
  },
  primaryButtonText: {
    ...Typography.label,
    color: Colors.primary.contrast,
    fontWeight: '600',
  },
  outlineButton: {
    height: 56,
    backgroundColor: 'transparent',
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    borderColor: Colors.border.default,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  outlineButtonText: {
    ...Typography.label,
    color: Colors.text.primary,
    fontWeight: '600',
  },
  disabledButton: {
    backgroundColor: Colors.background.tertiary,
  },
  disabledText: {
    color: Colors.text.disabled,
  },
  pressed: {
    opacity: 0.9,
  },
  // Review Step
  backRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.xl,
  },
  backText: {
    ...Typography.body,
    color: Colors.text.secondary,
    marginLeft: Spacing.sm,
  },
  amountDisplay: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'baseline',
    marginBottom: Spacing.xs,
  },
  amountLarge: {
    ...Typography.h1,
    color: Colors.text.primary,
    fontSize: 48,
  },
  symbolLarge: {
    ...Typography.subtitle,
    color: Colors.text.secondary,
    marginLeft: Spacing.sm,
  },
  amountUsd: {
    ...Typography.body,
    color: Colors.text.tertiary,
    textAlign: 'center',
    marginBottom: Spacing.xl,
  },
  detailsCard: {
    backgroundColor: Colors.background.secondary,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.border.default,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: Spacing.sm,
  },
  totalRow: {
    borderTopWidth: 1,
    borderTopColor: Colors.border.default,
    marginTop: Spacing.sm,
    paddingTop: Spacing.md,
  },
  detailLabel: {
    ...Typography.body,
    color: Colors.text.secondary,
  },
  totalLabel: {
    ...Typography.label,
    color: Colors.text.primary,
  },
  detailValue: {
    ...Typography.body,
    color: Colors.text.primary,
    maxWidth: '60%',
  },
  addressValue: {
    fontFamily: 'monospace',
    fontSize: 13,
  },
  totalValue: {
    ...Typography.label,
    color: Colors.primary.main,
  },
  loadingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  // Success Step
  successIcon: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: Colors.status.success + '20',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: Spacing.xl,
  },
  successTitle: {
    ...Typography.h2,
    color: Colors.text.primary,
    marginBottom: Spacing.sm,
  },
  successSubtitle: {
    ...Typography.body,
    color: Colors.text.secondary,
    marginBottom: Spacing.md,
  },
  txHash: {
    ...Typography.caption,
    color: Colors.text.tertiary,
    fontFamily: 'monospace',
    marginBottom: Spacing.xl,
  },
  successActions: {
    width: '100%',
    marginTop: Spacing.xl,
  },
  // Error Step
  errorIcon: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: Colors.status.error + '20',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: Spacing.xl,
  },
  errorTitle: {
    ...Typography.h2,
    color: Colors.text.primary,
    marginBottom: Spacing.sm,
  },
  errorSubtitle: {
    ...Typography.body,
    color: Colors.text.secondary,
    textAlign: 'center',
    marginBottom: Spacing.xl,
  },
});
