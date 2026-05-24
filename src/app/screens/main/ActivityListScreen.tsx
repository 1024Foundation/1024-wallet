/**
 * Activity List Screen
 *
 * 交易历史记录
 */

import { ArrowUpRight, ArrowDownLeft, RefreshCw } from 'lucide-react-native';
import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Linking,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Screen } from '@components/common';
import { Colors } from '@theme/colors';
import { BorderRadius, Spacing } from '@theme/spacing';
import { Typography } from '@theme/typography';

import { transactionHistory } from '../../../core';
import type { TransactionRecord } from '../../../core/transactions/types';
import { useAccountStore } from '../../store/accountStore';
import { useNetworkStore } from '../../store/networkStore';

export function ActivityListScreen() {
  const insets = useSafeAreaInsets();
  const activeChain = useNetworkStore(state => state.activeChain);
  const { activeEVMAccount, activeSVMAccount } = useAccountStore();
  const activeAccount = activeChain?.family === 'EVM' ? activeEVMAccount : activeSVMAccount;

  const [transactions, setTransactions] = useState<TransactionRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);

  // 加载交易历史
  const loadTransactions = useCallback(async () => {
    try {
      await transactionHistory.load();

      let txList: TransactionRecord[] = [];

      // 优先按账户地址筛选
      if (activeAccount?.address) {
        txList = await transactionHistory.getByAddress(activeAccount.address);
      } else {
        txList = await transactionHistory.getAll();
      }

      // 按链筛选（可选）
      if (activeChain) {
        txList = txList.filter(tx => tx.chainId === activeChain.id);
      }

      setTransactions(txList);
    } catch (error) {
      console.error('Load transactions failed:', error);
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, [activeAccount, activeChain]);

  useEffect(() => {
    loadTransactions();
  }, [loadTransactions]);

  const handleRefresh = useCallback(() => {
    setIsRefreshing(true);
    loadTransactions();
  }, [loadTransactions]);

  const handleOpenExplorer = useCallback(
    (tx: TransactionRecord) => {
      const explorerUrl = activeChain?.blockExplorers?.[0]?.url;
      if (explorerUrl) {
        const url = `${explorerUrl}tx/${tx.hash}`;
        Linking.openURL(url);
      }
    },
    [activeChain]
  );

  // 格式化时间
  const formatTime = (timestamp: number): string => {
    const now = Date.now();
    const diff = now - timestamp;

    if (diff < 60000) return '刚刚';
    if (diff < 3600000) return `${Math.floor(diff / 60000)} 分钟前`;
    if (diff < 86400000) return `${Math.floor(diff / 3600000)} 小时前`;
    if (diff < 604800000) return `${Math.floor(diff / 86400000)} 天前`;

    return new Date(timestamp).toLocaleDateString('zh-CN');
  };

  // 格式化地址
  const formatAddress = (address: string): string => {
    if (address.length <= 12) return address;
    return `${address.slice(0, 6)}...${address.slice(-4)}`;
  };

  const renderTransaction = (tx: TransactionRecord) => {
    const isSend = tx.type === 'send';
    const isReceive = tx.type === 'receive';
    const otherAddress = isSend ? tx.to : tx.from;

    return (
      <Pressable
        key={tx.id}
        style={styles.activityRow}
        onPress={() => handleOpenExplorer(tx)}>
        <View style={[styles.activityIcon, isSend ? styles.sendIcon : styles.receiveIcon]}>
          {isSend ? (
            <ArrowUpRight size={20} color={Colors.primary.main} />
          ) : (
            <ArrowDownLeft size={20} color={Colors.status.success} />
          )}
        </View>

        <View style={styles.activityInfo}>
          <Text style={styles.activityTitle}>
            {isSend ? '发送' : isReceive ? '接收' : tx.type} {tx.symbol}
          </Text>
          <Text style={styles.activityAddress}>
            {isSend ? 'To: ' : 'From: '}
            {formatAddress(otherAddress)}
          </Text>
        </View>

        <View style={styles.activityValue}>
          <Text
            style={[
              styles.activityAmount,
              isSend ? styles.sendAmount : styles.receiveAmount,
            ]}>
            {isSend ? '-' : '+'}
            {tx.value} {tx.symbol}
          </Text>
          <View style={styles.statusRow}>
            <View
              style={[
                styles.statusDot,
                tx.status === 'confirmed'
                  ? styles.confirmedDot
                  : tx.status === 'pending'
                  ? styles.pendingDot
                  : styles.failedDot,
              ]}
            />
            <Text style={styles.activityTime}>{formatTime(tx.timestamp)}</Text>
          </View>
        </View>
      </Pressable>
    );
  };

  return (
    <Screen edges={['left', 'right']}>
      <View style={[styles.header, { paddingTop: insets.top + Spacing.md }]}>
        <Text style={styles.title}>活动</Text>
        <Pressable style={styles.refreshButton} onPress={handleRefresh}>
          <RefreshCw size={20} color={Colors.text.secondary} />
        </Pressable>
      </View>

      {isLoading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={Colors.primary.main} />
        </View>
      ) : (
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          refreshControl={
            <RefreshControl
              refreshing={isRefreshing}
              onRefresh={handleRefresh}
              tintColor={Colors.primary.main}
            />
          }>
          {transactions.length === 0 ? (
            <View style={styles.emptyState}>
              <Text style={styles.emptyText}>暂无交易记录</Text>
              <Text style={styles.emptySubtext}>
                发送或接收代币后，交易记录将显示在这里
              </Text>
            </View>
          ) : (
            <>
              {/* Pending Transactions */}
              {transactions.filter(tx => tx.status === 'pending').length > 0 && (
                <>
                  <Text style={styles.sectionTitle}>待确认</Text>
                  {transactions
                    .filter(tx => tx.status === 'pending')
                    .map(renderTransaction)}
                </>
              )}

              {/* Confirmed Transactions */}
              <Text style={styles.sectionTitle}>历史记录</Text>
              {transactions
                .filter(tx => tx.status !== 'pending')
                .map(renderTransaction)}
            </>
          )}
        </ScrollView>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing.md,
  },
  title: {
    ...Typography.titleLarge,
    color: Colors.text.primary,
  },
  refreshButton: {
    padding: Spacing.sm,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: Spacing.lg,
    paddingBottom: 100,
  },
  sectionTitle: {
    ...Typography.labelSmall,
    color: Colors.text.tertiary,
    marginBottom: Spacing.sm,
    marginTop: Spacing.md,
  },
  emptyState: {
    backgroundColor: Colors.background.secondary,
    borderRadius: BorderRadius.md,
    padding: Spacing.xxl,
    alignItems: 'center',
  },
  emptyText: {
    ...Typography.body,
    color: Colors.text.secondary,
    marginBottom: Spacing.xs,
  },
  emptySubtext: {
    ...Typography.caption,
    color: Colors.text.tertiary,
    textAlign: 'center',
  },
  activityRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.background.secondary,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    marginBottom: Spacing.sm,
    borderWidth: 1,
    borderColor: Colors.border.default,
  },
  activityIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: Spacing.md,
  },
  sendIcon: {
    backgroundColor: Colors.primary.main + '20',
  },
  receiveIcon: {
    backgroundColor: Colors.status.success + '20',
  },
  activityInfo: {
    flex: 1,
  },
  activityTitle: {
    ...Typography.body,
    color: Colors.text.primary,
    marginBottom: 2,
  },
  activityAddress: {
    ...Typography.caption,
    color: Colors.text.tertiary,
  },
  activityValue: {
    alignItems: 'flex-end',
  },
  activityAmount: {
    ...Typography.body,
    marginBottom: 2,
  },
  sendAmount: {
    color: Colors.text.primary,
  },
  receiveAmount: {
    color: Colors.status.success,
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginRight: 4,
  },
  confirmedDot: {
    backgroundColor: Colors.status.success,
  },
  pendingDot: {
    backgroundColor: Colors.status.pending,
  },
  failedDot: {
    backgroundColor: Colors.status.error,
  },
  activityTime: {
    ...Typography.caption,
    color: Colors.text.tertiary,
  },
});
