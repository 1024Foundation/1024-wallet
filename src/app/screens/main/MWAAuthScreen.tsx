/**
 * MWA Authorization Screen
 *
 * Solana dApp 授权请求弹窗
 */

import { useFocusEffect } from '@react-navigation/native';
import {
  CheckCircle,
  Globe,
  Key,
  Shield,
  X,
  XCircle,
} from 'lucide-react-native';
import React, { useCallback } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { Header, Screen } from '@components/common';
import { Colors } from '@theme/colors';
import { BorderRadius, Spacing } from '@theme/spacing';
import { Typography } from '@theme/typography';

import { useMWAStore } from '../../store';

export function MWAAuthScreen() {

  const {
    sessions,
    pendingRequest,
    isProcessing,
    initialize,
    approveAuthorize,
    rejectRequest,
    removeSession,
    clearAllSessions,
    refreshSessions,
  } = useMWAStore();

  // 初始化
  useFocusEffect(
    useCallback(() => {
      initialize();
      refreshSessions();
    }, [initialize, refreshSessions])
  );

  // 处理授权批准
  const handleApprove = async () => {
    if (!pendingRequest) return;

    try {
      if (pendingRequest.type === 'authorize') {
        await approveAuthorize();
      }
      // TODO: 处理其他类型的请求
    } catch (error) {
      console.error('Approve failed:', error);
    }
  };

  // 处理拒绝
  const handleReject = () => {
    rejectRequest();
  };

  // 格式化时间
  const formatTime = (timestamp: number): string => {
    return new Date(timestamp).toLocaleString('zh-CN');
  };

  // 获取请求类型显示名称
  const getRequestTypeName = (type: string): string => {
    switch (type) {
      case 'authorize':
        return '授权连接';
      case 'sign_transactions':
        return '签名交易';
      case 'sign_messages':
        return '签名消息';
      case 'sign_and_send_transactions':
        return '签名并发送交易';
      default:
        return type;
    }
  };

  return (
    <Screen>
      <Header title="Solana dApp 连接" />

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}>
        {/* Status */}
        <View style={styles.statusCard}>
          <View style={styles.statusRow}>
            <Shield size={20} color={Colors.chains.solana} />
            <Text style={styles.statusText}>
              Mobile Wallet Adapter
            </Text>
          </View>
          <Text style={styles.statusSubtext}>
            支持 Solana dApp 通过深度链接调起钱包
          </Text>
        </View>

        {/* Pending Request */}
        {pendingRequest && (
          <View style={styles.requestCard}>
            <View style={styles.requestHeader}>
              <Globe size={24} color={Colors.primary.main} />
              <View style={styles.requestHeaderInfo}>
                <Text style={styles.requestTitle}>
                  {getRequestTypeName(pendingRequest.type)}
                </Text>
                <Text style={styles.requestApp}>
                  {pendingRequest.appIdentity.name || '未知应用'}
                </Text>
              </View>
            </View>

            <View style={styles.requestDetails}>
              {pendingRequest.appIdentity.uri && (
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>来源</Text>
                  <Text style={styles.detailValue}>
                    {pendingRequest.appIdentity.uri}
                  </Text>
                </View>
              )}
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>类型</Text>
                <Text style={styles.detailValue}>
                  {getRequestTypeName(pendingRequest.type)}
                </Text>
              </View>
            </View>

            <View style={styles.requestActions}>
              <Pressable
                style={[styles.actionButton, styles.rejectButton]}
                onPress={handleReject}
                disabled={isProcessing}>
                <XCircle size={20} color={Colors.status.error} />
                <Text style={styles.rejectButtonText}>拒绝</Text>
              </Pressable>

              <Pressable
                style={[styles.actionButton, styles.approveButton]}
                onPress={handleApprove}
                disabled={isProcessing}>
                {isProcessing ? (
                  <ActivityIndicator size="small" color={Colors.primary.contrast} />
                ) : (
                  <>
                    <CheckCircle size={20} color={Colors.primary.contrast} />
                    <Text style={styles.approveButtonText}>批准</Text>
                  </>
                )}
              </Pressable>
            </View>
          </View>
        )}

        {/* Sessions List */}
        <View style={styles.sectionHeader}>
          <Key size={18} color={Colors.text.secondary} />
          <Text style={styles.sectionTitle}>已授权的应用</Text>
          {sessions.length > 0 && (
            <Pressable onPress={clearAllSessions}>
              <Text style={styles.clearText}>清除全部</Text>
            </Pressable>
          )}
        </View>

        {sessions.length === 0 ? (
          <View style={styles.emptyState}>
            <Shield size={48} color={Colors.text.disabled} />
            <Text style={styles.emptyTitle}>暂无授权</Text>
            <Text style={styles.emptySubtitle}>
              Solana dApp 请求连接时会在这里显示
            </Text>
          </View>
        ) : (
          sessions.map(session => (
            <View key={session.id} style={styles.sessionCard}>
              <View style={styles.sessionIcon}>
                <Globe size={24} color={Colors.chains.solana} />
              </View>

              <View style={styles.sessionInfo}>
                <Text style={styles.sessionName}>
                  {session.appIdentity.name || '未知应用'}
                </Text>
                {session.appIdentity.uri && (
                  <Text style={styles.sessionUrl} numberOfLines={1}>
                    {session.appIdentity.uri}
                  </Text>
                )}
                <Text style={styles.sessionTime}>
                  授权于 {formatTime(session.createdAt)}
                </Text>
              </View>

              <Pressable
                style={styles.removeButton}
                onPress={() => removeSession(session.id)}>
                <X size={18} color={Colors.status.error} />
              </Pressable>
            </View>
          ))
        )}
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
    paddingBottom: 100,
  },
  statusCard: {
    backgroundColor: Colors.chains.solana + '15',
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    marginBottom: Spacing.lg,
    borderWidth: 1,
    borderColor: Colors.chains.solana + '30',
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statusText: {
    ...Typography.subtitle,
    color: Colors.chains.solana,
    marginLeft: Spacing.sm,
  },
  statusSubtext: {
    ...Typography.caption,
    color: Colors.text.secondary,
    marginTop: Spacing.xs,
    marginLeft: 28,
  },
  requestCard: {
    backgroundColor: Colors.background.secondary,
    borderRadius: BorderRadius.lg,
    padding: Spacing.lg,
    marginBottom: Spacing.xl,
    borderWidth: 1,
    borderColor: Colors.primary.main + '50',
  },
  requestHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.lg,
  },
  requestHeaderInfo: {
    marginLeft: Spacing.md,
  },
  requestTitle: {
    ...Typography.subtitle,
    color: Colors.text.primary,
  },
  requestApp: {
    ...Typography.caption,
    color: Colors.text.secondary,
  },
  requestDetails: {
    backgroundColor: Colors.background.primary,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    marginBottom: Spacing.lg,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: Spacing.xs,
  },
  detailLabel: {
    ...Typography.caption,
    color: Colors.text.tertiary,
  },
  detailValue: {
    ...Typography.caption,
    color: Colors.text.primary,
    flex: 1,
    textAlign: 'right',
    marginLeft: Spacing.md,
  },
  requestActions: {
    flexDirection: 'row',
    gap: Spacing.md,
  },
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    height: 48,
    borderRadius: BorderRadius.md,
    gap: Spacing.sm,
  },
  rejectButton: {
    backgroundColor: Colors.status.error + '20',
  },
  approveButton: {
    backgroundColor: Colors.primary.main,
  },
  rejectButtonText: {
    ...Typography.label,
    color: Colors.status.error,
  },
  approveButtonText: {
    ...Typography.label,
    color: Colors.primary.contrast,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  sectionTitle: {
    ...Typography.subtitle,
    color: Colors.text.primary,
    marginLeft: Spacing.sm,
    flex: 1,
  },
  clearText: {
    ...Typography.caption,
    color: Colors.status.error,
  },
  emptyState: {
    backgroundColor: Colors.background.secondary,
    borderRadius: BorderRadius.md,
    padding: Spacing.xxl,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.border.default,
  },
  emptyTitle: {
    ...Typography.subtitle,
    color: Colors.text.secondary,
    marginTop: Spacing.md,
  },
  emptySubtitle: {
    ...Typography.caption,
    color: Colors.text.tertiary,
    textAlign: 'center',
    marginTop: Spacing.xs,
  },
  sessionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.background.secondary,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    marginBottom: Spacing.sm,
    borderWidth: 1,
    borderColor: Colors.border.default,
  },
  sessionIcon: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: Colors.chains.solana + '15',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: Spacing.md,
  },
  sessionInfo: {
    flex: 1,
  },
  sessionName: {
    ...Typography.body,
    color: Colors.text.primary,
    fontWeight: '600',
  },
  sessionUrl: {
    ...Typography.caption,
    color: Colors.text.tertiary,
    marginTop: 2,
  },
  sessionTime: {
    ...Typography.caption,
    color: Colors.text.tertiary,
    marginTop: 2,
  },
  removeButton: {
    padding: Spacing.sm,
  },
});

