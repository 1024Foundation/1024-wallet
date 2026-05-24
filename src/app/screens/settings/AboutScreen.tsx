/**
 * About Screen
 *
 * 关于页面
 */

import {
  ExternalLink,
  Github,
  Globe,
  Heart,
  MessageCircle,
  Shield,
} from 'lucide-react-native';
import React from 'react';
import {
  Linking,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { Header, Screen } from '@components/common';
import { Colors } from '@theme/colors';
import { BorderRadius, Spacing } from '@theme/spacing';
import { Typography } from '@theme/typography';

const APP_VERSION = '1.0.0';
const BUILD_NUMBER = '1';

interface LinkItem {
  icon: React.ElementType;
  label: string;
  url: string;
}

const LINKS: LinkItem[] = [
  {
    icon: Globe,
    label: '官方网站',
    url: 'https://1024chain.com',
  },
  {
    icon: Github,
    label: 'GitHub',
    url: 'https://github.com/1024chain',
  },
  {
    icon: MessageCircle,
    label: 'Discord 社区',
    url: 'https://discord.gg/1024chain',
  },
];

export function AboutScreen() {
  const handleOpenLink = (url: string) => {
    Linking.openURL(url);
  };

  return (
    <Screen>
      <Header title="关于" showBack />

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}>
        {/* Logo & Version */}
        <View style={styles.logoSection}>
          <View style={styles.logoContainer}>
            <Text style={styles.logoEmoji}>🔐</Text>
          </View>
          <Text style={styles.appName}>Wallet1024</Text>
          <Text style={styles.versionText}>版本 {APP_VERSION} ({BUILD_NUMBER})</Text>
        </View>

        {/* Description */}
        <View style={styles.card}>
          <Text style={styles.description}>
            Wallet1024 是一款安全、简洁的多链加密钱包，支持 EVM 兼容链、Solana 以及 1024Chain。
          </Text>
        </View>

        {/* Features */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>核心功能</Text>
          <View style={styles.featureList}>
            <View style={styles.featureItem}>
              <Shield size={20} color={Colors.primary.main} />
              <Text style={styles.featureText}>本地密钥存储，安全可靠</Text>
            </View>
            <View style={styles.featureItem}>
              <Heart size={20} color={Colors.status.error} />
              <Text style={styles.featureText}>支持多链资产管理</Text>
            </View>
            <View style={styles.featureItem}>
              <Globe size={20} color={Colors.chains.solana} />
              <Text style={styles.featureText}>内置 dApp 浏览器</Text>
            </View>
          </View>
        </View>

        {/* Links */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>链接</Text>
          {LINKS.map((link, index) => (
            <Pressable
              key={index}
              style={({ pressed }) => [styles.linkItem, pressed && styles.pressed]}
              onPress={() => handleOpenLink(link.url)}>
              <link.icon size={20} color={Colors.text.secondary} />
              <Text style={styles.linkText}>{link.label}</Text>
              <ExternalLink size={16} color={Colors.text.tertiary} />
            </Pressable>
          ))}
        </View>

        {/* Legal */}
        <View style={styles.legalSection}>
          <Pressable onPress={() => handleOpenLink('https://1024chain.com/privacy')}>
            <Text style={styles.legalLink}>隐私政策</Text>
          </Pressable>
          <Text style={styles.legalDivider}>|</Text>
          <Pressable onPress={() => handleOpenLink('https://1024chain.com/terms')}>
            <Text style={styles.legalLink}>服务条款</Text>
          </Pressable>
        </View>

        {/* Copyright */}
        <Text style={styles.copyright}>
          © 2024 1024Chain. All rights reserved.
        </Text>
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
  logoSection: {
    alignItems: 'center',
    paddingVertical: Spacing.xl,
  },
  logoContainer: {
    width: 80,
    height: 80,
    borderRadius: 20,
    backgroundColor: Colors.primary.main + '20',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  logoEmoji: {
    fontSize: 40,
  },
  appName: {
    ...Typography.h2,
    color: Colors.text.primary,
  },
  versionText: {
    ...Typography.caption,
    color: Colors.text.tertiary,
    marginTop: Spacing.xs,
  },
  card: {
    backgroundColor: Colors.background.secondary,
    borderRadius: BorderRadius.md,
    padding: Spacing.lg,
    marginBottom: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.border.default,
  },
  description: {
    ...Typography.body,
    color: Colors.text.secondary,
    textAlign: 'center',
    lineHeight: 22,
  },
  sectionTitle: {
    ...Typography.subtitle,
    color: Colors.text.primary,
    marginBottom: Spacing.md,
  },
  featureList: {
    gap: Spacing.md,
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  featureText: {
    ...Typography.body,
    color: Colors.text.secondary,
  },
  linkItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Spacing.sm,
    gap: Spacing.md,
  },
  linkText: {
    ...Typography.body,
    color: Colors.text.primary,
    flex: 1,
  },
  legalSection: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: Spacing.lg,
    gap: Spacing.md,
  },
  legalLink: {
    ...Typography.caption,
    color: Colors.primary.main,
  },
  legalDivider: {
    ...Typography.caption,
    color: Colors.text.tertiary,
  },
  copyright: {
    ...Typography.caption,
    color: Colors.text.disabled,
    textAlign: 'center',
    marginTop: Spacing.lg,
  },
  pressed: {
    opacity: 0.7,
  },
});

