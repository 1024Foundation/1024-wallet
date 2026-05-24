/**
 * Token Detail Screen
 */

import { useRoute, RouteProp } from '@react-navigation/native';
import { ArrowUpRight, ArrowDownLeft, ExternalLink } from 'lucide-react-native';
import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { Header, Screen } from '@components/common';
import type { WalletStackParamList } from '@navigation/types';
import { Colors } from '@theme/colors';
import { BorderRadius, Spacing } from '@theme/spacing';
import { Typography } from '@theme/typography';

type RouteType = RouteProp<WalletStackParamList, 'TokenDetail'>;

export function TokenDetailScreen() {
  const route = useRoute<RouteType>();
  const { tokenId } = route.params;

  return (
    <Screen>
      <Header title={tokenId} />

      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
        {/* Balance Card */}
        <View style={styles.balanceCard}>
          <View style={styles.tokenIcon}>
            <Text style={styles.tokenIconText}>{tokenId[0]}</Text>
          </View>
          <Text style={styles.balanceAmount}>1.5 {tokenId}</Text>
          <Text style={styles.balanceUsd}>$3,750.00</Text>
          <Text style={styles.priceChange}>+$125.00 (2.5%) 今日</Text>
        </View>

        {/* Actions */}
        <View style={styles.actions}>
          <Pressable style={({ pressed }) => [styles.actionButton, pressed && styles.pressed]}>
            <View style={[styles.actionIcon, { backgroundColor: Colors.primary.main + '20' }]}>
              <ArrowUpRight size={24} color={Colors.primary.main} />
            </View>
            <Text style={styles.actionLabel}>发送</Text>
          </Pressable>

          <Pressable style={({ pressed }) => [styles.actionButton, pressed && styles.pressed]}>
            <View style={[styles.actionIcon, { backgroundColor: Colors.status.success + '20' }]}>
              <ArrowDownLeft size={24} color={Colors.status.success} />
            </View>
            <Text style={styles.actionLabel}>接收</Text>
          </Pressable>
        </View>

        {/* Info */}
        <View style={styles.infoSection}>
          <Text style={styles.sectionTitle}>代币信息</Text>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>合约地址</Text>
            <View style={styles.infoValueRow}>
              <Text style={styles.infoValue}>0x0000...0000</Text>
              <ExternalLink size={14} color={Colors.text.tertiary} />
            </View>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>网络</Text>
            <Text style={styles.infoValue}>Ethereum</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>小数位</Text>
            <Text style={styles.infoValue}>18</Text>
          </View>
        </View>

        {/* Activity */}
        <View style={styles.activitySection}>
          <Text style={styles.sectionTitle}>最近活动</Text>
          <View style={styles.emptyState}>
            <Text style={styles.emptyText}>暂无交易记录</Text>
          </View>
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
    padding: Spacing.lg,
  },
  balanceCard: {
    backgroundColor: Colors.background.secondary,
    borderRadius: BorderRadius.lg,
    padding: Spacing.xl,
    alignItems: 'center',
    marginBottom: Spacing.lg,
    borderWidth: 1,
    borderColor: Colors.border.default,
  },
  tokenIcon: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: Colors.background.tertiary,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  tokenIconText: {
    ...Typography.titleLarge,
    color: Colors.primary.main,
  },
  balanceAmount: {
    ...Typography.balance,
    color: Colors.text.primary,
    marginBottom: 4,
  },
  balanceUsd: {
    ...Typography.title,
    color: Colors.text.secondary,
    marginBottom: 4,
  },
  priceChange: {
    ...Typography.bodySmall,
    color: Colors.status.success,
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginBottom: Spacing.xl,
  },
  actionButton: {
    alignItems: 'center',
    marginHorizontal: Spacing.xl,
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
  infoSection: {
    marginBottom: Spacing.xl,
  },
  sectionTitle: {
    ...Typography.subtitle,
    color: Colors.text.primary,
    marginBottom: Spacing.md,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: Spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border.default,
  },
  infoLabel: {
    ...Typography.body,
    color: Colors.text.tertiary,
  },
  infoValueRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  infoValue: {
    ...Typography.body,
    color: Colors.text.primary,
    marginRight: Spacing.xs,
  },
  activitySection: {},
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
  pressed: {
    opacity: 0.9,
  },
});

