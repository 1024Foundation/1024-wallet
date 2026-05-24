/**
 * Connections Screen
 *
 * WalletConnect 会话管理
 */

import { useFocusEffect } from '@react-navigation/native';
import {
  Link2,
  Link2Off,
  QrCode,
  Trash2,
  Wifi,
} from 'lucide-react-native';
import React, { useCallback, useState } from 'react';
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

import { Header, Screen } from '@components/common';
import { Colors } from '@theme/colors';
import { BorderRadius, Spacing } from '@theme/spacing';
import { Typography } from '@theme/typography';

import { useWalletConnectStore } from '../../store';

export function ConnectionsScreen() {

  const {
    isInitialized,
    isConnecting,
    sessions,
    pendingProposal,
    initialize,
    pair,
    approveProposal,
    rejectProposal,
    disconnectSession,
    disconnectAllSessions,
    refreshSessions,
  } = useWalletConnectStore();

  const [showPairModal, setShowPairModal] = useState(false);
  const [pairUri, setPairUri] = useState('');

  // 初始化 WalletConnect
  useFocusEffect(
    useCallback(() => {
      if (!isInitialized) {
        initialize();
      } else {
        refreshSessions();
      }
    }, [isInitialized, initialize, refreshSessions])
  );

  // 处理配对
  const handlePair = async () => {
    if (!pairUri.trim()) return;

    try {
      await pair(pairUri.trim());
      setShowPairModal(false);
      setPairUri('');
    } catch (error) {
      Alert.alert('连接失败', error instanceof Error ? error.message : '未知错误');
    }
  };

  // 处理断开连接
  const handleDisconnect = (topic: string, name: string) => {
    Alert.alert(
      '断开连接',
      `确定要断开与 ${name} 的连接吗？`,
      [
        { text: '取消', style: 'cancel' },
        {
          text: '断开',
          style: 'destructive',
          onPress: () => disconnectSession(topic),
        },
      ]
    );
  };

  // 处理断开所有连接
  const handleDisconnectAll = () => {
    if (sessions.length === 0) return;

    Alert.alert(
      '断开所有连接',
      '确定要断开所有 WalletConnect 连接吗？',
      [
        { text: '取消', style: 'cancel' },
        {
          text: '断开全部',
          style: 'destructive',
          onPress: () => disconnectAllSessions(),
        },
      ]
    );
  };

  // 格式化过期时间
  const formatExpiry = (expiry: number): string => {
    const now = Date.now() / 1000;
    const remaining = expiry - now;

    if (remaining < 0) return '已过期';
    if (remaining < 3600) return `${Math.floor(remaining / 60)} 分钟`;
    if (remaining < 86400) return `${Math.floor(remaining / 3600)} 小时`;
    return `${Math.floor(remaining / 86400)} 天`;
  };

  return (
    <Screen>
      <Header title="连接管理" />

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}>
        {/* Status */}
        <View style={styles.statusCard}>
          <View style={styles.statusRow}>
            <Wifi
              size={20}
              color={isInitialized ? Colors.status.success : Colors.text.tertiary}
            />
            <Text style={styles.statusText}>
              {isInitialized ? 'WalletConnect 已就绪' : '正在初始化...'}
            </Text>
          </View>
        </View>

        {/* Actions */}
        <View style={styles.actionsRow}>
          <Pressable
            style={({ pressed }) => [styles.actionButton, pressed && styles.pressed]}
            onPress={() => setShowPairModal(true)}>
            <QrCode size={20} color={Colors.primary.main} />
            <Text style={styles.actionText}>连接 dApp</Text>
          </Pressable>

          {sessions.length > 0 && (
            <Pressable
              style={({ pressed }) => [
                styles.actionButton,
                styles.dangerButton,
                pressed && styles.pressed,
              ]}
              onPress={handleDisconnectAll}>
              <Link2Off size={20} color={Colors.status.error} />
              <Text style={[styles.actionText, styles.dangerText]}>断开全部</Text>
            </Pressable>
          )}
        </View>

        {/* Sessions List */}
        <Text style={styles.sectionTitle}>已连接的应用</Text>

        {isConnecting && (
          <View style={styles.loadingContainer}>
            <ActivityIndicator color={Colors.primary.main} />
            <Text style={styles.loadingText}>正在连接...</Text>
          </View>
        )}

        {sessions.length === 0 && !isConnecting ? (
          <View style={styles.emptyState}>
            <Link2 size={48} color={Colors.text.disabled} />
            <Text style={styles.emptyTitle}>暂无连接</Text>
            <Text style={styles.emptySubtitle}>
              点击上方按钮连接 dApp，或扫描二维码
            </Text>
          </View>
        ) : (
          sessions.map(session => (
            <View key={session.topic} style={styles.sessionCard}>
              <View style={styles.sessionIcon}>
                {session.peerMeta.icons[0] ? (
                  <Text style={styles.sessionEmoji}>🔗</Text>
                ) : (
                  <Link2 size={24} color={Colors.primary.main} />
                )}
              </View>

              <View style={styles.sessionInfo}>
                <Text style={styles.sessionName}>{session.peerMeta.name}</Text>
                <Text style={styles.sessionUrl} numberOfLines={1}>
                  {session.peerMeta.url}
                </Text>
                <Text style={styles.sessionExpiry}>
                  过期: {formatExpiry(session.expiry)}
                </Text>
              </View>

              <Pressable
                style={styles.disconnectButton}
                onPress={() => handleDisconnect(session.topic, session.peerMeta.name)}>
                <Trash2 size={18} color={Colors.status.error} />
              </Pressable>
            </View>
          ))
        )}
      </ScrollView>

      {/* Pair Modal */}
      <Modal
        visible={showPairModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowPairModal(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>连接 dApp</Text>
            <Text style={styles.modalSubtitle}>
              粘贴 WalletConnect URI 或扫描二维码
            </Text>

            <TextInput
              style={styles.uriInput}
              placeholder="wc:..."
              placeholderTextColor={Colors.text.tertiary}
              value={pairUri}
              onChangeText={setPairUri}
              autoCapitalize="none"
              autoCorrect={false}
              multiline
            />

            <View style={styles.modalActions}>
              <Pressable
                style={[styles.modalButton, styles.cancelButton]}
                onPress={() => {
                  setShowPairModal(false);
                  setPairUri('');
                }}>
                <Text style={styles.cancelButtonText}>取消</Text>
              </Pressable>

              <Pressable
                style={[styles.modalButton, styles.confirmButton]}
                onPress={handlePair}>
                <Text style={styles.confirmButtonText}>连接</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>

      {/* Session Proposal Modal */}
      {pendingProposal && (
        <Modal visible transparent animationType="fade">
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <Text style={styles.modalTitle}>连接请求</Text>

              <View style={styles.proposalInfo}>
                <Text style={styles.proposalName}>
                  {pendingProposal.params.proposer.metadata.name}
                </Text>
                <Text style={styles.proposalUrl}>
                  {pendingProposal.params.proposer.metadata.url}
                </Text>
                <Text style={styles.proposalDescription}>
                  {pendingProposal.params.proposer.metadata.description}
                </Text>
              </View>

              <View style={styles.modalActions}>
                <Pressable
                  style={[styles.modalButton, styles.cancelButton]}
                  onPress={() => rejectProposal()}>
                  <Text style={styles.cancelButtonText}>拒绝</Text>
                </Pressable>

                <Pressable
                  style={[styles.modalButton, styles.confirmButton]}
                  onPress={() => approveProposal()}>
                  <Text style={styles.confirmButtonText}>连接</Text>
                </Pressable>
              </View>
            </View>
          </View>
        </Modal>
      )}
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
    backgroundColor: Colors.background.secondary,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    marginBottom: Spacing.lg,
    borderWidth: 1,
    borderColor: Colors.border.default,
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statusText: {
    ...Typography.body,
    color: Colors.text.secondary,
    marginLeft: Spacing.sm,
  },
  actionsRow: {
    flexDirection: 'row',
    gap: Spacing.md,
    marginBottom: Spacing.xl,
  },
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.primary.main + '20',
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    gap: Spacing.sm,
  },
  dangerButton: {
    backgroundColor: Colors.status.error + '20',
  },
  actionText: {
    ...Typography.label,
    color: Colors.primary.main,
  },
  dangerText: {
    color: Colors.status.error,
  },
  sectionTitle: {
    ...Typography.subtitle,
    color: Colors.text.primary,
    marginBottom: Spacing.md,
  },
  loadingContainer: {
    alignItems: 'center',
    padding: Spacing.xl,
  },
  loadingText: {
    ...Typography.body,
    color: Colors.text.secondary,
    marginTop: Spacing.sm,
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
    backgroundColor: Colors.background.tertiary,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: Spacing.md,
  },
  sessionEmoji: {
    fontSize: 24,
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
  sessionExpiry: {
    ...Typography.caption,
    color: Colors.text.tertiary,
    marginTop: 2,
  },
  disconnectButton: {
    padding: Spacing.sm,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: Spacing.xl,
  },
  modalContent: {
    width: '100%',
    backgroundColor: Colors.background.secondary,
    borderRadius: BorderRadius.lg,
    padding: Spacing.xl,
  },
  modalTitle: {
    ...Typography.h3,
    color: Colors.text.primary,
    textAlign: 'center',
    marginBottom: Spacing.sm,
  },
  modalSubtitle: {
    ...Typography.body,
    color: Colors.text.secondary,
    textAlign: 'center',
    marginBottom: Spacing.lg,
  },
  uriInput: {
    backgroundColor: Colors.background.primary,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    color: Colors.text.primary,
    fontSize: 14,
    fontFamily: 'monospace',
    minHeight: 80,
    borderWidth: 1,
    borderColor: Colors.border.default,
  },
  proposalInfo: {
    backgroundColor: Colors.background.primary,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    marginBottom: Spacing.lg,
  },
  proposalName: {
    ...Typography.subtitle,
    color: Colors.text.primary,
    marginBottom: Spacing.xs,
  },
  proposalUrl: {
    ...Typography.caption,
    color: Colors.primary.main,
    marginBottom: Spacing.sm,
  },
  proposalDescription: {
    ...Typography.body,
    color: Colors.text.secondary,
  },
  modalActions: {
    flexDirection: 'row',
    gap: Spacing.md,
    marginTop: Spacing.lg,
  },
  modalButton: {
    flex: 1,
    height: 48,
    borderRadius: BorderRadius.md,
    justifyContent: 'center',
    alignItems: 'center',
  },
  cancelButton: {
    backgroundColor: Colors.background.tertiary,
  },
  confirmButton: {
    backgroundColor: Colors.primary.main,
  },
  cancelButtonText: {
    ...Typography.label,
    color: Colors.text.primary,
  },
  confirmButtonText: {
    ...Typography.label,
    color: Colors.primary.contrast,
  },
  pressed: {
    opacity: 0.9,
  },
});

