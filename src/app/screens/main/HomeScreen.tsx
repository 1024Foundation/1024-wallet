/**
 * Home Screen
 *
 * 钱包首页：资产总览
 */

import { useFocusEffect, useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import {
  ArrowDownLeft,
  ArrowUpRight,
  ChevronDown,
  QrCode,
  RefreshCw,
  Repeat,
} from 'lucide-react-native';
import React, { useCallback, useEffect, useState } from 'react';
import {
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useNetworkStore, useAccountStore, useTokenStore } from '@app/store';
import { Screen } from '@components/common';
import type { WalletStackParamList } from '@navigation/types';
import { Colors } from '@theme/colors';
import { BorderRadius, Spacing } from '@theme/spacing';
import { Typography } from '@theme/typography';

type NavigationProp = NativeStackNavigationProp<WalletStackParamList, 'Home'>;

const QUICK_ACTIONS = [
  { icon: ArrowUpRight, label: '发送', color: Colors.primary.main },
  { icon: ArrowDownLeft, label: '接收', color: Colors.status.success },
  { icon: Repeat, label: '兑换', color: Colors.accent.main },
  { icon: QrCode, label: '扫码', color: Colors.text.secondary },
];

export function HomeScreen() {
  const navigation = useNavigation<NavigationProp>();
  const insets = useSafeAreaInsets();
  const [refreshing, setRefreshing] = useState(false);

  // Store
  const { activeChain, activeChainId, initialize: initNetwork } = useNetworkStore();
  const { activeEVMAccount, activeSVMAccount } = useAccountStore();
  const { tokens, isLoading, fetchTokens, refreshTokens } = useTokenStore();

  // 当前活跃账户
  const activeAccount = activeChain?.family === 'EVM' ? activeEVMAccount : activeSVMAccount;

  // 初始化
  useEffect(() => {
    initNetwork();
  }, [initNetwork]);

  // 页面聚焦时刷新代币
  useFocusEffect(
    useCallback(() => {
      if (activeAccount) {
        fetchTokens();
      }
    }, [activeAccount, fetchTokens])
  );

  const handleRefresh = async () => {
    setRefreshing(true);
    await refreshTokens();
    setRefreshing(false);
  };

  // 计算总余额（原生代币）
  const nativeToken = tokens.find(t => t.isNative);
  const nativeBalance = nativeToken?.balance.formattedBalance || '0';
  const nativeSymbol = activeChain?.nativeCurrency.symbol || 'ETH';
  const totalBalance = `${nativeBalance} ${nativeSymbol}`;

  return (
    <Screen edges={['left', 'right']}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={[styles.scrollContent, { paddingTop: insets.top }]}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            tintColor={Colors.primary.main}
          />
        }>
        {/* Header */}
        <View style={styles.header}>
          <Pressable
            style={styles.accountSelector}
            onPress={() => navigation.navigate('AccountManager')}>
            <View style={styles.accountAvatar}>
              <Text style={styles.avatarText}>
                {activeChain?.family === 'EVM' ? '🦊' : '☀️'}
              </Text>
            </View>
            <Text style={styles.accountName}>
              {activeAccount?.name || '未选择账户'}
            </Text>
            <ChevronDown size={16} color={Colors.text.secondary} />
          </Pressable>

          <Pressable
            style={styles.networkPill}
            onPress={() => navigation.navigate('NetworkSelector')}>
            <View
              style={[
                styles.networkDot,
                { backgroundColor: activeChain?.color || Colors.chains.ethereum },
              ]}
            />
            <Text style={styles.networkText}>
              {activeChain?.shortName || 'ETH'}
            </Text>
            <ChevronDown size={14} color={Colors.text.secondary} />
          </Pressable>
        </View>

        {/* Balance Card */}
        <View style={styles.balanceCard}>
          <Text style={styles.balanceLabel}>总资产</Text>
          <Text style={styles.balanceAmount}>{totalBalance}</Text>
          <View style={styles.changeRow}>
            <RefreshCw size={14} color={Colors.text.tertiary} />
            <Text style={styles.changeText}>刚刚更新</Text>
          </View>
        </View>

        {/* Quick Actions */}
        <View style={styles.quickActions}>
          {QUICK_ACTIONS.map((action, index) => (
            <Pressable
              key={index}
              style={({ pressed }) => [styles.actionButton, pressed && styles.pressed]}
              onPress={() => {
                if (action.label === '发送') navigation.navigate('Send', {});
                if (action.label === '接收') navigation.navigate('Receive', {});
              }}>
              <View style={[styles.actionIcon, { backgroundColor: `${action.color}20` }]}>
                <action.icon size={24} color={action.color} />
              </View>
              <Text style={styles.actionLabel}>{action.label}</Text>
            </Pressable>
          ))}
        </View>

        {/* Token List */}
        <View style={styles.tokenSection}>
          <Text style={styles.sectionTitle}>资产</Text>
          {tokens.length === 0 && !isLoading && (
            <View style={styles.emptyState}>
              <Text style={styles.emptyText}>暂无代币</Text>
            </View>
          )}
          {tokens.map(token => (
            <Pressable
              key={token.id}
              style={({ pressed }) => [styles.tokenRow, pressed && styles.pressed]}
              onPress={() =>
                navigation.navigate('TokenDetail', {
                  chainId: activeChainId,
                  accountId: activeAccount?.id || '',
                  tokenId: token.id,
                })
              }>
              <View style={styles.tokenIcon}>
                <Text style={styles.tokenIconText}>{token.symbol[0]}</Text>
              </View>
              <View style={styles.tokenInfo}>
                <Text style={styles.tokenName}>{token.name}</Text>
                <Text style={styles.tokenBalance}>
                  {token.balance.formattedBalance} {token.symbol}
                </Text>
              </View>
              <View style={styles.tokenValue}>
                <Text style={styles.tokenUsd}>{token.balance.usdValue}</Text>
                <Text
                  style={[
                    styles.tokenChange,
                    token.balance.priceChange24h.startsWith('+') && styles.positiveChange,
                    token.balance.priceChange24h.startsWith('-') && styles.negativeChange,
                  ]}>
                  {token.balance.priceChange24h}
                </Text>
              </View>
            </Pressable>
          ))}
        </View>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: Spacing.lg,
    paddingBottom: 100,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: Spacing.md,
  },
  accountSelector: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  accountAvatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: Colors.background.secondary,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: Spacing.sm,
  },
  avatarText: {
    fontSize: 20,
  },
  accountName: {
    ...Typography.subtitle,
    color: Colors.text.primary,
    marginRight: 4,
  },
  networkPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.background.secondary,
    borderRadius: BorderRadius.full,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 6,
    borderWidth: 1,
    borderColor: Colors.border.default,
  },
  networkDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: Colors.chains.ethereum,
    marginRight: 6,
  },
  networkText: {
    ...Typography.labelSmall,
    color: Colors.text.secondary,
    marginRight: 4,
  },
  balanceCard: {
    backgroundColor: Colors.background.secondary,
    borderRadius: BorderRadius.lg,
    padding: Spacing.xl,
    marginVertical: Spacing.lg,
    borderWidth: 1,
    borderColor: Colors.border.default,
    alignItems: 'center',
  },
  balanceLabel: {
    ...Typography.caption,
    color: Colors.text.tertiary,
    marginBottom: Spacing.xs,
  },
  balanceAmount: {
    ...Typography.balance,
    color: Colors.text.primary,
    marginBottom: Spacing.sm,
  },
  changeRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  changeText: {
    ...Typography.caption,
    color: Colors.text.tertiary,
    marginLeft: 4,
  },
  quickActions: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: Spacing.xl,
  },
  actionButton: {
    alignItems: 'center',
  },
  actionIcon: {
    width: 56,
    height: 56,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: Spacing.xs,
  },
  actionLabel: {
    ...Typography.labelSmall,
    color: Colors.text.secondary,
  },
  tokenSection: {},
  sectionTitle: {
    ...Typography.subtitle,
    color: Colors.text.primary,
    marginBottom: Spacing.md,
  },
  emptyState: {
    backgroundColor: Colors.background.secondary,
    borderRadius: BorderRadius.md,
    padding: Spacing.xl,
    alignItems: 'center',
  },
  emptyText: {
    ...Typography.body,
    color: Colors.text.tertiary,
  },
  tokenRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.background.secondary,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    marginBottom: Spacing.sm,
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
    marginBottom: 2,
  },
  tokenBalance: {
    ...Typography.caption,
    color: Colors.text.tertiary,
  },
  tokenValue: {
    alignItems: 'flex-end',
  },
  tokenUsd: {
    ...Typography.body,
    color: Colors.text.primary,
    marginBottom: 2,
  },
  tokenChange: {
    ...Typography.caption,
    color: Colors.text.tertiary,
  },
  positiveChange: {
    color: Colors.status.success,
  },
  negativeChange: {
    color: Colors.status.error,
  },
  pressed: {
    opacity: 0.9,
  },
});

