/**
 * Account Manager Screen
 */

import { Plus, Check } from 'lucide-react-native';
import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { Header, Screen } from '@components/common';
import { Colors } from '@theme/colors';
import { BorderRadius, Spacing } from '@theme/spacing';
import { Typography } from '@theme/typography';

const MOCK_ACCOUNTS = [
  { id: '1', name: '主账户', address: '0x1234...5678', isActive: true },
  { id: '2', name: '账户 2', address: '0xabcd...ef01', isActive: false },
];

export function AccountManagerScreen() {
  return (
    <Screen>
      <Header
        title="账户管理"
        rightElement={
          <Pressable style={styles.addButton}>
            <Plus size={24} color={Colors.primary.main} />
          </Pressable>
        }
      />

      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
        {MOCK_ACCOUNTS.map(account => (
          <Pressable
            key={account.id}
            style={({ pressed }) => [
              styles.accountRow,
              account.isActive && styles.activeAccount,
              pressed && styles.pressed,
            ]}>
            <View style={styles.accountAvatar}>
              <Text style={styles.avatarText}>🦊</Text>
            </View>
            <View style={styles.accountInfo}>
              <Text style={styles.accountName}>{account.name}</Text>
              <Text style={styles.accountAddress}>{account.address}</Text>
            </View>
            {account.isActive && (
              <Check size={20} color={Colors.primary.main} />
            )}
          </Pressable>
        ))}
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
  addButton: {
    padding: Spacing.xs,
  },
  accountRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.background.secondary,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    marginBottom: Spacing.sm,
    borderWidth: 1,
    borderColor: Colors.border.default,
  },
  activeAccount: {
    borderColor: Colors.primary.main,
  },
  accountAvatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: Colors.background.tertiary,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: Spacing.md,
  },
  avatarText: {
    fontSize: 24,
  },
  accountInfo: {
    flex: 1,
  },
  accountName: {
    ...Typography.subtitle,
    color: Colors.text.primary,
    marginBottom: 2,
  },
  accountAddress: {
    ...Typography.mono,
    color: Colors.text.tertiary,
  },
  pressed: {
    opacity: 0.9,
  },
});

