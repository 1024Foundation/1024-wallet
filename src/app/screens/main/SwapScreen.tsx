/**
 * Swap Screen
 *
 * DEX 代币交换界面
 */

import { useFocusEffect } from '@react-navigation/native';
import {
  ArrowDownUp,
  ChevronDown,
  Settings,
  TrendingUp,
} from 'lucide-react-native';
import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Screen } from '@components/common';
import type { SwapToken } from '@core/swap';
import { Colors } from '@theme/colors';
import { BorderRadius, Spacing } from '@theme/spacing';
import { Typography } from '@theme/typography';

import { useAccountStore, useNetworkStore, useSwapStore } from '../../store';

export function SwapScreen() {
  const insets = useSafeAreaInsets();

  const { activeChain } = useNetworkStore();
  const { activeEVMAccount, activeSVMAccount } = useAccountStore();
  const {
    fromToken,
    toToken,
    fromAmount,
    toAmount,
    quote,
    isLoading,
    error,
    slippage,
    setFromToken,
    setToToken,
    setFromAmount,
    swapTokens,
    fetchQuote,
    setSlippage,
    getPopularTokens,
  } = useSwapStore();

  const [showTokenSelector, setShowTokenSelector] = useState<'from' | 'to' | null>(null);
  const [showSettings, setShowSettings] = useState(false);
  const [customSlippage, setCustomSlippage] = useState(slippage.toString());

  // 当前账户
  const activeAccount = activeChain?.family === 'EVM' ? activeEVMAccount : activeSVMAccount;

  // 初始化默认代币
  useFocusEffect(
    useCallback(() => {
      if (!fromToken && activeChain) {
        const tokens = getPopularTokens(activeChain.family);
        if (tokens.length >= 2) {
          setFromToken(tokens[0]);
          setToToken(tokens[1]);
        }
      }
    }, [activeChain, fromToken, getPopularTokens, setFromToken, setToToken])
  );

  // 防抖获取报价
  useEffect(() => {
    if (!fromAmount || !fromToken || !toToken || !activeAccount || !activeChain) {
      return;
    }

    const timer = setTimeout(() => {
      fetchQuote(activeChain.id, activeAccount.address);
    }, 500);

    return () => clearTimeout(timer);
  }, [fromAmount, fromToken, toToken, activeAccount, activeChain, fetchQuote]);

  // 处理交换
  const handleSwap = async () => {
    if (!quote || !activeAccount) return;

    // TODO: 实现实际的交换交易
    Alert.alert(
      '确认交换',
      `将 ${quote.fromAmountFormatted} ${quote.fromToken.symbol} 换成约 ${quote.toAmountFormatted} ${quote.toToken.symbol}`,
      [
        { text: '取消', style: 'cancel' },
        {
          text: '确认',
          onPress: () => {
            Alert.alert('提示', '交换功能开发中');
          },
        },
      ]
    );
  };

  // 选择代币
  const handleSelectToken = (token: SwapToken) => {
    if (showTokenSelector === 'from') {
      // 如果选择的代币与目标代币相同，交换位置
      if (toToken && token.address === toToken.address) {
        swapTokens();
      } else {
        setFromToken(token);
      }
    } else if (showTokenSelector === 'to') {
      if (fromToken && token.address === fromToken.address) {
        swapTokens();
      } else {
        setToToken(token);
      }
    }
    setShowTokenSelector(null);
  };

  // 保存滑点设置
  const handleSaveSlippage = () => {
    const value = parseFloat(customSlippage);
    if (!isNaN(value) && value >= 0.1 && value <= 50) {
      setSlippage(value);
      setShowSettings(false);
    } else {
      Alert.alert('错误', '滑点必须在 0.1% 到 50% 之间');
    }
  };

  // 获取可用代币列表
  const availableTokens = activeChain ? getPopularTokens(activeChain.family) : [];

  return (
    <Screen edges={['left', 'right']}>
      <View style={[styles.container, { paddingTop: insets.top }]}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>交换</Text>
          <Pressable style={styles.settingsButton} onPress={() => setShowSettings(true)}>
            <Settings size={20} color={Colors.text.secondary} />
          </Pressable>
        </View>

        <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
          {/* From Token */}
          <View style={styles.tokenCard}>
            <View style={styles.tokenHeader}>
              <Text style={styles.tokenLabel}>卖出</Text>
              <Text style={styles.balanceText}>余额: --</Text>
            </View>

            <View style={styles.tokenRow}>
              <Pressable
                style={styles.tokenSelector}
                onPress={() => setShowTokenSelector('from')}>
                {fromToken ? (
                  <>
                    <View style={styles.tokenIcon}>
                      <Text style={styles.tokenEmoji}>{fromToken.symbol[0]}</Text>
                    </View>
                    <Text style={styles.tokenSymbol}>{fromToken.symbol}</Text>
                  </>
                ) : (
                  <Text style={styles.selectText}>选择代币</Text>
                )}
                <ChevronDown size={16} color={Colors.text.secondary} />
              </Pressable>

              <TextInput
                style={styles.amountInput}
                placeholder="0.0"
                placeholderTextColor={Colors.text.tertiary}
                value={fromAmount}
                onChangeText={setFromAmount}
                keyboardType="decimal-pad"
              />
            </View>
          </View>

          {/* Swap Button */}
          <Pressable style={styles.swapButton} onPress={swapTokens}>
            <ArrowDownUp size={20} color={Colors.primary.main} />
          </Pressable>

          {/* To Token */}
          <View style={styles.tokenCard}>
            <View style={styles.tokenHeader}>
              <Text style={styles.tokenLabel}>买入</Text>
            </View>

            <View style={styles.tokenRow}>
              <Pressable
                style={styles.tokenSelector}
                onPress={() => setShowTokenSelector('to')}>
                {toToken ? (
                  <>
                    <View style={styles.tokenIcon}>
                      <Text style={styles.tokenEmoji}>{toToken.symbol[0]}</Text>
                    </View>
                    <Text style={styles.tokenSymbol}>{toToken.symbol}</Text>
                  </>
                ) : (
                  <Text style={styles.selectText}>选择代币</Text>
                )}
                <ChevronDown size={16} color={Colors.text.secondary} />
              </Pressable>

              <View style={styles.amountOutput}>
                {isLoading ? (
                  <ActivityIndicator size="small" color={Colors.primary.main} />
                ) : (
                  <Text style={styles.amountText}>{toAmount || '0.0'}</Text>
                )}
              </View>
            </View>
          </View>

          {/* Quote Details */}
          {quote && (
            <View style={styles.quoteCard}>
              <View style={styles.quoteRow}>
                <Text style={styles.quoteLabel}>汇率</Text>
                <Text style={styles.quoteValue}>
                  1 {quote.fromToken.symbol} = {quote.exchangeRate} {quote.toToken.symbol}
                </Text>
              </View>
              <View style={styles.quoteRow}>
                <Text style={styles.quoteLabel}>价格影响</Text>
                <Text style={[
                  styles.quoteValue,
                  parseFloat(quote.priceImpact) > 1 && styles.warningText,
                ]}>
                  {quote.priceImpact}%
                </Text>
              </View>
              <View style={styles.quoteRow}>
                <Text style={styles.quoteLabel}>最少收到</Text>
                <Text style={styles.quoteValue}>
                  {quote.minimumReceived} {quote.toToken.symbol}
                </Text>
              </View>
              <View style={styles.quoteRow}>
                <Text style={styles.quoteLabel}>滑点容差</Text>
                <Text style={styles.quoteValue}>{slippage}%</Text>
              </View>
              {quote.route.length > 0 && (
                <View style={styles.routeSection}>
                  <Text style={styles.quoteLabel}>路由</Text>
                  <View style={styles.routeList}>
                    {quote.route.map((r, i) => (
                      <View key={i} style={styles.routeItem}>
                        <TrendingUp size={12} color={Colors.primary.main} />
                        <Text style={styles.routeText}>
                          {r.protocol} ({r.percent.toFixed(0)}%)
                        </Text>
                      </View>
                    ))}
                  </View>
                </View>
              )}
            </View>
          )}

          {/* Error */}
          {error && (
            <View style={styles.errorCard}>
              <Text style={styles.errorText}>{error}</Text>
            </View>
          )}
        </ScrollView>

        {/* Swap Action Button */}
        <View style={[styles.footer, { paddingBottom: insets.bottom || Spacing.lg }]}>
          <Pressable
            style={[
              styles.actionButton,
              (!quote || isLoading) && styles.actionButtonDisabled,
            ]}
            onPress={handleSwap}
            disabled={!quote || isLoading}>
            <Text style={styles.actionButtonText}>
              {isLoading ? '获取报价中...' : quote ? '交换' : '输入金额'}
            </Text>
          </Pressable>
        </View>
      </View>

      {/* Token Selector Modal */}
      <Modal
        visible={showTokenSelector !== null}
        transparent
        animationType="slide"
        onRequestClose={() => setShowTokenSelector(null)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>选择代币</Text>
              <Pressable onPress={() => setShowTokenSelector(null)}>
                <Text style={styles.closeText}>关闭</Text>
              </Pressable>
            </View>

            <ScrollView style={styles.tokenList}>
              {availableTokens.map(token => (
                <Pressable
                  key={token.address}
                  style={styles.tokenItem}
                  onPress={() => handleSelectToken(token)}>
                  <View style={styles.tokenIcon}>
                    <Text style={styles.tokenEmoji}>{token.symbol[0]}</Text>
                  </View>
                  <View style={styles.tokenInfo}>
                    <Text style={styles.tokenName}>{token.symbol}</Text>
                    <Text style={styles.tokenFullName}>{token.name}</Text>
                  </View>
                </Pressable>
              ))}
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* Settings Modal */}
      <Modal
        visible={showSettings}
        transparent
        animationType="fade"
        onRequestClose={() => setShowSettings(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.settingsModal}>
            <Text style={styles.modalTitle}>交换设置</Text>

            <Text style={styles.settingLabel}>滑点容差 (%)</Text>
            <View style={styles.slippageOptions}>
              {[0.5, 1, 2, 3].map(value => (
                <Pressable
                  key={value}
                  style={[
                    styles.slippageOption,
                    parseFloat(customSlippage) === value && styles.slippageOptionActive,
                  ]}
                  onPress={() => setCustomSlippage(value.toString())}>
                  <Text
                    style={[
                      styles.slippageOptionText,
                      parseFloat(customSlippage) === value && styles.slippageOptionTextActive,
                    ]}>
                    {value}%
                  </Text>
                </Pressable>
              ))}
            </View>

            <TextInput
              style={styles.slippageInput}
              placeholder="自定义滑点"
              placeholderTextColor={Colors.text.tertiary}
              value={customSlippage}
              onChangeText={setCustomSlippage}
              keyboardType="decimal-pad"
            />

            <Pressable style={styles.saveButton} onPress={handleSaveSlippage}>
              <Text style={styles.saveButtonText}>保存</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </Screen>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
  },
  title: {
    ...Typography.h2,
    color: Colors.text.primary,
  },
  settingsButton: {
    padding: Spacing.sm,
  },
  content: {
    flex: 1,
    paddingHorizontal: Spacing.lg,
  },
  tokenCard: {
    backgroundColor: Colors.background.secondary,
    borderRadius: BorderRadius.lg,
    padding: Spacing.lg,
    borderWidth: 1,
    borderColor: Colors.border.default,
  },
  tokenHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: Spacing.md,
  },
  tokenLabel: {
    ...Typography.caption,
    color: Colors.text.tertiary,
  },
  balanceText: {
    ...Typography.caption,
    color: Colors.text.tertiary,
  },
  tokenRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  tokenSelector: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.background.tertiary,
    borderRadius: BorderRadius.md,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    gap: Spacing.sm,
  },
  tokenIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: Colors.primary.main + '20',
    justifyContent: 'center',
    alignItems: 'center',
  },
  tokenEmoji: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.primary.main,
  },
  tokenSymbol: {
    ...Typography.subtitle,
    color: Colors.text.primary,
  },
  selectText: {
    ...Typography.body,
    color: Colors.text.secondary,
  },
  amountInput: {
    flex: 1,
    ...Typography.h2,
    color: Colors.text.primary,
    textAlign: 'right',
  },
  amountOutput: {
    flex: 1,
    alignItems: 'flex-end',
  },
  amountText: {
    ...Typography.h2,
    color: Colors.text.primary,
  },
  swapButton: {
    alignSelf: 'center',
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.background.secondary,
    justifyContent: 'center',
    alignItems: 'center',
    marginVertical: -20,
    zIndex: 1,
    borderWidth: 3,
    borderColor: Colors.background.primary,
  },
  quoteCard: {
    backgroundColor: Colors.background.secondary,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    marginTop: Spacing.lg,
    borderWidth: 1,
    borderColor: Colors.border.default,
  },
  quoteRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: Spacing.sm,
  },
  quoteLabel: {
    ...Typography.caption,
    color: Colors.text.tertiary,
  },
  quoteValue: {
    ...Typography.caption,
    color: Colors.text.primary,
  },
  warningText: {
    color: Colors.status.warning,
  },
  routeSection: {
    marginTop: Spacing.sm,
    paddingTop: Spacing.sm,
    borderTopWidth: 1,
    borderTopColor: Colors.border.default,
  },
  routeList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: Spacing.xs,
    gap: Spacing.sm,
  },
  routeItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.primary.main + '15',
    borderRadius: BorderRadius.sm,
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs,
    gap: 4,
  },
  routeText: {
    ...Typography.caption,
    color: Colors.primary.main,
  },
  errorCard: {
    backgroundColor: Colors.status.error + '15',
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    marginTop: Spacing.md,
  },
  errorText: {
    ...Typography.caption,
    color: Colors.status.error,
    textAlign: 'center',
  },
  footer: {
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.md,
  },
  actionButton: {
    backgroundColor: Colors.primary.main,
    borderRadius: BorderRadius.md,
    height: 56,
    justifyContent: 'center',
    alignItems: 'center',
  },
  actionButtonDisabled: {
    backgroundColor: Colors.background.tertiary,
  },
  actionButtonText: {
    ...Typography.label,
    color: Colors.primary.contrast,
    fontSize: 16,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: Colors.background.secondary,
    borderTopLeftRadius: BorderRadius.xl,
    borderTopRightRadius: BorderRadius.xl,
    maxHeight: '70%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: Spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border.default,
  },
  modalTitle: {
    ...Typography.h3,
    color: Colors.text.primary,
  },
  closeText: {
    ...Typography.label,
    color: Colors.primary.main,
  },
  tokenList: {
    padding: Spacing.lg,
  },
  tokenItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border.default,
  },
  tokenInfo: {
    marginLeft: Spacing.md,
  },
  tokenName: {
    ...Typography.body,
    color: Colors.text.primary,
    fontWeight: '600',
  },
  tokenFullName: {
    ...Typography.caption,
    color: Colors.text.tertiary,
  },
  settingsModal: {
    backgroundColor: Colors.background.secondary,
    borderRadius: BorderRadius.lg,
    margin: Spacing.xl,
    padding: Spacing.xl,
  },
  settingLabel: {
    ...Typography.label,
    color: Colors.text.secondary,
    marginTop: Spacing.lg,
    marginBottom: Spacing.sm,
  },
  slippageOptions: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  slippageOption: {
    flex: 1,
    height: 40,
    borderRadius: BorderRadius.md,
    backgroundColor: Colors.background.tertiary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  slippageOptionActive: {
    backgroundColor: Colors.primary.main,
  },
  slippageOptionText: {
    ...Typography.label,
    color: Colors.text.secondary,
  },
  slippageOptionTextActive: {
    color: Colors.primary.contrast,
  },
  slippageInput: {
    backgroundColor: Colors.background.tertiary,
    borderRadius: BorderRadius.md,
    height: 48,
    paddingHorizontal: Spacing.md,
    marginTop: Spacing.md,
    color: Colors.text.primary,
    ...Typography.body,
  },
  saveButton: {
    backgroundColor: Colors.primary.main,
    borderRadius: BorderRadius.md,
    height: 48,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: Spacing.lg,
  },
  saveButtonText: {
    ...Typography.label,
    color: Colors.primary.contrast,
  },
});

