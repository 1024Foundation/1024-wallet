/**
 * Terms And Privacy Screen
 */

import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { CheckSquare, Square } from 'lucide-react-native';
import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { Header, Screen } from '@components/common';
import type { OnboardingStackParamList } from '@navigation/types';
import { Colors } from '@theme/colors';
import { BorderRadius, Spacing } from '@theme/spacing';
import { Typography } from '@theme/typography';

type NavigationProp = NativeStackNavigationProp<OnboardingStackParamList, 'TermsAndPrivacy'>;
type RouteType = RouteProp<OnboardingStackParamList, 'TermsAndPrivacy'>;

export function TermsAndPrivacyScreen() {
  const navigation = useNavigation<NavigationProp>();
  const route = useRoute<RouteType>();
  const { mode } = route.params;
  const [agreed, setAgreed] = useState(false);

  const handleContinue = () => {
    navigation.navigate('SetPassword', { mode });
  };

  return (
    <Screen>
      <Header title="服务条款" />

      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
        <Text style={styles.sectionTitle}>使用条款</Text>
        <Text style={styles.content}>
          欢迎使用 Wallet1024。通过使用本应用，您同意以下条款：
          {'\n\n'}
          1. 您对您的助记词和私钥的安全负全部责任。
          {'\n\n'}
          2. 我们不存储您的任何敏感信息。
          {'\n\n'}
          3. 数字资产交易具有风险，请谨慎操作。
          {'\n\n'}
          4. 本应用按"原样"提供，不作任何明示或暗示的担保。
        </Text>

        <Text style={styles.sectionTitle}>隐私政策</Text>
        <Text style={styles.content}>
          我们重视您的隐私：
          {'\n\n'}
          • 所有密钥仅存储在您的设备本地
          {'\n\n'}
          • 我们不收集您的交易数据
          {'\n\n'}
          • 崩溃报告不包含个人信息
        </Text>
      </ScrollView>

      <View style={styles.footer}>
        <Pressable style={styles.checkboxRow} onPress={() => setAgreed(!agreed)}>
          {agreed ? (
            <CheckSquare size={24} color={Colors.primary.main} />
          ) : (
            <Square size={24} color={Colors.text.tertiary} />
          )}
          <Text style={styles.checkboxLabel}>我已阅读并同意服务条款和隐私政策</Text>
        </Pressable>

        <Pressable
          style={({ pressed }) => [
            styles.continueButton,
            !agreed && styles.disabledButton,
            pressed && agreed && styles.pressed,
          ]}
          onPress={handleContinue}
          disabled={!agreed}>
          <Text style={[styles.continueButtonText, !agreed && styles.disabledText]}>
            继续
          </Text>
        </Pressable>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: Spacing.xl,
  },
  sectionTitle: {
    ...Typography.subtitle,
    color: Colors.text.primary,
    marginBottom: Spacing.sm,
  },
  content: {
    ...Typography.body,
    color: Colors.text.secondary,
    marginBottom: Spacing.xl,
    lineHeight: 24,
  },
  footer: {
    padding: Spacing.xl,
    borderTopWidth: 1,
    borderTopColor: Colors.border.default,
  },
  checkboxRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.lg,
  },
  checkboxLabel: {
    ...Typography.body,
    color: Colors.text.secondary,
    marginLeft: Spacing.sm,
    flex: 1,
  },
  continueButton: {
    height: 56,
    backgroundColor: Colors.primary.main,
    borderRadius: BorderRadius.md,
    justifyContent: 'center',
    alignItems: 'center',
  },
  continueButtonText: {
    ...Typography.label,
    color: Colors.primary.contrast,
    fontWeight: '600',
  },
  disabledButton: {
    backgroundColor: Colors.background.tertiary,
  },
  disabledText: {
    color: Colors.text.disabled,
  },
  pressed: {
    opacity: 0.9,
  },
});

