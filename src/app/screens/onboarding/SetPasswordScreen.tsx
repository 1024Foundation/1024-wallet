/**
 * Set Password Screen
 */

import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import React, { useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { useWalletStore } from '@app/store';
import { Header, Screen } from '@components/common';
import type { OnboardingStackParamList } from '@navigation/types';
import { Colors } from '@theme/colors';
import { BorderRadius, Spacing } from '@theme/spacing';
import { Typography } from '@theme/typography';

type NavigationProp = NativeStackNavigationProp<OnboardingStackParamList, 'SetPassword'>;
type RouteType = RouteProp<OnboardingStackParamList, 'SetPassword'>;

export function SetPasswordScreen() {
  const navigation = useNavigation<NavigationProp>();
  const route = useRoute<RouteType>();
  const { mode } = route.params;

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [isCreating, setIsCreating] = useState(false);

  const { createWallet, setTempPassword } = useWalletStore();

  const isPasswordLongEnough = password.length >= 8;
  const isPasswordMatch = password === confirmPassword && confirmPassword.length > 0;
  const isValid = isPasswordLongEnough && isPasswordMatch;

  // 调试日志
  console.log('[SetPasswordScreen] Debug:', {
    passwordLength: password.length,
    confirmPasswordLength: confirmPassword.length,
    isPasswordLongEnough,
    isPasswordMatch,
    isValid,
    passwordsEqual: password === confirmPassword,
    isCreating,
  });

  // 获取验证提示信息
  const getValidationHint = () => {
    if (password.length === 0 && confirmPassword.length === 0) {
      return '';
    }
    if (!isPasswordLongEnough) {
      return `密码需要至少 8 位（当前 ${password.length} 位）`;
    }
    if (confirmPassword.length === 0) {
      return '请输入确认密码';
    }
    if (!isPasswordMatch) {
      return '两次输入的密码不一致';
    }
    return '';
  };

  const validationHint = getValidationHint();

  // 调试信息显示
  const debugInfo = `[DEBUG] pwd: ${password.length}, confirm: ${confirmPassword.length}, match: ${password === confirmPassword}, valid: ${isValid}`;

  const handleCreate = async () => {
    if (password !== confirmPassword) {
      setError('密码不匹配');
      return;
    }
    if (password.length < 8) {
      setError('密码至少需要 8 位');
      return;
    }

    setIsCreating(true);
    try {
      if (mode === 'create') {
        // 创建钱包并获取助记词
        await createWallet(password);
      }
      // 保存密码供后续使用
      setTempPassword(password);
      navigation.navigate('EnableBiometrics', { mode });
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setIsCreating(false);
    }
  };

  return (
    <Screen>
      <Header title="设置密码" />

      <View style={styles.content}>
        <Text style={styles.description}>
          设置一个强密码来保护您的钱包。{'\n'}此密码将用于解锁应用。
        </Text>

        <Text style={styles.label}>密码</Text>
        <TextInput
          style={styles.input}
          placeholder="至少 8 位字符"
          placeholderTextColor={Colors.text.tertiary}
          secureTextEntry
          autoCapitalize="none"
          autoCorrect={false}
          autoComplete="off"
          textContentType="oneTimeCode"
          value={password}
          onChangeText={text => {
            setPassword(text);
            setError('');
          }}
        />

        <Text style={styles.label}>确认密码</Text>
        <TextInput
          style={styles.input}
          placeholder="再次输入密码"
          placeholderTextColor={Colors.text.tertiary}
          secureTextEntry
          autoCapitalize="none"
          autoCorrect={false}
          autoComplete="off"
          textContentType="oneTimeCode"
          value={confirmPassword}
          onChangeText={text => {
            setConfirmPassword(text);
            setError('');
          }}
        />

        {/* 调试信息 - 上线前删除 */}
        <Text style={styles.debug}>{debugInfo}</Text>

        {error ? (
          <Text style={styles.error}>{error}</Text>
        ) : validationHint ? (
          <Text style={styles.hint}>{validationHint}</Text>
        ) : null}

        <View style={styles.strengthIndicator}>
          <View
            style={[
              styles.strengthBar,
              password.length >= 8 && styles.strengthGood,
              password.length >= 12 && styles.strengthStrong,
            ]}
          />
          <Text style={styles.strengthText}>
            {password.length < 8
              ? '弱'
              : password.length < 12
                ? '中等'
                : '强'}
          </Text>
        </View>
      </View>

      <View style={styles.footer}>
        <Pressable
          style={({ pressed }) => [
            styles.createButton,
            (!isValid || isCreating) && styles.disabledButton,
            pressed && isValid && !isCreating && styles.pressed,
          ]}
          onPress={handleCreate}
          disabled={!isValid || isCreating}>
          {isCreating ? (
            <ActivityIndicator color={Colors.primary.contrast} />
          ) : (
            <Text style={[styles.createButtonText, !isValid && styles.disabledText]}>
              创建密码
            </Text>
          )}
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
    lineHeight: 24,
  },
  label: {
    ...Typography.labelSmall,
    color: Colors.text.secondary,
    marginBottom: Spacing.xs,
  },
  input: {
    height: 56,
    backgroundColor: Colors.background.secondary,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    borderColor: Colors.border.default,
    paddingHorizontal: Spacing.md,
    color: Colors.text.primary,
    fontSize: 16,
    marginBottom: Spacing.md,
  },
  error: {
    ...Typography.bodySmall,
    color: Colors.status.error,
    marginBottom: Spacing.md,
  },
  hint: {
    ...Typography.bodySmall,
    color: Colors.status.warning,
    marginBottom: Spacing.md,
  },
  debug: {
    fontSize: 10,
    color: '#00ff00',
    backgroundColor: '#000',
    padding: 4,
    marginBottom: Spacing.sm,
    fontFamily: 'monospace',
  },
  strengthIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: Spacing.sm,
  },
  strengthBar: {
    height: 4,
    width: 100,
    backgroundColor: Colors.background.tertiary,
    borderRadius: 2,
    marginRight: Spacing.sm,
  },
  strengthGood: {
    backgroundColor: Colors.status.warning,
    width: 150,
  },
  strengthStrong: {
    backgroundColor: Colors.status.success,
    width: 200,
  },
  strengthText: {
    ...Typography.caption,
    color: Colors.text.tertiary,
  },
  footer: {
    padding: Spacing.xl,
  },
  createButton: {
    height: 56,
    backgroundColor: Colors.primary.main,
    borderRadius: BorderRadius.md,
    justifyContent: 'center',
    alignItems: 'center',
  },
  createButtonText: {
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

