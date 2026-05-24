/**
 * App Lock Screen
 *
 * 解锁钱包（密码/生物识别）
 */

import { Fingerprint, Lock } from 'lucide-react-native';
import React, { useState, useEffect } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { useWalletStore } from '@app/store';
import { Screen } from '@components/common';
import { Colors } from '@theme/colors';
import { BorderRadius, Spacing } from '@theme/spacing';
import { Typography } from '@theme/typography';

interface AppLockScreenProps {
  onUnlock: () => void;
}

export function AppLockScreen({ onUnlock }: AppLockScreenProps) {
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isUnlocking, setIsUnlocking] = useState(false);

  const { unlock, unlockWithBiometrics, hasBiometrics } = useWalletStore();

  // 自动尝试生物识别解锁
  useEffect(() => {
    if (hasBiometrics) {
      handleBiometric();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleUnlock = async () => {
    setIsUnlocking(true);
    setError('');

    try {
      const success = await unlock(password);
      if (success) {
        onUnlock();
      } else {
        setError('密码错误');
      }
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setIsUnlocking(false);
    }
  };

  const handleBiometric = async () => {
    setIsUnlocking(true);
    setError('');

    try {
      const success = await unlockWithBiometrics();
      if (success) {
        onUnlock();
      }
    } catch (err) {
      console.error('Biometric unlock failed:', err);
    } finally {
      setIsUnlocking(false);
    }
  };

  return (
    <Screen style={styles.container}>
      <View style={styles.content}>
        {/* Icon */}
        <View style={styles.iconContainer}>
          <Lock size={48} color={Colors.primary.main} />
        </View>

        <Text style={styles.title}>解锁钱包</Text>

        {/* Password Input */}
        <TextInput
          style={styles.input}
          placeholder="输入密码"
          placeholderTextColor={Colors.text.tertiary}
          secureTextEntry
          value={password}
          onChangeText={setPassword}
          onSubmitEditing={handleUnlock}
        />

        {error ? <Text style={styles.error}>{error}</Text> : null}

        {/* Unlock Button */}
        <Pressable
          style={({ pressed }) => [styles.unlockButton, pressed && !isUnlocking && styles.pressed]}
          onPress={handleUnlock}
          disabled={isUnlocking}>
          {isUnlocking ? (
            <ActivityIndicator color={Colors.primary.contrast} />
          ) : (
            <Text style={styles.unlockButtonText}>解锁</Text>
          )}
        </Pressable>

        {/* Biometric Button */}
        {hasBiometrics && (
          <Pressable
            style={({ pressed }) => [styles.biometricButton, pressed && styles.pressed]}
            onPress={handleBiometric}
            disabled={isUnlocking}>
            <Fingerprint size={24} color={Colors.primary.main} />
            <Text style={styles.biometricText}>使用生物识别</Text>
          </Pressable>
        )}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  container: {
    justifyContent: 'center',
  },
  content: {
    paddingHorizontal: Spacing.xl,
    alignItems: 'center',
  },
  iconContainer: {
    width: 100,
    height: 100,
    borderRadius: 25,
    backgroundColor: Colors.background.secondary,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
  },
  title: {
    ...Typography.titleLarge,
    color: Colors.text.primary,
    marginBottom: 32,
  },
  input: {
    width: '100%',
    height: 56,
    backgroundColor: Colors.background.secondary,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    borderColor: Colors.border.default,
    paddingHorizontal: Spacing.md,
    color: Colors.text.primary,
    fontSize: 16,
    marginBottom: 16,
  },
  error: {
    ...Typography.bodySmall,
    color: Colors.status.error,
    marginBottom: 16,
  },
  unlockButton: {
    width: '100%',
    height: 56,
    backgroundColor: Colors.primary.main,
    borderRadius: BorderRadius.md,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
  },
  unlockButtonText: {
    ...Typography.label,
    color: Colors.primary.contrast,
  },
  biometricButton: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.md,
  },
  biometricText: {
    ...Typography.body,
    color: Colors.primary.main,
    marginLeft: Spacing.sm,
  },
  pressed: {
    opacity: 0.8,
  },
});

