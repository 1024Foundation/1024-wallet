/**
 * Settings Screen
 *
 * 设置主页面
 */

import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import {
  Bell,
  ChevronRight,
  Globe,
  Info,
  Key,
  Lock,
  Moon,
  Shield,
  Wallet,
} from 'lucide-react-native';
import React, { useState } from 'react';
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  View,
} from 'react-native';

import { Header, Screen } from '@components/common';
import { Colors } from '@theme/colors';
import { BorderRadius, Spacing } from '@theme/spacing';
import { Typography } from '@theme/typography';

import type { SettingsStackParamList } from '../../navigation/types';

type NavigationProp = NativeStackNavigationProp<SettingsStackParamList>;

interface SettingItem {
  icon: React.ElementType;
  label: string;
  description?: string;
  onPress?: () => void;
  rightElement?: React.ReactNode;
  danger?: boolean;
}

export function SettingsScreen() {
  const navigation = useNavigation<NavigationProp>();

  const [darkMode, setDarkMode] = useState(true);
  const [biometrics, setBiometrics] = useState(true);
  const [notifications, setNotifications] = useState(true);

  // 设置项分组
  const securitySettings: SettingItem[] = [
    {
      icon: Key,
      label: '备份助记词',
      description: '查看您的恢复短语',
      onPress: () => navigation.navigate('BackupPhrase'),
    },
    {
      icon: Lock,
      label: '修改密码',
      description: '更新您的钱包密码',
      onPress: () => Alert.alert('提示', '功能开发中'),
    },
    {
      icon: Shield,
      label: '生物识别',
      description: 'Face ID / Touch ID',
      rightElement: (
        <Switch
          value={biometrics}
          onValueChange={setBiometrics}
          trackColor={{ false: Colors.background.tertiary, true: Colors.primary.main }}
        />
      ),
    },
  ];

  const generalSettings: SettingItem[] = [
    {
      icon: Moon,
      label: '深色模式',
      rightElement: (
        <Switch
          value={darkMode}
          onValueChange={setDarkMode}
          trackColor={{ false: Colors.background.tertiary, true: Colors.primary.main }}
        />
      ),
    },
    {
      icon: Globe,
      label: '语言',
      description: '简体中文',
      onPress: () => Alert.alert('提示', '功能开发中'),
    },
    {
      icon: Bell,
      label: '通知',
      rightElement: (
        <Switch
          value={notifications}
          onValueChange={setNotifications}
          trackColor={{ false: Colors.background.tertiary, true: Colors.primary.main }}
        />
      ),
    },
  ];

  const walletSettings: SettingItem[] = [
    {
      icon: Wallet,
      label: '网络管理',
      description: '添加或编辑网络',
      onPress: () => Alert.alert('提示', '功能开发中'),
    },
  ];

  const aboutSettings: SettingItem[] = [
    {
      icon: Info,
      label: '关于',
      description: 'Wallet1024 v1.0.0',
      onPress: () => navigation.navigate('About'),
    },
  ];

  const renderSettingItem = (item: SettingItem, index: number, isLast: boolean) => (
    <Pressable
      key={index}
      style={({ pressed }) => [
        styles.settingItem,
        !isLast && styles.settingItemBorder,
        pressed && styles.pressed,
      ]}
      onPress={item.onPress}
      disabled={!item.onPress && !item.rightElement}>
      <View style={[styles.iconContainer, item.danger && styles.dangerIcon]}>
        <item.icon size={20} color={item.danger ? Colors.status.error : Colors.primary.main} />
      </View>
      <View style={styles.settingContent}>
        <Text style={[styles.settingLabel, item.danger && styles.dangerText]}>
          {item.label}
        </Text>
        {item.description && (
          <Text style={styles.settingDescription}>{item.description}</Text>
        )}
      </View>
      {item.rightElement || (
        item.onPress && <ChevronRight size={20} color={Colors.text.tertiary} />
      )}
    </Pressable>
  );

  return (
    <Screen>
      <Header title="设置" />

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}>
        {/* Security */}
        <Text style={styles.sectionTitle}>安全</Text>
        <View style={styles.sectionCard}>
          {securitySettings.map((item, index) =>
            renderSettingItem(item, index, index === securitySettings.length - 1)
          )}
        </View>

        {/* General */}
        <Text style={styles.sectionTitle}>通用</Text>
        <View style={styles.sectionCard}>
          {generalSettings.map((item, index) =>
            renderSettingItem(item, index, index === generalSettings.length - 1)
          )}
        </View>

        {/* Wallet */}
        <Text style={styles.sectionTitle}>钱包</Text>
        <View style={styles.sectionCard}>
          {walletSettings.map((item, index) =>
            renderSettingItem(item, index, index === walletSettings.length - 1)
          )}
        </View>

        {/* About */}
        <Text style={styles.sectionTitle}>关于</Text>
        <View style={styles.sectionCard}>
          {aboutSettings.map((item, index) =>
            renderSettingItem(item, index, index === aboutSettings.length - 1)
          )}
        </View>

        {/* Version */}
        <Text style={styles.versionText}>Wallet1024 v1.0.0</Text>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: Spacing.lg,
    paddingBottom: 100,
  },
  sectionTitle: {
    ...Typography.caption,
    color: Colors.text.tertiary,
    marginBottom: Spacing.sm,
    marginTop: Spacing.lg,
    marginLeft: Spacing.xs,
    textTransform: 'uppercase',
  },
  sectionCard: {
    backgroundColor: Colors.background.secondary,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    borderColor: Colors.border.default,
    overflow: 'hidden',
  },
  settingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.md,
  },
  settingItemBorder: {
    borderBottomWidth: 1,
    borderBottomColor: Colors.border.default,
  },
  iconContainer: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: Colors.primary.main + '15',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: Spacing.md,
  },
  dangerIcon: {
    backgroundColor: Colors.status.error + '15',
  },
  settingContent: {
    flex: 1,
  },
  settingLabel: {
    ...Typography.body,
    color: Colors.text.primary,
  },
  settingDescription: {
    ...Typography.caption,
    color: Colors.text.tertiary,
    marginTop: 2,
  },
  dangerText: {
    color: Colors.status.error,
  },
  versionText: {
    ...Typography.caption,
    color: Colors.text.disabled,
    textAlign: 'center',
    marginTop: Spacing.xl,
  },
  pressed: {
    opacity: 0.9,
  },
});

