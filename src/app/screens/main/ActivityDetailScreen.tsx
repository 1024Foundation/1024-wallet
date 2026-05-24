/**
 * Activity Detail Screen
 *
 * 交易详情页面
 */

import React, { useCallback, useMemo } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Linking,
  Share,
  Platform,
} from 'react-native';
import { Text } from 'react-native-paper';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  ArrowLeft,
  ArrowUpRight,
  ArrowDownLeft,
  Clock,
  CheckCircle2,
  XCircle,
  Copy,
  ExternalLink,
  Share2,
  Fuel,
  Hash,
  Layers,
} from 'lucide-react-native';
import Clipboard from '@react-native-clipboard/clipboard';

import { Screen } from '@components/common';
import { Colors } from '@theme/colors';
import { BorderRadius, Spacing } from '@theme/spacing';
import { Typography } from '@theme/typography';

import type { TransactionRecord } from '../../../core/transactions/types';
import { useNetworkStore } from '../../store/networkStore';

// ============================================
// Types
// ============================================
interface ActivityDetailScreenProps {
  navigation: {
    goBack: () => void;
  };
  route: {
    params: {
      transaction: TransactionRecord;
    };
  };
}

// ============================================
// Component
// ============================================
export function ActivityDetailScreen({ navigation, route }: ActivityDetailScreenProps) {
  const insets = useSafeAreaInsets();
  const activeChain = useNetworkStore(state => state.activeChain);
  const { transaction } = route.params;

  // ============================================
  // Computed Values
  // ============================================
  const isSend = transaction.type === 'send';
  const isReceive = transaction.type === 'receive';

  const statusConfig = useMemo(() => {
    switch (transaction.status) {
      case 'confirmed':
        return {
          icon: CheckCircle2,
          color: Colors.status.success,
          text: '已确认',
          bgColor: Colors.status.success + '15',
        };
      case 'pending':
        return {
          icon: Clock,
          color: Colors.status.pending,
          text: '待确认',
          bgColor: Colors.status.pending + '15',
        };
      case 'failed':
        return {
          icon: XCircle,
          color: Colors.status.error,
          text: '失败',
          bgColor: Colors.status.error + '15',
        };
      default:
        return {
          icon: Clock,
          color: Colors.text.tertiary,
          text: '未知',
          bgColor: Colors.background.secondary,
        };
    }
  }, [transaction.status]);

  const StatusIcon = statusConfig.icon;

  // ============================================
  // Handlers
  // ============================================
  const handleCopy = useCallback((text: string, label: string) => {
    Clipboard.setString(text);
    // TODO: Show toast
    console.log(`Copied ${label}: ${text}`);
  }, []);

  const handleOpenExplorer = useCallback(() => {
    const explorerUrl = activeChain?.blockExplorers?.[0]?.url;
    if (explorerUrl && transaction.hash) {
      const url = `${explorerUrl}tx/${transaction.hash}`;
      Linking.openURL(url);
    }
  }, [activeChain, transaction.hash]);

  const handleShare = useCallback(async () => {
    const explorerUrl = activeChain?.blockExplorers?.[0]?.url;
    const url = explorerUrl ? `${explorerUrl}tx/${transaction.hash}` : transaction.hash;

    try {
      await Share.share({
        message: `查看交易: ${url}`,
        url: url,
      });
    } catch (error) {
      console.error('Share failed:', error);
    }
  }, [activeChain, transaction.hash]);

  // ============================================
  // Formatters
  // ============================================
  const formatAddress = (address: string): string => {
    if (!address || address.length <= 16) return address;
    return `${address.slice(0, 10)}...${address.slice(-8)}`;
  };

  const formatTimestamp = (timestamp: number): string => {
    return new Date(timestamp).toLocaleString('zh-CN', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
  };

  const formatGas = (gas?: string, gasPrice?: string): string => {
    if (!gas || !gasPrice) return '-';
    const gasUsed = BigInt(gas);
    const price = BigInt(gasPrice);
    const fee = (Number(gasUsed * price) / 1e18).toFixed(8);
    return `${fee} ${activeChain?.nativeCurrency.symbol || 'ETH'}`;
  };

  // ============================================
  // Render
  // ============================================
  return (
    <Screen edges={['left', 'right']}>
      {/* Header */}
      <View style={[styles.header, { paddingTop: insets.top + Spacing.md }]}>
        <TouchableOpacity onPress={navigation.goBack} style={styles.backButton}>
          <ArrowLeft size={24} color={Colors.text.primary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>交易详情</Text>
        <TouchableOpacity onPress={handleShare} style={styles.shareButton}>
          <Share2 size={20} color={Colors.text.secondary} />
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.content} contentContainerStyle={styles.contentContainer}>
        {/* Status Card */}
        <View style={[styles.statusCard, { backgroundColor: statusConfig.bgColor }]}>
          <View style={styles.statusIconContainer}>
            <StatusIcon size={48} color={statusConfig.color} />
          </View>
          <Text style={[styles.statusText, { color: statusConfig.color }]}>
            {statusConfig.text}
          </Text>
          <Text style={styles.amountText}>
            {isSend ? '-' : '+'}
            {transaction.value} {transaction.symbol}
          </Text>
          {transaction.usdValue && (
            <Text style={styles.usdValue}>≈ {transaction.usdValue}</Text>
          )}
        </View>

        {/* Transaction Type */}
        <View style={styles.typeContainer}>
          <View style={[styles.typeIcon, isSend ? styles.sendIcon : styles.receiveIcon]}>
            {isSend ? (
              <ArrowUpRight size={20} color={Colors.primary.main} />
            ) : (
              <ArrowDownLeft size={20} color={Colors.status.success} />
            )}
          </View>
          <Text style={styles.typeText}>
            {isSend ? '发送' : isReceive ? '接收' : transaction.type}
          </Text>
        </View>

        {/* Details Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>交易信息</Text>

          {/* From Address */}
          <DetailRow
            label="发送方"
            value={formatAddress(transaction.from)}
            fullValue={transaction.from}
            onCopy={() => handleCopy(transaction.from, '发送方地址')}
          />

          {/* To Address */}
          <DetailRow
            label="接收方"
            value={formatAddress(transaction.to)}
            fullValue={transaction.to}
            onCopy={() => handleCopy(transaction.to, '接收方地址')}
          />

          {/* Transaction Hash */}
          <DetailRow
            icon={<Hash size={16} color={Colors.text.tertiary} />}
            label="交易哈希"
            value={formatAddress(transaction.hash)}
            fullValue={transaction.hash}
            onCopy={() => handleCopy(transaction.hash, '交易哈希')}
          />

          {/* Block Number */}
          {transaction.blockNumber && (
            <DetailRow
              icon={<Layers size={16} color={Colors.text.tertiary} />}
              label="区块高度"
              value={transaction.blockNumber.toString()}
            />
          )}

          {/* Timestamp */}
          <DetailRow
            icon={<Clock size={16} color={Colors.text.tertiary} />}
            label="时间"
            value={formatTimestamp(transaction.timestamp)}
          />
        </View>

        {/* Fee Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>费用</Text>

          {/* Gas Used */}
          {transaction.gasUsed && (
            <DetailRow
              icon={<Fuel size={16} color={Colors.text.tertiary} />}
              label="Gas 使用量"
              value={transaction.gasUsed}
            />
          )}

          {/* Gas Price */}
          {transaction.gasPrice && (
            <DetailRow
              label="Gas 价格"
              value={`${(Number(transaction.gasPrice) / 1e9).toFixed(2)} Gwei`}
            />
          )}

          {/* Total Fee */}
          {transaction.gasUsed && transaction.gasPrice && (
            <DetailRow
              label="总手续费"
              value={formatGas(transaction.gasUsed, transaction.gasPrice)}
              isHighlight
            />
          )}
        </View>

        {/* Network Info */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>网络</Text>
          <DetailRow
            label="链"
            value={activeChain?.name || transaction.chainId}
          />
          <DetailRow
            label="Chain ID"
            value={transaction.chainId}
          />
        </View>

        {/* Actions */}
        <View style={styles.actionsContainer}>
          <TouchableOpacity style={styles.actionButton} onPress={handleOpenExplorer}>
            <ExternalLink size={20} color={Colors.primary.main} />
            <Text style={styles.actionButtonText}>在浏览器中查看</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </Screen>
  );
}

// ============================================
// Detail Row Component
// ============================================
interface DetailRowProps {
  icon?: React.ReactNode;
  label: string;
  value: string;
  fullValue?: string;
  onCopy?: () => void;
  isHighlight?: boolean;
}

function DetailRow({ icon, label, value, fullValue, onCopy, isHighlight }: DetailRowProps) {
  return (
    <View style={styles.detailRow}>
      <View style={styles.detailLabel}>
        {icon && <View style={styles.detailIcon}>{icon}</View>}
        <Text style={styles.detailLabelText}>{label}</Text>
      </View>
      <View style={styles.detailValue}>
        <Text
          style={[styles.detailValueText, isHighlight && styles.detailValueHighlight]}
          numberOfLines={1}
        >
          {value}
        </Text>
        {onCopy && (
          <TouchableOpacity onPress={onCopy} style={styles.copyButton}>
            <Copy size={14} color={Colors.text.tertiary} />
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
}

// ============================================
// Styles
// ============================================
const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing.md,
  },
  backButton: {
    marginRight: Spacing.md,
  },
  headerTitle: {
    ...Typography.titleMedium,
    color: Colors.text.primary,
    flex: 1,
  },
  shareButton: {
    padding: Spacing.xs,
  },
  content: {
    flex: 1,
  },
  contentContainer: {
    padding: Spacing.lg,
    paddingBottom: 100,
  },
  statusCard: {
    borderRadius: BorderRadius.lg,
    padding: Spacing.xl,
    alignItems: 'center',
    marginBottom: Spacing.lg,
  },
  statusIconContainer: {
    marginBottom: Spacing.md,
  },
  statusText: {
    ...Typography.labelMedium,
    marginBottom: Spacing.sm,
  },
  amountText: {
    ...Typography.titleLarge,
    color: Colors.text.primary,
    fontWeight: '700',
  },
  usdValue: {
    ...Typography.body,
    color: Colors.text.secondary,
    marginTop: Spacing.xs,
  },
  typeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.lg,
  },
  typeIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: Spacing.sm,
  },
  sendIcon: {
    backgroundColor: Colors.primary.main + '20',
  },
  receiveIcon: {
    backgroundColor: Colors.status.success + '20',
  },
  typeText: {
    ...Typography.body,
    color: Colors.text.secondary,
  },
  section: {
    backgroundColor: Colors.background.secondary,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    marginBottom: Spacing.md,
  },
  sectionTitle: {
    ...Typography.labelSmall,
    color: Colors.text.tertiary,
    marginBottom: Spacing.md,
    textTransform: 'uppercase',
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: Spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border.default,
  },
  detailLabel: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  detailIcon: {
    marginRight: Spacing.xs,
  },
  detailLabelText: {
    ...Typography.body,
    color: Colors.text.secondary,
  },
  detailValue: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1.5,
    justifyContent: 'flex-end',
  },
  detailValueText: {
    ...Typography.body,
    color: Colors.text.primary,
    textAlign: 'right',
  },
  detailValueHighlight: {
    color: Colors.primary.main,
    fontWeight: '600',
  },
  copyButton: {
    padding: Spacing.xs,
    marginLeft: Spacing.xs,
  },
  actionsContainer: {
    marginTop: Spacing.md,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.primary.main + '15',
    borderRadius: BorderRadius.md,
    paddingVertical: Spacing.md,
    gap: Spacing.sm,
  },
  actionButtonText: {
    ...Typography.labelMedium,
    color: Colors.primary.main,
  },
});

export default ActivityDetailScreen;
