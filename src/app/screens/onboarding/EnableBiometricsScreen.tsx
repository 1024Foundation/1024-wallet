/**
 * Enable Biometrics Screen
 */

import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Fingerprint } from 'lucide-react-native';
import React, { useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';

import { useWalletStore } from '@app/store';
import { Header, Screen } from '@components/common';
import type { OnboardingStackParamList } from '@navigation/types';
import { Colors } from '@theme/colors';
import { BorderRadius, Spacing } from '@theme/spacing';
import { Typography } from '@theme/typography';

type NavigationProp = NativeStackNavigationProp<OnboardingStackParamList, 'EnableBiometrics'>;
type RouteType = RouteProp<OnboardingStackParamList, 'EnableBiometrics'>;

export function EnableBiometricsScreen() {
  const navigation = useNavigation<NavigationProp>();
  const route = useRoute<RouteType>();
  const { mode } = route.params;
  const [isEnabling, setIsEnabling] = useState(false);

  const { enableBiometrics } = useWalletStore();

  const handleEnable = async () => {
    setIsEnabling(true);
    try {
      await enableBiometrics();
    } catch (err) {
      console.error('Failed to enable biometrics:', err);
    } finally {
      setIsEnabling(false);
      navigateNext();
    }
  };

  const handleSkip = () => {
    navigateNext();
  };

  const navigateNext = () => {
    if (mode === 'create') {
      navigation.navigate('BackupIntro');
    } else {
      navigation.navigate('ImportRecoveryPhrase');
    }
  };

  return (
    <Screen>
      <Header title="生物识别" showBack={false} />

      <View style={styles.content}>
        <View style={styles.iconContainer}>
          <Fingerprint size={80} color={Colors.primary.main} />
        </View>

        <Text style={styles.title}>启用生物识别</Text>
        <Text style={styles.description}>
          使用面容 ID 或指纹快速解锁您的钱包，更加安全便捷。
        </Text>
      </View>

      <View style={styles.footer}>
        <Pressable
          style={({ pressed }) => [styles.enableButton, pressed && !isEnabling && styles.pressed]}
          onPress={handleEnable}
          disabled={isEnabling}>
          {isEnabling ? (
            <ActivityIndicator color={Colors.primary.contrast} />
          ) : (
            <Text style={styles.enableButtonText}>启用</Text>
          )}
        </Pressable>

        <Pressable
          style={({ pressed }) => [styles.skipButton, pressed && styles.pressed]}
          onPress={handleSkip}>
          <Text style={styles.skipButtonText}>稍后设置</Text>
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
    ...Typography.titleLarge,
    color: Colors.text.primary,
    marginBottom: Spacing.md,
  },
  description: {
    ...Typography.body,
    color: Colors.text.secondary,
    textAlign: 'center',
    lineHeight: 24,
  },
  footer: {
    padding: Spacing.xl,
  },
  enableButton: {
    height: 56,
    backgroundColor: Colors.primary.main,
    borderRadius: BorderRadius.md,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  enableButtonText: {
    ...Typography.label,
    color: Colors.primary.contrast,
    fontWeight: '600',
  },
  skipButton: {
    height: 56,
    backgroundColor: Colors.background.secondary,
    borderRadius: BorderRadius.md,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.border.default,
  },
  skipButtonText: {
    ...Typography.label,
    color: Colors.text.secondary,
  },
  pressed: {
    opacity: 0.9,
  },
});

