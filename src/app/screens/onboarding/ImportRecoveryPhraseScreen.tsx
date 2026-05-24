/**
 * Import Recovery Phrase Screen
 */

import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import React, { useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

import { useWalletStore } from '@app/store';
import { Header, Screen } from '@components/common';
import type { OnboardingStackParamList } from '@navigation/types';
import { Colors } from '@theme/colors';
import { BorderRadius, Spacing } from '@theme/spacing';
import { Typography } from '@theme/typography';

type NavigationProp = NativeStackNavigationProp<OnboardingStackParamList, 'ImportRecoveryPhrase'>;

export function ImportRecoveryPhraseScreen() {
  const navigation = useNavigation<NavigationProp>();
  const [phrase, setPhrase] = useState('');
  const [isImporting, setIsImporting] = useState(false);
  const [importError, setImportError] = useState('');

  const { importWallet, tempPassword } = useWalletStore();

  const wordCount = phrase.trim().split(/\s+/).filter(w => w.length > 0).length;
  const isValid = wordCount === 12 || wordCount === 24;

  const handleImport = async () => {
    if (!tempPassword) {
      setImportError('密码未设置，请返回重新设置');
      return;
    }

    setIsImporting(true);
    setImportError('');

    try {
      await importWallet(phrase.trim(), tempPassword);
      navigation.navigate('OnboardingFinish');
    } catch (err) {
      setImportError((err as Error).message || '导入失败，请检查助记词');
    } finally {
      setIsImporting(false);
    }
  };

  return (
    <Screen>
      <Header title="导入钱包" />

      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
        <Text style={styles.description}>
          输入您的 12 或 24 个助记词，用空格分隔。
        </Text>

        <View style={styles.inputContainer}>
          <TextInput
            style={styles.phraseInput}
            placeholder="输入助记词..."
            placeholderTextColor={Colors.text.tertiary}
            multiline
            value={phrase}
            onChangeText={setPhrase}
            autoCapitalize="none"
            autoCorrect={false}
            secureTextEntry={false}
          />
        </View>

        <Text style={styles.wordCount}>
          {wordCount} / {wordCount <= 12 ? 12 : 24} 个单词
        </Text>

        {importError ? <Text style={styles.errorText}>{importError}</Text> : null}

        <View style={styles.warningBox}>
          <Text style={styles.warningTitle}>⚠️ 安全提示</Text>
          <Text style={styles.warningText}>
            • 永远不要与任何人分享您的助记词{'\n'}
            • 确保没有人在看您的屏幕{'\n'}
            • 我们永远不会主动索要您的助记词
          </Text>
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <Pressable
          style={({ pressed }) => [
            styles.importButton,
            (!isValid || isImporting) && styles.disabledButton,
            pressed && isValid && !isImporting && styles.pressed,
          ]}
          onPress={handleImport}
          disabled={!isValid || isImporting}>
          {isImporting ? (
            <ActivityIndicator color={Colors.primary.contrast} />
          ) : (
            <Text style={[styles.importButtonText, !isValid && styles.disabledText]}>
              导入钱包
            </Text>
          )}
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
  description: {
    ...Typography.body,
    color: Colors.text.secondary,
    textAlign: 'center',
    marginBottom: Spacing.xl,
  },
  inputContainer: {
    backgroundColor: Colors.background.secondary,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    borderColor: Colors.border.default,
    padding: Spacing.md,
    minHeight: 150,
    marginBottom: Spacing.md,
  },
  phraseInput: {
    ...Typography.body,
    color: Colors.text.primary,
    textAlignVertical: 'top',
    minHeight: 120,
  },
  wordCount: {
    ...Typography.caption,
    color: Colors.text.tertiary,
    textAlign: 'right',
    marginBottom: Spacing.xl,
  },
  warningBox: {
    backgroundColor: 'rgba(255, 129, 39, 0.1)',
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    borderWidth: 1,
    borderColor: 'rgba(255, 129, 39, 0.3)',
  },
  warningTitle: {
    ...Typography.subtitle,
    color: Colors.accent.main,
    marginBottom: Spacing.xs,
  },
  warningText: {
    ...Typography.bodySmall,
    color: Colors.text.secondary,
    lineHeight: 22,
  },
  footer: {
    padding: Spacing.xl,
  },
  importButton: {
    height: 56,
    backgroundColor: Colors.primary.main,
    borderRadius: BorderRadius.md,
    justifyContent: 'center',
    alignItems: 'center',
  },
  importButtonText: {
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
  errorText: {
    ...Typography.bodySmall,
    color: Colors.status.error,
    textAlign: 'center',
    marginBottom: Spacing.md,
  },
});

