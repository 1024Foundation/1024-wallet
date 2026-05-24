/**
 * Backup Phrase Screen
 *
 * 显示和备份助记词
 */

import Clipboard from '@react-native-clipboard/clipboard';
import {
  AlertTriangle,
  Copy,
  Eye,
  EyeOff,
  Shield,
} from 'lucide-react-native';
import React, { useState, useEffect } from 'react';
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { Header, Screen } from '@components/common';
import { keyVault } from '@core/crypto';
import { Colors } from '@theme/colors';
import { BorderRadius, Spacing } from '@theme/spacing';
import { Typography } from '@theme/typography';

export function BackupPhraseScreen() {
  const [isRevealed, setIsRevealed] = useState(false);
  const [mnemonic, setMnemonic] = useState<string[]>([]);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    // 获取助记词
    const fetchMnemonic = () => {
      try {
        // getMnemonic() 返回 string[]
        const phrase = keyVault.getMnemonic();
        if (phrase && phrase.length > 0) {
          setMnemonic(phrase);
        }
      } catch {
        Alert.alert('错误', '无法获取助记词，请确保钱包已解锁');
      }
    };

    if (isRevealed) {
      fetchMnemonic();
    }
  }, [isRevealed]);

  const handleReveal = () => {
    Alert.alert(
      '安全警告',
      '请确保周围没有人可以看到您的屏幕。任何获得您助记词的人都可以完全控制您的钱包。',
      [
        { text: '取消', style: 'cancel' },
        {
          text: '我已了解',
          onPress: () => setIsRevealed(true),
        },
      ]
    );
  };

  const handleCopy = () => {
    if (mnemonic.length > 0) {
      Clipboard.setString(mnemonic.join(' '));
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleHide = () => {
    setIsRevealed(false);
    setMnemonic([]);
  };

  return (
    <Screen>
      <Header title="备份助记词" showBack />

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}>
        {/* Warning Card */}
        <View style={styles.warningCard}>
          <AlertTriangle size={24} color={Colors.status.warning} />
          <View style={styles.warningContent}>
            <Text style={styles.warningTitle}>请妥善保管您的助记词</Text>
            <Text style={styles.warningText}>
              • 请勿截图或拍照{'\n'}
              • 请勿通过网络发送{'\n'}
              • 请将其写在纸上并保存在安全的地方{'\n'}
              • 任何获得助记词的人都可以控制您的资产
            </Text>
          </View>
        </View>

        {/* Mnemonic Display */}
        {!isRevealed ? (
          <View style={styles.hiddenCard}>
            <Shield size={48} color={Colors.text.disabled} />
            <Text style={styles.hiddenTitle}>助记词已隐藏</Text>
            <Text style={styles.hiddenText}>
              点击下方按钮查看您的 12 或 24 个助记词
            </Text>
            <Pressable style={styles.revealButton} onPress={handleReveal}>
              <Eye size={20} color={Colors.primary.contrast} />
              <Text style={styles.revealButtonText}>显示助记词</Text>
            </Pressable>
          </View>
        ) : (
          <View style={styles.phraseCard}>
            <View style={styles.phraseGrid}>
              {mnemonic.map((word, index) => (
                <View key={index} style={styles.wordItem}>
                  <Text style={styles.wordIndex}>{index + 1}</Text>
                  <Text style={styles.wordText}>{word}</Text>
                </View>
              ))}
            </View>

            <View style={styles.phraseActions}>
              <Pressable
                style={[styles.actionButton, copied && styles.actionButtonSuccess]}
                onPress={handleCopy}>
                <Copy size={18} color={copied ? Colors.status.success : Colors.primary.main} />
                <Text
                  style={[
                    styles.actionButtonText,
                    copied && styles.actionButtonTextSuccess,
                  ]}>
                  {copied ? '已复制' : '复制'}
                </Text>
              </Pressable>

              <Pressable style={styles.actionButton} onPress={handleHide}>
                <EyeOff size={18} color={Colors.primary.main} />
                <Text style={styles.actionButtonText}>隐藏</Text>
              </Pressable>
            </View>
          </View>
        )}

        {/* Tips */}
        <View style={styles.tipsCard}>
          <Text style={styles.tipsTitle}>安全提示</Text>
          <Text style={styles.tipsText}>
            1. 使用纸和笔写下助记词，不要保存在电脑或手机中{'\n'}
            2. 将备份存放在安全的地方，如保险箱{'\n'}
            3. 考虑制作多份备份，分别存放在不同地点{'\n'}
            4. 定期检查备份是否完整可读
          </Text>
        </View>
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
  warningCard: {
    flexDirection: 'row',
    backgroundColor: Colors.status.warning + '15',
    borderRadius: BorderRadius.md,
    padding: Spacing.lg,
    marginBottom: Spacing.lg,
    borderWidth: 1,
    borderColor: Colors.status.warning + '30',
  },
  warningContent: {
    flex: 1,
    marginLeft: Spacing.md,
  },
  warningTitle: {
    ...Typography.subtitle,
    color: Colors.status.warning,
    marginBottom: Spacing.xs,
  },
  warningText: {
    ...Typography.caption,
    color: Colors.text.secondary,
    lineHeight: 20,
  },
  hiddenCard: {
    backgroundColor: Colors.background.secondary,
    borderRadius: BorderRadius.lg,
    padding: Spacing.xxl,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.border.default,
  },
  hiddenTitle: {
    ...Typography.subtitle,
    color: Colors.text.secondary,
    marginTop: Spacing.md,
  },
  hiddenText: {
    ...Typography.body,
    color: Colors.text.tertiary,
    textAlign: 'center',
    marginTop: Spacing.sm,
    marginBottom: Spacing.lg,
  },
  revealButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.primary.main,
    borderRadius: BorderRadius.md,
    paddingHorizontal: Spacing.xl,
    paddingVertical: Spacing.md,
    gap: Spacing.sm,
  },
  revealButtonText: {
    ...Typography.label,
    color: Colors.primary.contrast,
  },
  phraseCard: {
    backgroundColor: Colors.background.secondary,
    borderRadius: BorderRadius.lg,
    padding: Spacing.lg,
    borderWidth: 1,
    borderColor: Colors.border.default,
  },
  phraseGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginHorizontal: -Spacing.xs,
  },
  wordItem: {
    width: '33.33%',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.xs,
    marginBottom: Spacing.md,
  },
  wordIndex: {
    ...Typography.caption,
    color: Colors.text.tertiary,
    width: 24,
  },
  wordText: {
    ...Typography.body,
    color: Colors.text.primary,
    fontFamily: 'monospace',
  },
  phraseActions: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: Spacing.lg,
    marginTop: Spacing.lg,
    paddingTop: Spacing.lg,
    borderTopWidth: 1,
    borderTopColor: Colors.border.default,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.primary.main + '15',
    borderRadius: BorderRadius.md,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm,
    gap: Spacing.sm,
  },
  actionButtonSuccess: {
    backgroundColor: Colors.status.success + '15',
  },
  actionButtonText: {
    ...Typography.label,
    color: Colors.primary.main,
  },
  actionButtonTextSuccess: {
    color: Colors.status.success,
  },
  tipsCard: {
    backgroundColor: Colors.background.secondary,
    borderRadius: BorderRadius.md,
    padding: Spacing.lg,
    marginTop: Spacing.lg,
    borderWidth: 1,
    borderColor: Colors.border.default,
  },
  tipsTitle: {
    ...Typography.subtitle,
    color: Colors.text.primary,
    marginBottom: Spacing.sm,
  },
  tipsText: {
    ...Typography.body,
    color: Colors.text.secondary,
    lineHeight: 22,
  },
});

