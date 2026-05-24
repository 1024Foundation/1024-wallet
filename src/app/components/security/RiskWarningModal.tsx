/**
 * Risk Warning Modal
 *
 * 交易风险警告弹窗
 */

import {
  AlertTriangle,
  ShieldAlert,
  ShieldX,
  Info,
  X,
} from 'lucide-react-native';
import React from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { Colors } from '@theme/colors';
import { BorderRadius, Spacing } from '@theme/spacing';
import { Typography } from '@theme/typography';

import type { RiskLevel, RiskResult, TransactionRiskAnalysis } from '../../../core/security/types';

// ============================================
// Types
// ============================================
interface RiskWarningModalProps {
  visible: boolean;
  analysis: TransactionRiskAnalysis | null;
  onConfirm: () => void;
  onCancel: () => void;
}

// ============================================
// Risk Level Config
// ============================================
const RISK_LEVEL_CONFIG: Record<RiskLevel, {
  icon: typeof AlertTriangle;
  color: string;
  title: string;
  bgColor: string;
}> = {
  info: {
    icon: Info,
    color: Colors.primary.main,
    title: '信息',
    bgColor: Colors.primary.main + '20',
  },
  warning: {
    icon: AlertTriangle,
    color: Colors.status.warning,
    title: '警告',
    bgColor: Colors.status.warning + '20',
  },
  danger: {
    icon: ShieldAlert,
    color: Colors.status.error,
    title: '危险',
    bgColor: Colors.status.error + '20',
  },
  critical: {
    icon: ShieldX,
    color: '#FF0000',
    title: '严重风险',
    bgColor: '#FF000020',
  },
};

// ============================================
// Component
// ============================================
export function RiskWarningModal({
  visible,
  analysis,
  onConfirm,
  onCancel,
}: RiskWarningModalProps) {
  if (!analysis) return null;

  const overallConfig = RISK_LEVEL_CONFIG[analysis.overallRisk];
  const OverallIcon = overallConfig.icon;

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onCancel}>
      <View style={styles.overlay}>
        <View style={styles.modal}>
          {/* Header */}
          <View style={[styles.header, { backgroundColor: overallConfig.bgColor }]}>
            <View style={[styles.iconContainer, { backgroundColor: overallConfig.color + '30' }]}>
              <OverallIcon size={32} color={overallConfig.color} />
            </View>
            <Text style={[styles.headerTitle, { color: overallConfig.color }]}>
              {overallConfig.title}
            </Text>
            <Pressable style={styles.closeButton} onPress={onCancel}>
              <X size={24} color={Colors.text.secondary} />
            </Pressable>
          </View>

          {/* Content */}
          <ScrollView style={styles.content} contentContainerStyle={styles.contentContainer}>
            <Text style={styles.description}>
              {analysis.risks.length > 0
                ? `检测到 ${analysis.risks.length} 个潜在风险`
                : '未检测到明显风险'}
            </Text>

            {/* Risk List */}
            {analysis.risks.map((risk, index) => (
              <RiskItem key={index} risk={risk} />
            ))}

            {/* Warning for critical/danger */}
            {(analysis.overallRisk === 'critical' || analysis.overallRisk === 'danger') && (
              <View style={styles.warningBox}>
                <ShieldAlert size={20} color={Colors.status.error} />
                <Text style={styles.warningText}>
                  此交易存在重大风险，强烈建议您取消操作。如果您确定要继续，请仔细核对所有细节。
                </Text>
              </View>
            )}
          </ScrollView>

          {/* Actions */}
          <View style={styles.actions}>
            <Pressable
              style={[styles.button, styles.cancelButton]}
              onPress={onCancel}>
              <Text style={styles.cancelButtonText}>取消</Text>
            </Pressable>
            <Pressable
              style={[
                styles.button,
                styles.confirmButton,
                !analysis.shouldProceed && styles.dangerButton,
              ]}
              onPress={onConfirm}>
              <Text style={styles.confirmButtonText}>
                {analysis.shouldProceed ? '继续' : '仍然继续'}
              </Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}

// ============================================
// Risk Item Component
// ============================================
function RiskItem({ risk }: { risk: RiskResult }) {
  const config = RISK_LEVEL_CONFIG[risk.level];
  const RiskIcon = config.icon;

  return (
    <View style={[styles.riskItem, { borderLeftColor: config.color }]}>
      <View style={styles.riskHeader}>
        <RiskIcon size={18} color={config.color} />
        <Text style={[styles.riskTitle, { color: config.color }]}>{risk.title}</Text>
      </View>
      <Text style={styles.riskDescription}>{risk.description}</Text>
      {risk.recommendation && (
        <Text style={styles.riskRecommendation}>{risk.recommendation}</Text>
      )}
    </View>
  );
}

// ============================================
// Styles
// ============================================
const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: Spacing.lg,
  },
  modal: {
    width: '100%',
    maxWidth: 400,
    backgroundColor: Colors.background.primary,
    borderRadius: BorderRadius.lg,
    overflow: 'hidden',
    maxHeight: '80%',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border.default,
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    ...Typography.titleMedium,
    flex: 1,
    marginLeft: Spacing.md,
    fontWeight: '700',
  },
  closeButton: {
    padding: Spacing.xs,
  },
  content: {
    maxHeight: 300,
  },
  contentContainer: {
    padding: Spacing.md,
  },
  description: {
    ...Typography.body,
    color: Colors.text.secondary,
    marginBottom: Spacing.md,
  },
  riskItem: {
    backgroundColor: Colors.background.secondary,
    borderRadius: BorderRadius.sm,
    padding: Spacing.md,
    marginBottom: Spacing.sm,
    borderLeftWidth: 4,
  },
  riskHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.xs,
  },
  riskTitle: {
    ...Typography.labelMedium,
    marginLeft: Spacing.sm,
    fontWeight: '600',
  },
  riskDescription: {
    ...Typography.body,
    color: Colors.text.secondary,
    marginTop: Spacing.xs,
  },
  riskRecommendation: {
    ...Typography.caption,
    color: Colors.text.tertiary,
    marginTop: Spacing.xs,
    fontStyle: 'italic',
  },
  warningBox: {
    flexDirection: 'row',
    backgroundColor: Colors.status.error + '15',
    borderRadius: BorderRadius.sm,
    padding: Spacing.md,
    marginTop: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.status.error + '30',
  },
  warningText: {
    ...Typography.body,
    color: Colors.status.error,
    flex: 1,
    marginLeft: Spacing.sm,
  },
  actions: {
    flexDirection: 'row',
    padding: Spacing.md,
    borderTopWidth: 1,
    borderTopColor: Colors.border.default,
  },
  button: {
    flex: 1,
    paddingVertical: Spacing.md,
    borderRadius: BorderRadius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelButton: {
    backgroundColor: Colors.background.secondary,
    marginRight: Spacing.sm,
    borderWidth: 1,
    borderColor: Colors.border.default,
  },
  cancelButtonText: {
    ...Typography.labelMedium,
    color: Colors.text.primary,
  },
  confirmButton: {
    backgroundColor: Colors.primary.main,
    marginLeft: Spacing.sm,
  },
  dangerButton: {
    backgroundColor: Colors.status.error,
  },
  confirmButtonText: {
    ...Typography.labelMedium,
    color: Colors.text.inverse,
  },
});

