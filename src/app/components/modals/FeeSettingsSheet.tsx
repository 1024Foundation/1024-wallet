/**
 * Fee Settings Sheet
 *
 * Gas 费用设置底部弹窗
 * 支持 EVM 链的 Gas 自定义设置
 */

import React, { useState, useCallback, useEffect } from 'react';
import {
  View,
  StyleSheet,
  Modal,
  TouchableOpacity,
  TextInput,
  ScrollView,
  Platform,
  Dimensions,
} from 'react-native';
import { Text } from 'react-native-paper';
import { X, Zap, Clock, Snail, Settings } from 'lucide-react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  runOnJS,
} from 'react-native-reanimated';

import { Colors } from '../../theme/colors';

// ============================================
// Types
// ============================================
export interface GasSettings {
  /** Gas 限制 */
  gasLimit: string;
  /** Gas 价格 (Legacy) - Gwei */
  gasPrice?: string;
  /** 最大 Gas 费用 (EIP-1559) - Gwei */
  maxFeePerGas?: string;
  /** 最大优先费用 (EIP-1559) - Gwei */
  maxPriorityFeePerGas?: string;
  /** 是否使用 EIP-1559 */
  isEIP1559?: boolean;
}

export interface GasPreset {
  id: 'slow' | 'standard' | 'fast' | 'custom';
  label: string;
  description: string;
  gasPrice?: string;
  maxFeePerGas?: string;
  maxPriorityFeePerGas?: string;
  estimatedTime: string;
  estimatedCost: string;
}

export interface FeeSettingsSheetProps {
  visible: boolean;
  onClose: () => void;
  onConfirm: (settings: GasSettings) => void;
  /** 当前 Gas 设置 */
  currentSettings?: GasSettings;
  /** 链的原生代币符号 */
  nativeSymbol?: string;
  /** 预设选项 */
  presets?: GasPreset[];
  /** 是否支持 EIP-1559 */
  supportsEIP1559?: boolean;
}

// ============================================
// Default Presets
// ============================================
const DEFAULT_PRESETS: GasPreset[] = [
  {
    id: 'slow',
    label: '慢速',
    description: '节省费用，等待较久',
    gasPrice: '10',
    maxFeePerGas: '15',
    maxPriorityFeePerGas: '1',
    estimatedTime: '~10 分钟',
    estimatedCost: '$0.50',
  },
  {
    id: 'standard',
    label: '标准',
    description: '推荐选项',
    gasPrice: '20',
    maxFeePerGas: '30',
    maxPriorityFeePerGas: '1.5',
    estimatedTime: '~3 分钟',
    estimatedCost: '$1.00',
  },
  {
    id: 'fast',
    label: '快速',
    description: '优先处理',
    gasPrice: '40',
    maxFeePerGas: '50',
    maxPriorityFeePerGas: '2',
    estimatedTime: '~30 秒',
    estimatedCost: '$2.00',
  },
];

// ============================================
// Component
// ============================================
const { height: SCREEN_HEIGHT } = Dimensions.get('window');

export function FeeSettingsSheet({
  visible,
  onClose,
  onConfirm,
  currentSettings,
  nativeSymbol = 'ETH',
  presets = DEFAULT_PRESETS,
  supportsEIP1559 = true,
}: FeeSettingsSheetProps) {
  const [selectedPreset, setSelectedPreset] = useState<GasPreset['id']>('standard');
  const [isAdvancedMode, setIsAdvancedMode] = useState(false);
  const [gasLimit, setGasLimit] = useState(currentSettings?.gasLimit || '21000');
  const [gasPrice, setGasPrice] = useState(currentSettings?.gasPrice || '20');
  const [maxFeePerGas, setMaxFeePerGas] = useState(currentSettings?.maxFeePerGas || '30');
  const [maxPriorityFee, setMaxPriorityFee] = useState(
    currentSettings?.maxPriorityFeePerGas || '1.5'
  );

  // Animation
  const translateY = useSharedValue(SCREEN_HEIGHT);

  useEffect(() => {
    if (visible) {
      translateY.value = withSpring(0, { damping: 20 });
    } else {
      translateY.value = withSpring(SCREEN_HEIGHT);
    }
  }, [visible, translateY]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }],
  }));

  // ============================================
  // Handlers
  // ============================================
  const handlePresetSelect = useCallback((preset: GasPreset) => {
    setSelectedPreset(preset.id);
    if (preset.id !== 'custom') {
      setGasPrice(preset.gasPrice || '20');
      setMaxFeePerGas(preset.maxFeePerGas || '30');
      setMaxPriorityFee(preset.maxPriorityFeePerGas || '1.5');
    }
  }, []);

  const handleConfirm = useCallback(() => {
    const settings: GasSettings = {
      gasLimit,
      isEIP1559: supportsEIP1559,
    };

    if (supportsEIP1559) {
      settings.maxFeePerGas = maxFeePerGas;
      settings.maxPriorityFeePerGas = maxPriorityFee;
    } else {
      settings.gasPrice = gasPrice;
    }

    onConfirm(settings);
    onClose();
  }, [
    gasLimit,
    gasPrice,
    maxFeePerGas,
    maxPriorityFee,
    onClose,
    onConfirm,
    supportsEIP1559,
  ]);

  const getPresetIcon = (id: GasPreset['id']) => {
    switch (id) {
      case 'slow':
        return <Snail size={20} color={Colors.warning} />;
      case 'standard':
        return <Clock size={20} color={Colors.primary} />;
      case 'fast':
        return <Zap size={20} color={Colors.success} />;
      default:
        return <Settings size={20} color={Colors.textSecondary} />;
    }
  };

  // ============================================
  // Render
  // ============================================
  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <TouchableOpacity
          style={styles.backdrop}
          activeOpacity={1}
          onPress={onClose}
        />
        <Animated.View style={[styles.sheet, animatedStyle]}>
          {/* Header */}
          <View style={styles.header}>
            <Text style={styles.title}>Gas 费用设置</Text>
            <TouchableOpacity onPress={onClose} style={styles.closeButton}>
              <X size={24} color={Colors.text} />
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
            {/* Preset Options */}
            <View style={styles.presetsContainer}>
              {presets.map((preset) => (
                <TouchableOpacity
                  key={preset.id}
                  style={[
                    styles.presetCard,
                    selectedPreset === preset.id && styles.presetCardSelected,
                  ]}
                  onPress={() => handlePresetSelect(preset)}
                >
                  <View style={styles.presetHeader}>
                    {getPresetIcon(preset.id)}
                    <Text style={styles.presetLabel}>{preset.label}</Text>
                    {selectedPreset === preset.id && (
                      <View style={styles.selectedBadge}>
                        <Text style={styles.selectedBadgeText}>✓</Text>
                      </View>
                    )}
                  </View>
                  <Text style={styles.presetDescription}>{preset.description}</Text>
                  <View style={styles.presetDetails}>
                    <Text style={styles.presetTime}>{preset.estimatedTime}</Text>
                    <Text style={styles.presetCost}>{preset.estimatedCost}</Text>
                  </View>
                </TouchableOpacity>
              ))}
            </View>

            {/* Advanced Toggle */}
            <TouchableOpacity
              style={styles.advancedToggle}
              onPress={() => setIsAdvancedMode(!isAdvancedMode)}
            >
              <Settings size={18} color={Colors.textSecondary} />
              <Text style={styles.advancedToggleText}>
                {isAdvancedMode ? '隐藏高级设置' : '显示高级设置'}
              </Text>
            </TouchableOpacity>

            {/* Advanced Settings */}
            {isAdvancedMode && (
              <View style={styles.advancedContainer}>
                {/* Gas Limit */}
                <View style={styles.inputGroup}>
                  <Text style={styles.inputLabel}>Gas 限制</Text>
                  <TextInput
                    style={styles.input}
                    value={gasLimit}
                    onChangeText={setGasLimit}
                    keyboardType="numeric"
                    placeholder="21000"
                    placeholderTextColor={Colors.textTertiary}
                  />
                  <Text style={styles.inputHint}>
                    预估 Gas 用量，多余部分会退还
                  </Text>
                </View>

                {supportsEIP1559 ? (
                  <>
                    {/* Max Fee Per Gas (EIP-1559) */}
                    <View style={styles.inputGroup}>
                      <Text style={styles.inputLabel}>最大 Gas 费用 (Gwei)</Text>
                      <TextInput
                        style={styles.input}
                        value={maxFeePerGas}
                        onChangeText={setMaxFeePerGas}
                        keyboardType="decimal-pad"
                        placeholder="30"
                        placeholderTextColor={Colors.textTertiary}
                      />
                      <Text style={styles.inputHint}>
                        愿意支付的最高 Gas 价格
                      </Text>
                    </View>

                    {/* Max Priority Fee (EIP-1559) */}
                    <View style={styles.inputGroup}>
                      <Text style={styles.inputLabel}>优先费用 (Gwei)</Text>
                      <TextInput
                        style={styles.input}
                        value={maxPriorityFee}
                        onChangeText={setMaxPriorityFee}
                        keyboardType="decimal-pad"
                        placeholder="1.5"
                        placeholderTextColor={Colors.textTertiary}
                      />
                      <Text style={styles.inputHint}>
                        支付给矿工的小费
                      </Text>
                    </View>
                  </>
                ) : (
                  /* Gas Price (Legacy) */
                  <View style={styles.inputGroup}>
                    <Text style={styles.inputLabel}>Gas 价格 (Gwei)</Text>
                    <TextInput
                      style={styles.input}
                      value={gasPrice}
                      onChangeText={setGasPrice}
                      keyboardType="decimal-pad"
                      placeholder="20"
                      placeholderTextColor={Colors.textTertiary}
                    />
                  </View>
                )}

                {/* Estimated Total */}
                <View style={styles.estimatedTotal}>
                  <Text style={styles.estimatedLabel}>预估总费用</Text>
                  <Text style={styles.estimatedValue}>
                    {(
                      (parseFloat(gasLimit) || 0) *
                      (parseFloat(supportsEIP1559 ? maxFeePerGas : gasPrice) || 0) /
                      1e9
                    ).toFixed(6)}{' '}
                    {nativeSymbol}
                  </Text>
                </View>
              </View>
            )}
          </ScrollView>

          {/* Confirm Button */}
          <View style={styles.footer}>
            <TouchableOpacity style={styles.confirmButton} onPress={handleConfirm}>
              <Text style={styles.confirmButtonText}>确认</Text>
            </TouchableOpacity>
          </View>
        </Animated.View>
      </View>
    </Modal>
  );
}

// ============================================
// Styles
// ============================================
const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  sheet: {
    backgroundColor: Colors.background,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: SCREEN_HEIGHT * 0.85,
    paddingBottom: Platform.OS === 'ios' ? 34 : 16,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
    color: Colors.text,
  },
  closeButton: {
    position: 'absolute',
    right: 16,
    padding: 4,
  },
  content: {
    padding: 16,
  },
  presetsContainer: {
    gap: 12,
  },
  presetCard: {
    backgroundColor: Colors.surface,
    borderRadius: 12,
    padding: 16,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  presetCardSelected: {
    borderColor: Colors.primary,
  },
  presetHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  presetLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.text,
    flex: 1,
  },
  selectedBadge: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: Colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  selectedBadgeText: {
    color: Colors.white,
    fontSize: 12,
    fontWeight: '600',
  },
  presetDescription: {
    fontSize: 14,
    color: Colors.textSecondary,
    marginBottom: 12,
  },
  presetDetails: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  presetTime: {
    fontSize: 13,
    color: Colors.textTertiary,
  },
  presetCost: {
    fontSize: 13,
    color: Colors.primary,
    fontWeight: '500',
  },
  advancedToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 16,
    marginTop: 8,
  },
  advancedToggleText: {
    fontSize: 14,
    color: Colors.textSecondary,
  },
  advancedContainer: {
    backgroundColor: Colors.surface,
    borderRadius: 12,
    padding: 16,
    gap: 16,
  },
  inputGroup: {
    gap: 8,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '500',
    color: Colors.text,
  },
  input: {
    backgroundColor: Colors.background,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 12,
    fontSize: 16,
    color: Colors.text,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  inputHint: {
    fontSize: 12,
    color: Colors.textTertiary,
  },
  estimatedTotal: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  estimatedLabel: {
    fontSize: 14,
    color: Colors.textSecondary,
  },
  estimatedValue: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.text,
  },
  footer: {
    paddingHorizontal: 16,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  confirmButton: {
    backgroundColor: Colors.primary,
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
  },
  confirmButtonText: {
    color: Colors.white,
    fontSize: 16,
    fontWeight: '600',
  },
});

export default FeeSettingsSheet;
