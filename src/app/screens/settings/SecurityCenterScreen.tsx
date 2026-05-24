/**
 * Security Center Screen
 *
 * 安全中心 - 钓鱼检测 + 风险提示
 */

import { useNavigation } from '@react-navigation/native';
import {
  Shield,
  ShieldCheck,
  ShieldAlert,
  AlertTriangle,
  Globe,
  Wallet,
  FileCode,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  Check,
  X,
} from 'lucide-react-native';
import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Screen } from '@components/common';
import { Colors } from '@theme/colors';
import { BorderRadius, Spacing } from '@theme/spacing';
import { Typography } from '@theme/typography';

import { useSecurityStore } from '../../store/securityStore';

export function SecurityCenterScreen() {
  const navigation = useNavigation();
  const insets = useSafeAreaInsets();
  const [isUpdating, setIsUpdating] = useState(false);

  const {
    settings,
    phishingCount,
    addressBlacklistCount,
    contractBlacklistCount,
    lastPhishingUpdate,
    loadSettings,
    updateSettings,
    updatePhishingList,
  } = useSecurityStore();

  useEffect(() => {
    loadSettings();
  }, [loadSettings]);

  const handleUpdateBlacklist = async () => {
    setIsUpdating(true);
    try {
      const success = await updatePhishingList();
      if (success) {
        Alert.alert('更新成功', '钓鱼站点黑名单已更新');
      } else {
        Alert.alert('更新失败', '无法获取最新黑名单，请稍后重试');
      }
    } finally {
      setIsUpdating(false);
    }
  };

  const formatLastUpdate = (timestamp: number) => {
    if (!timestamp) return '从未更新';
    const date = new Date(timestamp);
    const now = new Date();
    const diffHours = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60));

    if (diffHours < 1) return '刚刚';
    if (diffHours < 24) return `${diffHours} 小时前`;
    const diffDays = Math.floor(diffHours / 24);
    return `${diffDays} 天前`;
  };

  const getSecurityStatus = () => {
    if (!settings.phishingDetection && !settings.transactionRiskAnalysis) {
      return { icon: ShieldAlert, text: '风险', color: Colors.status.error };
    }
    if (!settings.phishingDetection || !settings.transactionRiskAnalysis) {
      return { icon: AlertTriangle, text: '中等', color: Colors.status.warning };
    }
    return { icon: ShieldCheck, text: '安全', color: Colors.status.success };
  };

  const status = getSecurityStatus();
  const StatusIcon = status.icon;

  return (
    <Screen edges={['left', 'right']}>
      {/* Header */}
      <View style={[styles.header, { paddingTop: insets.top + Spacing.sm }]}>
        <Pressable style={styles.backButton} onPress={() => navigation.goBack()}>
          <ChevronLeft size={24} color={Colors.text.primary} />
        </Pressable>
        <Text style={styles.headerTitle}>安全中心</Text>
        <View style={styles.placeholder} />
      </View>

      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
        {/* Security Status Card */}
        <View style={[styles.statusCard, { borderColor: status.color }]}>
          <View style={[styles.statusIconContainer, { backgroundColor: status.color + '20' }]}>
            <StatusIcon size={48} color={status.color} />
          </View>
          <Text style={styles.statusTitle}>安全状态</Text>
          <Text style={[styles.statusText, { color: status.color }]}>{status.text}</Text>
        </View>

        {/* Protection Stats */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>保护统计</Text>
          <View style={styles.statsContainer}>
            <View style={styles.statItem}>
              <Globe size={20} color={Colors.primary.main} />
              <Text style={styles.statValue}>{phishingCount}</Text>
              <Text style={styles.statLabel}>钓鱼站点</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <Wallet size={20} color={Colors.status.warning} />
              <Text style={styles.statValue}>{addressBlacklistCount}</Text>
              <Text style={styles.statLabel}>风险地址</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <FileCode size={20} color={Colors.status.error} />
              <Text style={styles.statValue}>{contractBlacklistCount}</Text>
              <Text style={styles.statLabel}>风险合约</Text>
            </View>
          </View>
        </View>

        {/* Update Blacklist */}
        <Pressable
          style={({ pressed }) => [styles.updateCard, pressed && styles.pressed]}
          onPress={handleUpdateBlacklist}
          disabled={isUpdating}>
          <View style={styles.updateInfo}>
            <RefreshCw
              size={20}
              color={Colors.primary.main}
              style={isUpdating ? styles.rotating : undefined}
            />
            <View style={styles.updateTextContainer}>
              <Text style={styles.updateTitle}>更新黑名单</Text>
              <Text style={styles.updateSubtitle}>
                上次更新: {formatLastUpdate(lastPhishingUpdate)}
              </Text>
            </View>
          </View>
          {isUpdating ? (
            <ActivityIndicator size="small" color={Colors.primary.main} />
          ) : (
            <ChevronRight size={20} color={Colors.text.tertiary} />
          )}
        </Pressable>

        {/* Security Settings */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>安全设置</Text>
          <View style={styles.settingsCard}>
            {/* Phishing Detection */}
            <View style={styles.settingRow}>
              <View style={styles.settingInfo}>
                <Shield size={20} color={Colors.text.secondary} />
                <View style={styles.settingTextContainer}>
                  <Text style={styles.settingTitle}>钓鱼网站检测</Text>
                  <Text style={styles.settingDescription}>
                    在 dApp 浏览器中检测钓鱼站点
                  </Text>
                </View>
              </View>
              <Switch
                value={settings.phishingDetection}
                onValueChange={(value) => updateSettings({ phishingDetection: value })}
                trackColor={{
                  false: Colors.background.tertiary,
                  true: Colors.primary.main,
                }}
                thumbColor={Colors.text.inverse}
              />
            </View>

            <View style={styles.settingDivider} />

            {/* Transaction Risk Analysis */}
            <View style={styles.settingRow}>
              <View style={styles.settingInfo}>
                <AlertTriangle size={20} color={Colors.text.secondary} />
                <View style={styles.settingTextContainer}>
                  <Text style={styles.settingTitle}>交易风险分析</Text>
                  <Text style={styles.settingDescription}>
                    分析交易并提示潜在风险
                  </Text>
                </View>
              </View>
              <Switch
                value={settings.transactionRiskAnalysis}
                onValueChange={(value) => updateSettings({ transactionRiskAnalysis: value })}
                trackColor={{
                  false: Colors.background.tertiary,
                  true: Colors.primary.main,
                }}
                thumbColor={Colors.text.inverse}
              />
            </View>

            <View style={styles.settingDivider} />

            {/* High Risk Confirmation */}
            <View style={styles.settingRow}>
              <View style={styles.settingInfo}>
                <ShieldAlert size={20} color={Colors.text.secondary} />
                <View style={styles.settingTextContainer}>
                  <Text style={styles.settingTitle}>高风险交易确认</Text>
                  <Text style={styles.settingDescription}>
                    高风险操作需要额外确认
                  </Text>
                </View>
              </View>
              <Switch
                value={settings.requireConfirmForHighRisk}
                onValueChange={(value) => updateSettings({ requireConfirmForHighRisk: value })}
                trackColor={{
                  false: Colors.background.tertiary,
                  true: Colors.primary.main,
                }}
                thumbColor={Colors.text.inverse}
              />
            </View>

            <View style={styles.settingDivider} />

            {/* Auto Update */}
            <View style={styles.settingRow}>
              <View style={styles.settingInfo}>
                <RefreshCw size={20} color={Colors.text.secondary} />
                <View style={styles.settingTextContainer}>
                  <Text style={styles.settingTitle}>自动更新黑名单</Text>
                  <Text style={styles.settingDescription}>
                    定期自动更新钓鱼站点数据
                  </Text>
                </View>
              </View>
              <Switch
                value={settings.autoUpdateBlacklist}
                onValueChange={(value) => updateSettings({ autoUpdateBlacklist: value })}
                trackColor={{
                  false: Colors.background.tertiary,
                  true: Colors.primary.main,
                }}
                thumbColor={Colors.text.inverse}
              />
            </View>
          </View>
        </View>

        {/* Risk Indicators Legend */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>风险等级说明</Text>
          <View style={styles.legendCard}>
            <View style={styles.legendItem}>
              <View style={[styles.legendDot, { backgroundColor: Colors.status.success }]} />
              <Text style={styles.legendText}>安全 - 可以放心操作</Text>
            </View>
            <View style={styles.legendItem}>
              <View style={[styles.legendDot, { backgroundColor: Colors.status.warning }]} />
              <Text style={styles.legendText}>警告 - 请仔细检查</Text>
            </View>
            <View style={styles.legendItem}>
              <View style={[styles.legendDot, { backgroundColor: Colors.status.error }]} />
              <Text style={styles.legendText}>危险 - 建议取消操作</Text>
            </View>
            <View style={styles.legendItem}>
              <View style={[styles.legendDot, { backgroundColor: '#FF0000' }]} />
              <Text style={styles.legendText}>严重 - 强烈建议不要继续</Text>
            </View>
          </View>
        </View>

        {/* Tips */}
        <View style={styles.tipsCard}>
          <Text style={styles.tipsTitle}>安全提示</Text>
          <View style={styles.tipItem}>
            <Check size={16} color={Colors.status.success} />
            <Text style={styles.tipText}>始终验证 dApp URL 的真实性</Text>
          </View>
          <View style={styles.tipItem}>
            <Check size={16} color={Colors.status.success} />
            <Text style={styles.tipText}>谨慎对待无限授权请求</Text>
          </View>
          <View style={styles.tipItem}>
            <Check size={16} color={Colors.status.success} />
            <Text style={styles.tipText}>定期检查并撤销不必要的授权</Text>
          </View>
          <View style={styles.tipItem}>
            <X size={16} color={Colors.status.error} />
            <Text style={styles.tipText}>不要在任何网站输入助记词</Text>
          </View>
        </View>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.md,
    paddingBottom: Spacing.md,
  },
  backButton: {
    padding: Spacing.xs,
  },
  headerTitle: {
    ...Typography.titleMedium,
    color: Colors.text.primary,
    flex: 1,
    textAlign: 'center',
  },
  placeholder: {
    width: 32,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: Spacing.lg,
    paddingBottom: 100,
  },
  statusCard: {
    backgroundColor: Colors.background.secondary,
    borderRadius: BorderRadius.lg,
    padding: Spacing.xl,
    alignItems: 'center',
    borderWidth: 2,
    marginBottom: Spacing.lg,
  },
  statusIconContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.md,
  },
  statusTitle: {
    ...Typography.body,
    color: Colors.text.secondary,
    marginBottom: Spacing.xs,
  },
  statusText: {
    ...Typography.titleLarge,
    fontWeight: '700',
  },
  section: {
    marginBottom: Spacing.lg,
  },
  sectionTitle: {
    ...Typography.labelSmall,
    color: Colors.text.tertiary,
    marginBottom: Spacing.sm,
    marginLeft: Spacing.xs,
  },
  statsContainer: {
    flexDirection: 'row',
    backgroundColor: Colors.background.secondary,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    borderColor: Colors.border.default,
    padding: Spacing.md,
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
  },
  statDivider: {
    width: 1,
    backgroundColor: Colors.border.default,
    marginHorizontal: Spacing.md,
  },
  statValue: {
    ...Typography.titleMedium,
    color: Colors.text.primary,
    marginTop: Spacing.sm,
  },
  statLabel: {
    ...Typography.caption,
    color: Colors.text.tertiary,
    marginTop: Spacing.xs,
  },
  updateCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: Colors.background.secondary,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    borderColor: Colors.border.default,
    padding: Spacing.md,
    marginBottom: Spacing.lg,
  },
  updateInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  updateTextContainer: {
    marginLeft: Spacing.md,
  },
  updateTitle: {
    ...Typography.body,
    color: Colors.text.primary,
    fontWeight: '600',
  },
  updateSubtitle: {
    ...Typography.caption,
    color: Colors.text.tertiary,
    marginTop: 2,
  },
  rotating: {
    transform: [{ rotate: '360deg' }],
  },
  settingsCard: {
    backgroundColor: Colors.background.secondary,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    borderColor: Colors.border.default,
  },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: Spacing.md,
  },
  settingInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    marginRight: Spacing.md,
  },
  settingTextContainer: {
    marginLeft: Spacing.md,
    flex: 1,
  },
  settingTitle: {
    ...Typography.body,
    color: Colors.text.primary,
  },
  settingDescription: {
    ...Typography.caption,
    color: Colors.text.tertiary,
    marginTop: 2,
  },
  settingDivider: {
    height: 1,
    backgroundColor: Colors.border.default,
    marginLeft: Spacing.md + 20 + Spacing.md,
  },
  legendCard: {
    backgroundColor: Colors.background.secondary,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    borderColor: Colors.border.default,
    padding: Spacing.md,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Spacing.xs,
  },
  legendDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: Spacing.sm,
  },
  legendText: {
    ...Typography.body,
    color: Colors.text.secondary,
  },
  tipsCard: {
    backgroundColor: Colors.primary.main + '10',
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.primary.main + '30',
  },
  tipsTitle: {
    ...Typography.labelMedium,
    color: Colors.primary.main,
    marginBottom: Spacing.sm,
  },
  tipItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Spacing.xs,
  },
  tipText: {
    ...Typography.body,
    color: Colors.text.secondary,
    marginLeft: Spacing.sm,
    flex: 1,
  },
  pressed: {
    opacity: 0.8,
  },
});

