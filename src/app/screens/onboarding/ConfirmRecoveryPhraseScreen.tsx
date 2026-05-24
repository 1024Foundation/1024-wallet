/**
 * Confirm Recovery Phrase Screen
 */

import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import React, { useState, useMemo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { useWalletStore } from '@app/store';
import { Header, Screen } from '@components/common';
import type { OnboardingStackParamList } from '@navigation/types';
import { Colors } from '@theme/colors';
import { BorderRadius, Spacing } from '@theme/spacing';
import { Typography } from '@theme/typography';

type NavigationProp = NativeStackNavigationProp<OnboardingStackParamList, 'ConfirmRecoveryPhrase'>;

export function ConfirmRecoveryPhraseScreen() {
  const navigation = useNavigation<NavigationProp>();
  const { tempMnemonic, markBackupCompleted } = useWalletStore();

  // 获取助记词
  const phraseWords = tempMnemonic || [];

  // 随机选择 3 个位置让用户确认
  const targetIndices = useMemo(() => {
    if (phraseWords.length < 12) return [2, 5, 9];
    // 随机选择 3 个不同的位置
    const indices: number[] = [];
    while (indices.length < 3) {
      const idx = Math.floor(Math.random() * phraseWords.length);
      if (!indices.includes(idx)) {
        indices.push(idx);
      }
    }
    return indices.sort((a, b) => a - b);
  }, [phraseWords.length]);

  const [selectedWords, setSelectedWords] = useState<string[]>([]);
  const [error, setError] = useState('');

  // 打乱的候选词
  const shuffledOptions = useMemo(() => {
    return [...phraseWords].sort(() => Math.random() - 0.5);
  }, [phraseWords]);

  const handleSelectWord = (word: string) => {
    if (selectedWords.includes(word)) {
      setSelectedWords(selectedWords.filter(w => w !== word));
    } else if (selectedWords.length < targetIndices.length) {
      setSelectedWords([...selectedWords, word]);
    }
    setError('');
  };

  const handleConfirm = () => {
    const isCorrect = targetIndices.every(
      (targetIdx, i) => phraseWords[targetIdx] === selectedWords[i]
    );

    if (isCorrect) {
      // 标记备份完成
      markBackupCompleted();
      navigation.navigate('OnboardingFinish');
    } else {
      setError('顺序不正确，请重试');
      setSelectedWords([]);
    }
  };

  const isComplete = selectedWords.length === targetIndices.length;

  return (
    <Screen>
      <Header title="确认助记词" />

      <View style={styles.content}>
        <Text style={styles.description}>
          请按顺序选择第 {targetIndices.map(i => i + 1).join(', ')} 个单词
        </Text>

        {/* Selected Words */}
        <View style={styles.selectedContainer}>
          {targetIndices.map((_, index) => (
            <View
              key={index}
              style={[styles.selectedSlot, selectedWords[index] && styles.selectedSlotFilled]}>
              <Text style={styles.slotIndex}>{index + 1}</Text>
              <Text style={styles.slotText}>
                {selectedWords[index] || '点击选择'}
              </Text>
            </View>
          ))}
        </View>

        {error ? <Text style={styles.error}>{error}</Text> : null}

        {/* Options */}
        <View style={styles.optionsGrid}>
          {shuffledOptions.map((word, index) => {
            const isSelected = selectedWords.includes(word);
            return (
              <Pressable
                key={index}
                style={[styles.optionChip, isSelected && styles.optionSelected]}
                onPress={() => handleSelectWord(word)}>
                <Text style={[styles.optionText, isSelected && styles.optionTextSelected]}>
                  {word}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      <View style={styles.footer}>
        <Pressable
          style={({ pressed }) => [
            styles.confirmButton,
            !isComplete && styles.disabledButton,
            pressed && isComplete && styles.pressed,
          ]}
          onPress={handleConfirm}
          disabled={!isComplete}>
          <Text style={[styles.confirmButtonText, !isComplete && styles.disabledText]}>
            确认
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
  selectedContainer: {
    marginBottom: Spacing.lg,
  },
  selectedSlot: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.background.secondary,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    marginBottom: Spacing.sm,
    borderWidth: 1,
    borderColor: Colors.border.default,
    borderStyle: 'dashed',
  },
  selectedSlotFilled: {
    borderStyle: 'solid',
    borderColor: Colors.primary.main,
  },
  slotIndex: {
    ...Typography.labelSmall,
    color: Colors.text.tertiary,
    width: 24,
  },
  slotText: {
    ...Typography.body,
    color: Colors.text.primary,
  },
  error: {
    ...Typography.bodySmall,
    color: Colors.status.error,
    textAlign: 'center',
    marginBottom: Spacing.md,
  },
  optionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
  },
  optionChip: {
    backgroundColor: Colors.background.secondary,
    borderRadius: BorderRadius.md,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    margin: 4,
    borderWidth: 1,
    borderColor: Colors.border.default,
  },
  optionSelected: {
    backgroundColor: Colors.primary.main,
    borderColor: Colors.primary.main,
  },
  optionText: {
    ...Typography.body,
    color: Colors.text.primary,
  },
  optionTextSelected: {
    color: Colors.primary.contrast,
  },
  footer: {
    padding: Spacing.xl,
  },
  confirmButton: {
    height: 56,
    backgroundColor: Colors.primary.main,
    borderRadius: BorderRadius.md,
    justifyContent: 'center',
    alignItems: 'center',
  },
  confirmButtonText: {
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

