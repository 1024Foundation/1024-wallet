/**
 * QR Scanner Modal
 *
 * 二维码扫描模态框
 * 支持 WalletConnect URI、Solana Pay URL、地址扫描
 */

import React, { useState, useCallback, useEffect } from 'react';
import {
  View,
  StyleSheet,
  Modal,
  TouchableOpacity,
  TextInput,
  Alert,
  Dimensions,
  Platform,
  Linking,
  PermissionsAndroid,
} from 'react-native';
import { Text } from 'react-native-paper';
import { X, Camera, Keyboard, FlashlightOff, Flashlight } from 'lucide-react-native';

import { Colors } from '../../theme/colors';

// ============================================
// Types
// ============================================
export type QRScanResult = {
  type: 'address' | 'walletconnect' | 'solana-pay' | 'mwa' | 'url' | 'unknown';
  value: string;
  data?: Record<string, string>;
};

export interface QRScannerModalProps {
  visible: boolean;
  onClose: () => void;
  onScan: (result: QRScanResult) => void;
  title?: string;
  description?: string;
  /** 只允许扫描特定类型 */
  allowedTypes?: QRScanResult['type'][];
}

// ============================================
// Constants
// ============================================
const { width: SCREEN_WIDTH } = Dimensions.get('window');
const SCAN_AREA_SIZE = SCREEN_WIDTH * 0.7;

// ============================================
// Component
// ============================================
export function QRScannerModal({
  visible,
  onClose,
  onScan,
  title = '扫描二维码',
  description = '将二维码置于框内自动扫描',
  allowedTypes,
}: QRScannerModalProps) {
  const [hasPermission, setHasPermission] = useState<boolean | null>(null);
  const [isFlashOn, setIsFlashOn] = useState(false);
  const [showManualInput, setShowManualInput] = useState(false);
  const [manualValue, setManualValue] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);

  // ============================================
  // Permission Handling
  // ============================================
  useEffect(() => {
    if (visible) {
      requestCameraPermission();
    }
  }, [visible]);

  const requestCameraPermission = async () => {
    try {
      if (Platform.OS === 'android') {
        const granted = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.CAMERA,
          {
            title: '相机权限',
            message: 'Wallet1024 需要访问您的相机来扫描二维码',
            buttonNeutral: '稍后询问',
            buttonNegative: '拒绝',
            buttonPositive: '允许',
          }
        );
        setHasPermission(granted === PermissionsAndroid.RESULTS.GRANTED);
      } else {
        // iOS permissions are handled by the camera library
        setHasPermission(true);
      }
    } catch (err) {
      console.error('Camera permission error:', err);
      setHasPermission(false);
    }
  };

  // ============================================
  // QR Code Parsing
  // ============================================
  const parseQRCode = useCallback((value: string): QRScanResult => {
    const trimmedValue = value.trim();

    // WalletConnect URI
    if (trimmedValue.startsWith('wc:')) {
      return { type: 'walletconnect', value: trimmedValue };
    }

    // Solana Pay URL
    if (trimmedValue.startsWith('solana:')) {
      const url = new URL(trimmedValue);
      const recipient = url.pathname;
      const params: Record<string, string> = {};
      url.searchParams.forEach((v, k) => {
        params[k] = v;
      });
      return {
        type: 'solana-pay',
        value: trimmedValue,
        data: { recipient, ...params },
      };
    }

    // MWA deep link
    if (trimmedValue.startsWith('solana-wallet://')) {
      return { type: 'mwa', value: trimmedValue };
    }

    // Ethereum address (0x...)
    if (/^0x[a-fA-F0-9]{40}$/.test(trimmedValue)) {
      return { type: 'address', value: trimmedValue };
    }

    // Solana address (Base58, 32-44 chars)
    if (/^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(trimmedValue)) {
      return { type: 'address', value: trimmedValue };
    }

    // HTTP/HTTPS URL
    if (trimmedValue.startsWith('http://') || trimmedValue.startsWith('https://')) {
      return { type: 'url', value: trimmedValue };
    }

    // Ethereum URI (EIP-681)
    if (trimmedValue.startsWith('ethereum:')) {
      const match = trimmedValue.match(/^ethereum:(0x[a-fA-F0-9]{40})/);
      if (match) {
        return { type: 'address', value: match[1] };
      }
    }

    return { type: 'unknown', value: trimmedValue };
  }, []);

  // ============================================
  // Scan Handler
  // ============================================
  const handleScan = useCallback(
    (value: string) => {
      if (isProcessing) return;

      setIsProcessing(true);
      const result = parseQRCode(value);

      // Check if type is allowed
      if (allowedTypes && !allowedTypes.includes(result.type)) {
        Alert.alert(
          '不支持的二维码',
          '请扫描正确类型的二维码',
          [{ text: '确定', onPress: () => setIsProcessing(false) }]
        );
        return;
      }

      onScan(result);
      setIsProcessing(false);
      onClose();
    },
    [allowedTypes, isProcessing, onClose, onScan, parseQRCode]
  );

  // ============================================
  // Manual Input Handler
  // ============================================
  const handleManualSubmit = useCallback(() => {
    if (!manualValue.trim()) {
      Alert.alert('请输入内容');
      return;
    }
    handleScan(manualValue.trim());
    setManualValue('');
    setShowManualInput(false);
  }, [handleScan, manualValue]);

  // ============================================
  // Open Settings
  // ============================================
  const openSettings = () => {
    Linking.openSettings();
  };

  // ============================================
  // Render
  // ============================================
  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="fullScreen"
      onRequestClose={onClose}
    >
      <View style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={onClose} style={styles.closeButton}>
            <X size={24} color={Colors.white} />
          </TouchableOpacity>
          <Text style={styles.title}>{title}</Text>
          <TouchableOpacity
            onPress={() => setShowManualInput(!showManualInput)}
            style={styles.keyboardButton}
          >
            <Keyboard size={24} color={Colors.white} />
          </TouchableOpacity>
        </View>

        {/* Content */}
        <View style={styles.content}>
          {showManualInput ? (
            // Manual Input View
            <View style={styles.manualInputContainer}>
              <Text style={styles.manualInputLabel}>手动输入</Text>
              <TextInput
                style={styles.manualInput}
                placeholder="输入地址或 WalletConnect URI"
                placeholderTextColor={Colors.textSecondary}
                value={manualValue}
                onChangeText={setManualValue}
                autoCapitalize="none"
                autoCorrect={false}
                multiline
              />
              <TouchableOpacity
                style={styles.submitButton}
                onPress={handleManualSubmit}
              >
                <Text style={styles.submitButtonText}>确认</Text>
              </TouchableOpacity>
            </View>
          ) : hasPermission === false ? (
            // No Permission View
            <View style={styles.noPermissionContainer}>
              <Camera size={64} color={Colors.textSecondary} />
              <Text style={styles.noPermissionText}>
                需要相机权限才能扫描二维码
              </Text>
              <TouchableOpacity
                style={styles.settingsButton}
                onPress={openSettings}
              >
                <Text style={styles.settingsButtonText}>打开设置</Text>
              </TouchableOpacity>
            </View>
          ) : (
            // Camera View (placeholder)
            <View style={styles.cameraContainer}>
              {/* 
                TODO: 集成实际相机组件
                推荐使用:
                - react-native-vision-camera + ml-kit 
                - react-native-camera-kit
                
                示例:
                <Camera
                  style={StyleSheet.absoluteFill}
                  device={device}
                  isActive={visible}
                  codeScanner={{
                    codeTypes: ['qr'],
                    onCodeScanned: (codes) => {
                      if (codes.length > 0) {
                        handleScan(codes[0].value);
                      }
                    },
                  }}
                />
              */}
              <View style={styles.cameraPlaceholder}>
                <Camera size={48} color={Colors.textSecondary} />
                <Text style={styles.placeholderText}>
                  相机预览区域
                </Text>
                <Text style={styles.placeholderSubtext}>
                  请安装相机库后启用扫描功能
                </Text>
                <Text style={styles.placeholderSubtext}>
                  或点击右上角键盘图标手动输入
                </Text>
              </View>

              {/* Scan Area Overlay */}
              <View style={styles.scanAreaContainer}>
                <View style={styles.scanArea}>
                  {/* Corner markers */}
                  <View style={[styles.corner, styles.topLeft]} />
                  <View style={[styles.corner, styles.topRight]} />
                  <View style={[styles.corner, styles.bottomLeft]} />
                  <View style={[styles.corner, styles.bottomRight]} />
                </View>
              </View>

              {/* Description */}
              <View style={styles.descriptionContainer}>
                <Text style={styles.description}>{description}</Text>
              </View>

              {/* Flash Toggle */}
              <TouchableOpacity
                style={styles.flashButton}
                onPress={() => setIsFlashOn(!isFlashOn)}
              >
                {isFlashOn ? (
                  <Flashlight size={28} color={Colors.primary} />
                ) : (
                  <FlashlightOff size={28} color={Colors.white} />
                )}
              </TouchableOpacity>
            </View>
          )}
        </View>

        {/* Supported Types Hint */}
        <View style={styles.hintsContainer}>
          <Text style={styles.hintsTitle}>支持扫描:</Text>
          <Text style={styles.hintsText}>
            • WalletConnect 连接码{'\n'}
            • 钱包地址 (EVM / Solana){'\n'}
            • Solana Pay 支付链接{'\n'}
            • dApp 深度链接
          </Text>
        </View>
      </View>
    </Modal>
  );
}

// ============================================
// Styles
// ============================================
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: Platform.OS === 'ios' ? 60 : 20,
    paddingBottom: 16,
    backgroundColor: Colors.surface,
  },
  closeButton: {
    padding: 8,
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
    color: Colors.text,
  },
  keyboardButton: {
    padding: 8,
  },
  content: {
    flex: 1,
  },
  cameraContainer: {
    flex: 1,
    position: 'relative',
  },
  cameraPlaceholder: {
    flex: 1,
    backgroundColor: Colors.surfaceLight,
    justifyContent: 'center',
    alignItems: 'center',
  },
  placeholderText: {
    marginTop: 16,
    fontSize: 16,
    color: Colors.textSecondary,
  },
  placeholderSubtext: {
    marginTop: 8,
    fontSize: 14,
    color: Colors.textTertiary,
  },
  scanAreaContainer: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'center',
    alignItems: 'center',
  },
  scanArea: {
    width: SCAN_AREA_SIZE,
    height: SCAN_AREA_SIZE,
    position: 'relative',
  },
  corner: {
    position: 'absolute',
    width: 24,
    height: 24,
    borderColor: Colors.primary,
  },
  topLeft: {
    top: 0,
    left: 0,
    borderLeftWidth: 3,
    borderTopWidth: 3,
  },
  topRight: {
    top: 0,
    right: 0,
    borderRightWidth: 3,
    borderTopWidth: 3,
  },
  bottomLeft: {
    bottom: 0,
    left: 0,
    borderLeftWidth: 3,
    borderBottomWidth: 3,
  },
  bottomRight: {
    bottom: 0,
    right: 0,
    borderRightWidth: 3,
    borderBottomWidth: 3,
  },
  descriptionContainer: {
    position: 'absolute',
    bottom: 120,
    left: 0,
    right: 0,
    alignItems: 'center',
  },
  description: {
    fontSize: 14,
    color: Colors.textSecondary,
    textAlign: 'center',
  },
  flashButton: {
    position: 'absolute',
    bottom: 40,
    alignSelf: 'center',
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: Colors.surface,
    justifyContent: 'center',
    alignItems: 'center',
  },
  noPermissionContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 32,
  },
  noPermissionText: {
    marginTop: 16,
    fontSize: 16,
    color: Colors.textSecondary,
    textAlign: 'center',
  },
  settingsButton: {
    marginTop: 24,
    paddingVertical: 12,
    paddingHorizontal: 24,
    backgroundColor: Colors.primary,
    borderRadius: 8,
  },
  settingsButtonText: {
    color: Colors.white,
    fontSize: 16,
    fontWeight: '600',
  },
  manualInputContainer: {
    flex: 1,
    padding: 24,
  },
  manualInputLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.text,
    marginBottom: 12,
  },
  manualInput: {
    backgroundColor: Colors.surface,
    borderRadius: 12,
    padding: 16,
    fontSize: 14,
    color: Colors.text,
    minHeight: 120,
    textAlignVertical: 'top',
  },
  submitButton: {
    marginTop: 24,
    paddingVertical: 16,
    backgroundColor: Colors.primary,
    borderRadius: 12,
    alignItems: 'center',
  },
  submitButtonText: {
    color: Colors.white,
    fontSize: 16,
    fontWeight: '600',
  },
  hintsContainer: {
    padding: 16,
    backgroundColor: Colors.surface,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  hintsTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.textSecondary,
    marginBottom: 8,
  },
  hintsText: {
    fontSize: 12,
    color: Colors.textTertiary,
    lineHeight: 18,
  },
});

export default QRScannerModal;
