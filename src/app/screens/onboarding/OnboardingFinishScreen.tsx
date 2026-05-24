/**
 * Onboarding Finish Screen
 */

import { CheckCircle } from 'lucide-react-native';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Screen } from '@components/common';
import { Colors } from '@theme/colors';
import { BorderRadius, Spacing } from '@theme/spacing';
import { Typography } from '@theme/typography';

interface OnboardingFinishScreenProps {
  onFinish: () => void;
}

export function OnboardingFinishScreen({ onFinish }: OnboardingFinishScreenProps) {
  return (
    <Screen>
      <View style={styles.content}>
        <View style={styles.iconContainer}>
          <CheckCircle size={80} color={Colors.primary.main} />
        </View>

        <Text style={styles.title}>钱包创建成功！</Text>
        <Text style={styles.subtitle}>
          您的钱包已准备就绪{'\n'}开始探索 Web3 世界吧
        </Text>

        <View style={styles.features}>
          <View style={styles.featureRow}>
            <Text style={styles.featureIcon}>💰</Text>
            <Text style={styles.featureText}>管理多链资产</Text>
          </View>
          <View style={styles.featureRow}>
            <Text style={styles.featureIcon}>🔗</Text>
            <Text style={styles.featureText}>连接 dApps</Text>
          </View>
          <View style={styles.featureRow}>
            <Text style={styles.featureIcon}>🔒</Text>
            <Text style={styles.featureText}>安全交易</Text>
          </View>
        </View>
      </View>

      <View style={styles.footer}>
        <Pressable
          style={({ pressed }) => [styles.startButton, pressed && styles.pressed]}
          onPress={onFinish}>
          <Text style={styles.startButtonText}>进入钱包</Text>
        </Pressable>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: Spacing.xl,
  },
  iconContainer: {
    width: 160,
    height: 160,
    borderRadius: 40,
    backgroundColor: 'rgba(76, 248, 240, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: Spacing.xxl,
  },
  title: {
    ...Typography.displayLarge,
    color: Colors.text.primary,
    marginBottom: Spacing.md,
  },
  subtitle: {
    ...Typography.body,
    color: Colors.text.secondary,
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: Spacing.xxl,
  },
  features: {
    alignSelf: 'stretch',
    backgroundColor: Colors.background.secondary,
    borderRadius: BorderRadius.lg,
    padding: Spacing.lg,
    borderWidth: 1,
    borderColor: Colors.border.default,
  },
  featureRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  featureIcon: {
    fontSize: 24,
    marginRight: Spacing.md,
  },
  featureText: {
    ...Typography.body,
    color: Colors.text.secondary,
  },
  footer: {
    padding: Spacing.xl,
  },
  startButton: {
    height: 56,
    backgroundColor: Colors.primary.main,
    borderRadius: BorderRadius.md,
    justifyContent: 'center',
    alignItems: 'center',
  },
  startButtonText: {
    ...Typography.label,
    color: Colors.primary.contrast,
    fontWeight: '600',
  },
  pressed: {
    opacity: 0.9,
  },
});

