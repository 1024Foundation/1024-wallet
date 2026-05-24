/**
 * Create Or Import Screen
 *
 * 选择创建新钱包或导入现有钱包
 */

import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Download, Plus } from 'lucide-react-native';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Header, Screen } from '@components/common';
import type { OnboardingStackParamList } from '@navigation/types';
import { Colors } from '@theme/colors';
import { BorderRadius, Spacing } from '@theme/spacing';
import { Typography } from '@theme/typography';

type NavigationProp = NativeStackNavigationProp<OnboardingStackParamList, 'CreateOrImport'>;

export function CreateOrImportScreen() {
  const navigation = useNavigation<NavigationProp>();

  return (
    <Screen>
      <Header title="设置钱包" />

      <View style={styles.content}>
        <Text style={styles.description}>选择如何设置您的钱包</Text>

        {/* Create New Wallet */}
        <Pressable
          style={({ pressed }) => [styles.optionCard, pressed && styles.pressed]}
          onPress={() => navigation.navigate('TermsAndPrivacy', { mode: 'create' })}>
          <View style={styles.optionIconContainer}>
            <Plus size={32} color={Colors.primary.main} />
          </View>
          <View style={styles.optionContent}>
            <Text style={styles.optionTitle}>创建新钱包</Text>
            <Text style={styles.optionDescription}>
              生成新的助记词，创建全新的钱包
            </Text>
          </View>
        </Pressable>

        {/* Import Wallet */}
        <Pressable
          style={({ pressed }) => [styles.optionCard, pressed && styles.pressed]}
          onPress={() => navigation.navigate('TermsAndPrivacy', { mode: 'import' })}>
          <View style={styles.optionIconContainer}>
            <Download size={32} color={Colors.accent.main} />
          </View>
          <View style={styles.optionContent}>
            <Text style={styles.optionTitle}>导入钱包</Text>
            <Text style={styles.optionDescription}>
              使用助记词或私钥恢复现有钱包
            </Text>
          </View>
        </Pressable>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    flex: 1,
    paddingHorizontal: Spacing.xl,
    paddingTop: Spacing.xl,
  },
  description: {
    ...Typography.body,
    color: Colors.text.secondary,
    textAlign: 'center',
    marginBottom: Spacing.xxl,
  },
  optionCard: {
    flexDirection: 'row',
    backgroundColor: Colors.background.secondary,
    borderRadius: BorderRadius.lg,
    padding: Spacing.lg,
    marginBottom: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.border.default,
  },
  optionIconContainer: {
    width: 64,
    height: 64,
    borderRadius: BorderRadius.md,
    backgroundColor: Colors.background.tertiary,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: Spacing.md,
  },
  optionContent: {
    flex: 1,
    justifyContent: 'center',
  },
  optionTitle: {
    ...Typography.subtitle,
    color: Colors.text.primary,
    marginBottom: 4,
  },
  optionDescription: {
    ...Typography.bodySmall,
    color: Colors.text.secondary,
  },
  pressed: {
    opacity: 0.9,
    borderColor: Colors.primary.main,
  },
});

