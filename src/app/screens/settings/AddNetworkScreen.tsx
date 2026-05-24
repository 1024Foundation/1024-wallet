/**
 * Add Network Screen
 *
 * 添加自定义网络页面
 */

import React, { useState, useCallback } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { Text } from 'react-native-paper';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  ArrowLeft,
  Globe,
  Link,
  Hash,
  Coins,
  ExternalLink,
  CheckCircle,
} from 'lucide-react-native';

import { Screen } from '@components/common';
import { Colors } from '@theme/colors';
import { BorderRadius, Spacing } from '@theme/spacing';
import { Typography } from '@theme/typography';

import { chainManager, type EVMChainConfig } from '../../../core';

// ============================================
// Types
// ============================================
interface AddNetworkScreenProps {
  navigation: {
    goBack: () => void;
  };
}

// ============================================
// Component
// ============================================
export function AddNetworkScreen({ navigation }: AddNetworkScreenProps) {
  const insets = useSafeAreaInsets();

  const [networkName, setNetworkName] = useState('');
  const [rpcUrl, setRpcUrl] = useState('');
  const [chainId, setChainId] = useState('');
  const [currencySymbol, setCurrencySymbol] = useState('');
  const [currencyName, setCurrencyName] = useState('');
  const [blockExplorerUrl, setBlockExplorerUrl] = useState('');
  const [isVerifying, setIsVerifying] = useState(false);
  const [isVerified, setIsVerified] = useState(false);

  // Validate RPC URL
  const verifyRpcUrl = useCallback(async () => {
    if (!rpcUrl) {
      Alert.alert('请输入 RPC URL');
      return;
    }

    setIsVerifying(true);
    setIsVerified(false);

    try {
      const response = await fetch(rpcUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          jsonrpc: '2.0',
          method: 'eth_chainId',
          params: [],
          id: 1,
        }),
      });

      const data = await response.json();

      if (data.result) {
        const detectedChainId = parseInt(data.result, 16).toString();
        setChainId(detectedChainId);
        setIsVerified(true);
        Alert.alert('验证成功', `检测到 Chain ID: ${detectedChainId}`);
      } else {
        Alert.alert('验证失败', '无法获取 Chain ID');
      }
    } catch (error) {
      Alert.alert('验证失败', 'RPC URL 无法访问');
    } finally {
      setIsVerifying(false);
    }
  }, [rpcUrl]);

  // Save Network
  const handleSave = useCallback(() => {
    // Validation
    if (!networkName.trim()) {
      Alert.alert('请输入网络名称');
      return;
    }
    if (!rpcUrl.trim()) {
      Alert.alert('请输入 RPC URL');
      return;
    }
    if (!chainId.trim() || isNaN(Number(chainId))) {
      Alert.alert('请输入有效的 Chain ID');
      return;
    }
    if (!currencySymbol.trim()) {
      Alert.alert('请输入代币符号');
      return;
    }

    try {
      const newChain: EVMChainConfig = {
        id: `eip155:${chainId}`,
        chainId: parseInt(chainId, 10),
        name: networkName.trim(),
        shortName: currencySymbol.toUpperCase(),
        family: 'EVM',
        nativeCurrency: {
          name: currencyName.trim() || currencySymbol.trim(),
          symbol: currencySymbol.trim().toUpperCase(),
          decimals: 18,
        },
        rpcUrls: [rpcUrl.trim()],
        blockExplorers: blockExplorerUrl
          ? [{ name: 'Explorer', url: blockExplorerUrl.trim() }]
          : [],
        testnet: false,
        enabled: true,
      };

      chainManager.addCustomChain(newChain);
      Alert.alert('添加成功', `${networkName} 已添加到网络列表`, [
        { text: '确定', onPress: navigation.goBack },
      ]);
    } catch (error) {
      Alert.alert('添加失败', error instanceof Error ? error.message : '未知错误');
    }
  }, [networkName, rpcUrl, chainId, currencySymbol, currencyName, blockExplorerUrl, navigation]);

  // Render
  return (
    <Screen edges={['left', 'right']}>
      {/* Header */}
      <View style={[styles.header, { paddingTop: insets.top + Spacing.md }]}>
        <TouchableOpacity onPress={navigation.goBack} style={styles.backButton}>
          <ArrowLeft size={24} color={Colors.text.primary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>添加网络</Text>
        <View style={styles.placeholder} />
      </View>

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          style={styles.content}
          contentContainerStyle={styles.contentContainer}
          keyboardShouldPersistTaps="handled"
        >
          {/* Network Name */}
          <View style={styles.inputGroup}>
            <View style={styles.inputLabel}>
              <Globe size={16} color={Colors.text.tertiary} />
              <Text style={styles.labelText}>网络名称 *</Text>
            </View>
            <TextInput
              style={styles.input}
              value={networkName}
              onChangeText={setNetworkName}
              placeholder="例如: My Network"
              placeholderTextColor={Colors.text.tertiary}
            />
          </View>

          {/* RPC URL */}
          <View style={styles.inputGroup}>
            <View style={styles.inputLabel}>
              <Link size={16} color={Colors.text.tertiary} />
              <Text style={styles.labelText}>RPC URL *</Text>
            </View>
            <View style={styles.rpcInputContainer}>
              <TextInput
                style={[styles.input, styles.rpcInput]}
                value={rpcUrl}
                onChangeText={setRpcUrl}
                placeholder="https://rpc.example.com"
                placeholderTextColor={Colors.text.tertiary}
                autoCapitalize="none"
                autoCorrect={false}
                keyboardType="url"
              />
              <TouchableOpacity
                style={[
                  styles.verifyButton,
                  isVerified && styles.verifyButtonSuccess,
                ]}
                onPress={verifyRpcUrl}
                disabled={isVerifying}
              >
                {isVerified ? (
                  <CheckCircle size={18} color={Colors.status.success} />
                ) : (
                  <Text style={styles.verifyButtonText}>
                    {isVerifying ? '验证中...' : '验证'}
                  </Text>
                )}
              </TouchableOpacity>
            </View>
          </View>

          {/* Chain ID */}
          <View style={styles.inputGroup}>
            <View style={styles.inputLabel}>
              <Hash size={16} color={Colors.text.tertiary} />
              <Text style={styles.labelText}>Chain ID *</Text>
            </View>
            <TextInput
              style={styles.input}
              value={chainId}
              onChangeText={setChainId}
              placeholder="例如: 1"
              placeholderTextColor={Colors.text.tertiary}
              keyboardType="numeric"
            />
          </View>

          {/* Currency Symbol */}
          <View style={styles.inputGroup}>
            <View style={styles.inputLabel}>
              <Coins size={16} color={Colors.text.tertiary} />
              <Text style={styles.labelText}>代币符号 *</Text>
            </View>
            <TextInput
              style={styles.input}
              value={currencySymbol}
              onChangeText={setCurrencySymbol}
              placeholder="例如: ETH"
              placeholderTextColor={Colors.text.tertiary}
              autoCapitalize="characters"
            />
          </View>

          {/* Currency Name (Optional) */}
          <View style={styles.inputGroup}>
            <View style={styles.inputLabel}>
              <Coins size={16} color={Colors.text.tertiary} />
              <Text style={styles.labelText}>代币名称（可选）</Text>
            </View>
            <TextInput
              style={styles.input}
              value={currencyName}
              onChangeText={setCurrencyName}
              placeholder="例如: Ether"
              placeholderTextColor={Colors.text.tertiary}
            />
          </View>

          {/* Block Explorer (Optional) */}
          <View style={styles.inputGroup}>
            <View style={styles.inputLabel}>
              <ExternalLink size={16} color={Colors.text.tertiary} />
              <Text style={styles.labelText}>区块浏览器 URL（可选）</Text>
            </View>
            <TextInput
              style={styles.input}
              value={blockExplorerUrl}
              onChangeText={setBlockExplorerUrl}
              placeholder="https://explorer.example.com/"
              placeholderTextColor={Colors.text.tertiary}
              autoCapitalize="none"
              autoCorrect={false}
              keyboardType="url"
            />
          </View>

          {/* Warning */}
          <View style={styles.warningBox}>
            <Text style={styles.warningText}>
              ⚠️ 只添加您信任的网络。恶意网络可能会窃取您的资产。
            </Text>
          </View>
        </ScrollView>

        {/* Save Button */}
        <View style={styles.footer}>
          <TouchableOpacity style={styles.saveButton} onPress={handleSave}>
            <Text style={styles.saveButtonText}>保存网络</Text>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </Screen>
  );
}

// ============================================
// Styles
// ============================================
const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border.default,
  },
  backButton: {
    marginRight: Spacing.md,
  },
  headerTitle: {
    ...Typography.titleMedium,
    color: Colors.text.primary,
    flex: 1,
    textAlign: 'center',
  },
  placeholder: {
    width: 24,
    marginLeft: Spacing.md,
  },
  content: {
    flex: 1,
  },
  contentContainer: {
    padding: Spacing.lg,
    gap: Spacing.md,
  },
  inputGroup: {
    gap: Spacing.xs,
  },
  inputLabel: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
  },
  labelText: {
    ...Typography.labelSmall,
    color: Colors.text.secondary,
  },
  input: {
    backgroundColor: Colors.background.secondary,
    borderRadius: BorderRadius.md,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.md,
    fontSize: 16,
    color: Colors.text.primary,
    borderWidth: 1,
    borderColor: Colors.border.default,
  },
  rpcInputContainer: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  rpcInput: {
    flex: 1,
  },
  verifyButton: {
    backgroundColor: Colors.primary.main + '20',
    paddingHorizontal: Spacing.md,
    borderRadius: BorderRadius.md,
    justifyContent: 'center',
    alignItems: 'center',
  },
  verifyButtonSuccess: {
    backgroundColor: Colors.status.success + '20',
  },
  verifyButtonText: {
    ...Typography.labelSmall,
    color: Colors.primary.main,
  },
  warningBox: {
    backgroundColor: Colors.status.warning + '15',
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    marginTop: Spacing.md,
  },
  warningText: {
    ...Typography.caption,
    color: Colors.status.warning,
  },
  footer: {
    padding: Spacing.lg,
    borderTopWidth: 1,
    borderTopColor: Colors.border.default,
  },
  saveButton: {
    backgroundColor: Colors.primary.main,
    borderRadius: BorderRadius.md,
    paddingVertical: Spacing.md,
    alignItems: 'center',
  },
  saveButtonText: {
    ...Typography.labelMedium,
    color: Colors.text.inverse,
  },
});

export default AddNetworkScreen;
