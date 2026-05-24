/**
 * Receive Screen
 */

import { Copy, Share2 } from 'lucide-react-native';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Header, Screen } from '@components/common';
import { Colors } from '@theme/colors';
import { BorderRadius, Spacing } from '@theme/spacing';
import { Typography } from '@theme/typography';

const MOCK_ADDRESS = '0x1234567890abcdef1234567890abcdef12345678';

export function ReceiveScreen() {
  const handleCopy = () => {
    // TODO: 复制地址到剪贴板
  };

  const handleShare = () => {
    // TODO: 打开系统分享
  };

  return (
    <Screen>
      <Header title="接收" />

      <View style={styles.content}>
        {/* Network Selector */}
        <View style={styles.networkPill}>
          <View style={styles.networkDot} />
          <Text style={styles.networkText}>Ethereum Mainnet</Text>
        </View>

        {/* QR Code Placeholder */}
        <View style={styles.qrContainer}>
          <View style={styles.qrPlaceholder}>
            <Text style={styles.qrText}>QR Code</Text>
          </View>
        </View>

        {/* Address */}
        <View style={styles.addressContainer}>
          <Text style={styles.addressLabel}>您的地址</Text>
          <Text style={styles.address}>{MOCK_ADDRESS}</Text>
        </View>

        {/* Actions */}
        <View style={styles.actions}>
          <Pressable
            style={({ pressed }) => [styles.actionButton, pressed && styles.pressed]}
            onPress={handleCopy}>
            <Copy size={20} color={Colors.primary.main} />
            <Text style={styles.actionText}>复制地址</Text>
          </Pressable>

          <Pressable
            style={({ pressed }) => [styles.actionButton, pressed && styles.pressed]}
            onPress={handleShare}>
            <Share2 size={20} color={Colors.primary.main} />
            <Text style={styles.actionText}>分享</Text>
          </Pressable>
        </View>

        {/* Warning */}
        <View style={styles.warningBox}>
          <Text style={styles.warningText}>
            ⚠️ 只接收 Ethereum 网络上的资产。发送其他网络的资产可能导致永久丢失。
          </Text>
        </View>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    flex: 1,
    paddingHorizontal: Spacing.xl,
    paddingTop: Spacing.xl,
    alignItems: 'center',
  },
  networkPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.background.secondary,
    borderRadius: BorderRadius.full,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    marginBottom: Spacing.xl,
    borderWidth: 1,
    borderColor: Colors.border.default,
  },
  networkDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: Colors.chains.ethereum,
    marginRight: Spacing.sm,
  },
  networkText: {
    ...Typography.label,
    color: Colors.text.primary,
  },
  qrContainer: {
    backgroundColor: Colors.white,
    borderRadius: BorderRadius.lg,
    padding: Spacing.lg,
    marginBottom: Spacing.xl,
  },
  qrPlaceholder: {
    width: 200,
    height: 200,
    backgroundColor: Colors.background.tertiary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  qrText: {
    ...Typography.body,
    color: Colors.text.tertiary,
  },
  addressContainer: {
    alignItems: 'center',
    marginBottom: Spacing.xl,
  },
  addressLabel: {
    ...Typography.caption,
    color: Colors.text.tertiary,
    marginBottom: Spacing.xs,
  },
  address: {
    ...Typography.mono,
    color: Colors.text.primary,
    fontSize: 12,
    textAlign: 'center',
  },
  actions: {
    flexDirection: 'row',
    marginBottom: Spacing.xl,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.background.secondary,
    borderRadius: BorderRadius.md,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    marginHorizontal: Spacing.sm,
    borderWidth: 1,
    borderColor: Colors.border.default,
  },
  actionText: {
    ...Typography.label,
    color: Colors.primary.main,
    marginLeft: Spacing.sm,
  },
  warningBox: {
    backgroundColor: 'rgba(255, 129, 39, 0.1)',
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    borderWidth: 1,
    borderColor: 'rgba(255, 129, 39, 0.3)',
  },
  warningText: {
    ...Typography.bodySmall,
    color: Colors.text.secondary,
    textAlign: 'center',
  },
  pressed: {
    opacity: 0.9,
  },
});

