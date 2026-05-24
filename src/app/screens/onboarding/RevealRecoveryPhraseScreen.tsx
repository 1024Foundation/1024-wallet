/**
 * Reveal Recovery Phrase Screen
 */

import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { EyeOff } from 'lucide-react-native';
import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { useWalletStore } from '@app/store';
import { Header, Screen } from '@components/common';
import type { OnboardingStackParamList } from '@navigation/types';
import { Colors } from '@theme/colors';
import { BorderRadius, Spacing } from '@theme/spacing';
import { Typography } from '@theme/typography';

type NavigationProp = NativeStackNavigationProp<OnboardingStackParamList, 'RevealRecoveryPhrase'>;

export function RevealRecoveryPhraseScreen() {
  const navigation = useNavigation<NavigationProp>();
  const [isRevealed, setIsRevealed] = useState(false);
  const [confirmed, setConfirmed] = useState(false);

  // 从 store 获取助记词
  const { tempMnemonic } = useWalletStore();
  const phraseWords = tempMnemonic || [];

  return (
    <Screen>
      <Header title="助记词" />

      <View style={styles.content}>
        <Text style={styles.description}>
          请按顺序抄写这些单词，并妥善保管。
        </Text>

        {/* Phrase Grid */}
        <Pressable
          style={styles.phraseContainer}
          onPressIn={() => setIsRevealed(true)}
          onPressOut={() => setIsRevealed(false)}>
          {isRevealed ? (
            <View style={styles.phraseGrid}>
              {phraseWords.map((word, index) => (
                <View key={index} style={styles.wordChip}>
                  <Text style={styles.wordIndex}>{index + 1}</Text>
                  <Text style={styles.wordText}>{word}</Text>
                </View>
              ))}
            </View>
          ) : (
            <View style={styles.hiddenOverlay}>
              <EyeOff size={48} color={Colors.text.tertiary} />
              <Text style={styles.hiddenText}>长按显示助记词</Text>
            </View>
          )}
        </Pressable>

        {/* Confirm Checkbox */}
        <Pressable
          style={styles.checkboxRow}
          onPress={() => setConfirmed(!confirmed)}>
          <View style={[styles.checkbox, confirmed && styles.checkboxChecked]}>
            {confirmed && <Text style={styles.checkmark}>✓</Text>}
          </View>
          <Text style={styles.checkboxLabel}>我已安全保存助记词</Text>
        </Pressable>
      </View>

      <View style={styles.footer}>
        <Pressable
          style={({ pressed }) => [
            styles.continueButton,
            !confirmed && styles.disabledButton,
            pressed && confirmed && styles.pressed,
          ]}
          onPress={() => navigation.navigate('ConfirmRecoveryPhrase')}
          disabled={!confirmed}>
          <Text style={[styles.continueButtonText, !confirmed && styles.disabledText]}>
            继续
          </Text>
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
    marginBottom: Spacing.xl,
  },
  phraseContainer: {
    backgroundColor: Colors.background.secondary,
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    borderColor: Colors.border.default,
    minHeight: 280,
    marginBottom: Spacing.xl,
    overflow: 'hidden',
  },
  phraseGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    padding: Spacing.md,
  },
  wordChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.background.tertiary,
    borderRadius: BorderRadius.sm,
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs,
    margin: 4,
    width: '30%',
  },
  wordIndex: {
    ...Typography.caption,
    color: Colors.text.tertiary,
    width: 20,
  },
  wordText: {
    ...Typography.body,
    color: Colors.text.primary,
  },
  hiddenOverlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    minHeight: 280,
  },
  hiddenText: {
    ...Typography.body,
    color: Colors.text.tertiary,
    marginTop: Spacing.md,
  },
  checkboxRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: Colors.border.default,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: Spacing.sm,
  },
  checkboxChecked: {
    backgroundColor: Colors.primary.main,
    borderColor: Colors.primary.main,
  },
  checkmark: {
    color: Colors.primary.contrast,
    fontWeight: 'bold',
  },
  checkboxLabel: {
    ...Typography.body,
    color: Colors.text.secondary,
  },
  footer: {
    padding: Spacing.xl,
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

