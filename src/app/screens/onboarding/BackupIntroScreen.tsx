/**
 * Backup Intro Screen
 */

import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { AlertTriangle, ShieldAlert, Eye, Share2 } from 'lucide-react-native';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Header, Screen } from '@components/common';
import type { OnboardingStackParamList } from '@navigation/types';
import { Colors } from '@theme/colors';
import { BorderRadius, Spacing } from '@theme/spacing';
import { Typography } from '@theme/typography';

type NavigationProp = NativeStackNavigationProp<OnboardingStackParamList, 'BackupIntro'>;

const WARNINGS = [
  {
    icon: AlertTriangle,
    text: '丢失助记词将无法恢复您的钱包',
  },
  {
    icon: Eye,
    text: '不要截图或将助记词存储在云端',
  },
  {
    icon: Share2,
    text: '永远不要与任何人分享您的助记词',
  },
];

export function BackupIntroScreen() {
  const navigation = useNavigation<NavigationProp>();

  const handleBackupNow = () => {
    navigation.navigate('RevealRecoveryPhrase');
  };

  const handleRemindLater = () => {
    // TODO: 设置 backupPending = true
    navigation.navigate('OnboardingFinish');
  };

  return (
    <Screen>
      <Header title="备份钱包" showBack={false} />

      <View style={styles.content}>
        <View style={styles.iconContainer}>
          <ShieldAlert size={64} color={Colors.accent.main} />
        </View>

        <Text style={styles.title}>保护您的钱包</Text>
        <Text style={styles.subtitle}>
          您的助记词是恢复钱包的唯一方式
        </Text>

        <View style={styles.warningsContainer}>
          {WARNINGS.map((warning, index) => (
            <View key={index} style={styles.warningRow}>
              <warning.icon size={24} color={Colors.accent.main} />
              <Text style={styles.warningText}>{warning.text}</Text>
            </View>
          ))}
        </View>
      </View>

      <View style={styles.footer}>
        <Pressable
          style={({ pressed }) => [styles.backupButton, pressed && styles.pressed]}
          onPress={handleBackupNow}>
          <Text style={styles.backupButtonText}>立即备份</Text>
        </Pressable>

        <Pressable
          style={({ pressed }) => [styles.laterButton, pressed && styles.pressed]}
          onPress={handleRemindLater}>
          <Text style={styles.laterButtonText}>稍后提醒</Text>
        </Pressable>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    flex: 1,
    paddingHorizontal: Spacing.xl,
    paddingTop: Spacing.xxl,
  },
  iconContainer: {
    alignSelf: 'center',
    width: 120,
    height: 120,
    borderRadius: 30,
    backgroundColor: 'rgba(255, 129, 39, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: Spacing.xl,
  },
  title: {
    ...Typography.titleLarge,
    color: Colors.text.primary,
    textAlign: 'center',
    marginBottom: Spacing.sm,
  },
  subtitle: {
    ...Typography.body,
    color: Colors.text.secondary,
    textAlign: 'center',
    marginBottom: Spacing.xxl,
  },
  warningsContainer: {
    backgroundColor: Colors.background.secondary,
    borderRadius: BorderRadius.md,
    padding: Spacing.lg,
    borderWidth: 1,
    borderColor: Colors.border.default,
  },
  warningRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  warningText: {
    ...Typography.body,
    color: Colors.text.secondary,
    marginLeft: Spacing.md,
    flex: 1,
  },
  footer: {
    padding: Spacing.xl,
  },
  backupButton: {
    height: 56,
    backgroundColor: Colors.accent.main,
    borderRadius: BorderRadius.md,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  backupButtonText: {
    ...Typography.label,
    color: Colors.accent.contrast,
    fontWeight: '600',
  },
  laterButton: {
    height: 56,
    backgroundColor: Colors.background.secondary,
    borderRadius: BorderRadius.md,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.border.default,
  },
  laterButtonText: {
    ...Typography.label,
    color: Colors.text.secondary,
  },
  pressed: {
    opacity: 0.9,
  },
});

