/**
 * Settings Home Screen
 */

import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import {
  Shield,
  Link,
  Network,
  Coins,
  Bell,
  Key,
  Settings,
  Info,
  ChevronRight,
  Smartphone,
} from 'lucide-react-native';
import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Screen } from '@components/common';
import type { SettingsStackParamList } from '@navigation/types';
import { Colors } from '@theme/colors';
import { BorderRadius, Spacing } from '@theme/spacing';
import { Typography } from '@theme/typography';

type NavigationProp = NativeStackNavigationProp<SettingsStackParamList>;

const SETTINGS_SECTIONS = [
  {
    title: '安全',
    items: [
      { icon: Shield, label: '安全中心', screen: 'SecurityCenter' as const },
      { icon: Key, label: '备份助记词', screen: 'BackupPhrase' as const },
    ],
  },
  {
    title: '连接',
    items: [
      { icon: Link, label: 'WalletConnect 连接', screen: 'Connections' as const },
      { icon: Smartphone, label: 'Solana dApp 连接', screen: 'MWAAuth' as const },
    ],
  },
  {
    title: '偏好设置',
    items: [
      { icon: Network, label: '网络', screen: 'Networks' as const },
      { icon: Coins, label: '代币', screen: 'TokensSettings' as const },
      { icon: Bell, label: '通知', screen: 'NotificationSettings' as const },
    ],
  },
  {
    title: '高级',
    items: [
      { icon: Settings, label: '高级设置', screen: 'AdvancedSettings' as const },
    ],
  },
  {
    title: '关于',
    items: [
      { icon: Info, label: '关于 Wallet1024', screen: 'About' as const },
    ],
  },
];

export function SettingsHomeScreen() {
  const navigation = useNavigation<NavigationProp>();
  const insets = useSafeAreaInsets();

  const handlePress = (screen: keyof SettingsStackParamList) => {
    // 只导航到已实现的页面
    const implementedScreens: (keyof SettingsStackParamList)[] = [
      'SecurityCenter',
      'BackupPhrase',
      'Connections',
      'MWAAuth',
      'About',
    ];

    if (implementedScreens.includes(screen)) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      navigation.navigate(screen as keyof SettingsStackParamList as any);
    }
  };

  return (
    <Screen edges={['left', 'right']}>
      <View style={[styles.header, { paddingTop: insets.top + Spacing.md }]}>
        <Text style={styles.title}>设置</Text>
      </View>

      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
        {SETTINGS_SECTIONS.map((section, sectionIndex) => (
          <View key={sectionIndex} style={styles.section}>
            <Text style={styles.sectionTitle}>{section.title}</Text>
            <View style={styles.sectionContent}>
              {section.items.map((item, itemIndex) => (
                <Pressable
                  key={itemIndex}
                  style={({ pressed }) => [
                    styles.settingRow,
                    itemIndex < section.items.length - 1 && styles.settingRowBorder,
                    pressed && styles.pressed,
                  ]}
                  onPress={() => handlePress(item.screen)}>
                  <item.icon size={20} color={Colors.text.secondary} />
                  <Text style={styles.settingLabel}>{item.label}</Text>
                  <ChevronRight size={18} color={Colors.text.tertiary} />
                </Pressable>
              ))}
            </View>
          </View>
        ))}

        <Text style={styles.version}>版本 1.0.0</Text>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: {
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing.md,
  },
  title: {
    ...Typography.titleLarge,
    color: Colors.text.primary,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: Spacing.lg,
    paddingBottom: 100,
  },
  section: {
    marginBottom: Spacing.xl,
  },
  sectionTitle: {
    ...Typography.labelSmall,
    color: Colors.text.tertiary,
    marginBottom: Spacing.sm,
    marginLeft: Spacing.sm,
  },
  sectionContent: {
    backgroundColor: Colors.background.secondary,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    borderColor: Colors.border.default,
  },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.md,
  },
  settingRowBorder: {
    borderBottomWidth: 1,
    borderBottomColor: Colors.border.default,
  },
  settingLabel: {
    ...Typography.body,
    color: Colors.text.primary,
    flex: 1,
    marginLeft: Spacing.md,
  },
  version: {
    ...Typography.caption,
    color: Colors.text.tertiary,
    textAlign: 'center',
    marginTop: Spacing.lg,
  },
  pressed: {
    opacity: 0.9,
    backgroundColor: Colors.background.tertiary,
  },
});
