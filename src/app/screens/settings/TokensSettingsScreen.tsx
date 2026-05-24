/**
 * Tokens Settings Screen
 *
 * 代币管理设置页面
 */

import React, { useCallback, useEffect, useState } from 'react';
import {
  View,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  TextInput,
  Switch,
  Alert,
} from 'react-native';
import { Text } from 'react-native-paper';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  ArrowLeft,
  Plus,
  Search,
  Eye,
  EyeOff,
  Trash2,
  Coins,
} from 'lucide-react-native';

import { Screen } from '@components/common';
import { Colors } from '@theme/colors';
import { BorderRadius, Spacing } from '@theme/spacing';
import { Typography } from '@theme/typography';

import { tokenManager, type TokenInfo } from '../../../core';
import { useNetworkStore } from '../../store/networkStore';

// ============================================
// Types
// ============================================
interface TokensSettingsScreenProps {
  navigation: {
    goBack: () => void;
  };
}

// ============================================
// Component
// ============================================
export function TokensSettingsScreen({ navigation }: TokensSettingsScreenProps) {
  const insets = useSafeAreaInsets();
  const activeChain = useNetworkStore(state => state.activeChain);

  const [tokens, setTokens] = useState<TokenInfo[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [showAddForm, setShowAddForm] = useState(false);

  // Add Token Form
  const [newTokenAddress, setNewTokenAddress] = useState('');
  const [newTokenName, setNewTokenName] = useState('');
  const [newTokenSymbol, setNewTokenSymbol] = useState('');
  const [newTokenDecimals, setNewTokenDecimals] = useState('18');

  // Load tokens
  useEffect(() => {
    loadTokens();
  }, [activeChain]);

  const loadTokens = () => {
    if (!activeChain) return;
    const allTokens = tokenManager.getTokensForChain(activeChain.id);
    setTokens(allTokens);
  };

  // Filter tokens
  const filteredTokens = tokens.filter(token =>
    token.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    token.symbol.toLowerCase().includes(searchQuery.toLowerCase()) ||
    token.address.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Handlers
  const handleToggleVisibility = useCallback((token: TokenInfo) => {
    if (token.isHidden) {
      tokenManager.showToken(token.id);
    } else {
      tokenManager.hideToken(token.id);
    }
    loadTokens();
  }, []);

  const handleDeleteCustomToken = useCallback((token: TokenInfo) => {
    Alert.alert(
      '删除代币',
      `确定要删除 ${token.symbol} 吗？`,
      [
        { text: '取消', style: 'cancel' },
        {
          text: '删除',
          style: 'destructive',
          onPress: () => {
            tokenManager.removeCustomToken(token.id);
            loadTokens();
          },
        },
      ]
    );
  }, []);

  const handleAddToken = useCallback(async () => {
    if (!activeChain) return;

    if (!newTokenAddress.trim()) {
      Alert.alert('请输入代币合约地址');
      return;
    }

    try {
      await tokenManager.addCustomToken({
        chainId: activeChain.id,
        address: newTokenAddress.trim(),
        name: newTokenName.trim() || undefined,
        symbol: newTokenSymbol.trim() || undefined,
        decimals: parseInt(newTokenDecimals, 10) || undefined,
      });

      // Reset form
      setNewTokenAddress('');
      setNewTokenName('');
      setNewTokenSymbol('');
      setNewTokenDecimals('18');
      setShowAddForm(false);
      loadTokens();

      Alert.alert('添加成功', '代币已添加到列表');
    } catch (error) {
      Alert.alert('添加失败', error instanceof Error ? error.message : '未知错误');
    }
  }, [activeChain, newTokenAddress, newTokenName, newTokenSymbol, newTokenDecimals]);

  // Render token item
  const renderToken = ({ item }: { item: TokenInfo }) => (
    <View style={styles.tokenItem}>
      <View style={styles.tokenIcon}>
        <Coins size={24} color={Colors.text.tertiary} />
      </View>
      <View style={styles.tokenInfo}>
        <Text style={styles.tokenName}>{item.symbol}</Text>
        <Text style={styles.tokenSubtitle} numberOfLines={1}>
          {item.name} {item.isCustom && '(自定义)'}
        </Text>
      </View>
      <View style={styles.tokenActions}>
        {item.isCustom && (
          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => handleDeleteCustomToken(item)}
          >
            <Trash2 size={18} color={Colors.status.error} />
          </TouchableOpacity>
        )}
        <TouchableOpacity
          style={styles.actionButton}
          onPress={() => handleToggleVisibility(item)}
        >
          {item.isHidden ? (
            <EyeOff size={18} color={Colors.text.tertiary} />
          ) : (
            <Eye size={18} color={Colors.primary.main} />
          )}
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <Screen edges={['left', 'right']}>
      {/* Header */}
      <View style={[styles.header, { paddingTop: insets.top + Spacing.md }]}>
        <TouchableOpacity onPress={navigation.goBack} style={styles.backButton}>
          <ArrowLeft size={24} color={Colors.text.primary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>代币管理</Text>
        <TouchableOpacity
          style={styles.addButton}
          onPress={() => setShowAddForm(!showAddForm)}
        >
          <Plus size={24} color={Colors.primary.main} />
        </TouchableOpacity>
      </View>

      {/* Search Bar */}
      <View style={styles.searchContainer}>
        <Search size={18} color={Colors.text.tertiary} />
        <TextInput
          style={styles.searchInput}
          value={searchQuery}
          onChangeText={setSearchQuery}
          placeholder="搜索代币"
          placeholderTextColor={Colors.text.tertiary}
        />
      </View>

      {/* Add Token Form */}
      {showAddForm && (
        <View style={styles.addForm}>
          <Text style={styles.addFormTitle}>添加自定义代币</Text>
          <TextInput
            style={styles.input}
            value={newTokenAddress}
            onChangeText={setNewTokenAddress}
            placeholder="合约地址 *"
            placeholderTextColor={Colors.text.tertiary}
            autoCapitalize="none"
          />
          <View style={styles.formRow}>
            <TextInput
              style={[styles.input, styles.halfInput]}
              value={newTokenSymbol}
              onChangeText={setNewTokenSymbol}
              placeholder="符号"
              placeholderTextColor={Colors.text.tertiary}
            />
            <TextInput
              style={[styles.input, styles.halfInput]}
              value={newTokenDecimals}
              onChangeText={setNewTokenDecimals}
              placeholder="精度"
              placeholderTextColor={Colors.text.tertiary}
              keyboardType="numeric"
            />
          </View>
          <TextInput
            style={styles.input}
            value={newTokenName}
            onChangeText={setNewTokenName}
            placeholder="名称（可选）"
            placeholderTextColor={Colors.text.tertiary}
          />
          <TouchableOpacity style={styles.addTokenButton} onPress={handleAddToken}>
            <Text style={styles.addTokenButtonText}>添加代币</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Token List */}
      <FlatList
        data={filteredTokens}
        renderItem={renderToken}
        keyExtractor={item => item.id}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>没有找到代币</Text>
          </View>
        }
      />
    </Screen>
  );
}

// ============================================
// Styles
// ============================================
const styles = StyleSheet.create({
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
  },
  addButton: {
    padding: Spacing.xs,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.background.secondary,
    margin: Spacing.lg,
    paddingHorizontal: Spacing.md,
    borderRadius: BorderRadius.md,
  },
  searchInput: {
    flex: 1,
    paddingVertical: Spacing.md,
    marginLeft: Spacing.sm,
    fontSize: 16,
    color: Colors.text.primary,
  },
  addForm: {
    backgroundColor: Colors.background.secondary,
    marginHorizontal: Spacing.lg,
    marginBottom: Spacing.md,
    padding: Spacing.md,
    borderRadius: BorderRadius.md,
  },
  addFormTitle: {
    ...Typography.labelMedium,
    color: Colors.text.primary,
    marginBottom: Spacing.md,
  },
  input: {
    backgroundColor: Colors.background.primary,
    borderRadius: BorderRadius.sm,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    fontSize: 14,
    color: Colors.text.primary,
    marginBottom: Spacing.sm,
    borderWidth: 1,
    borderColor: Colors.border.default,
  },
  formRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  halfInput: {
    flex: 1,
  },
  addTokenButton: {
    backgroundColor: Colors.primary.main,
    borderRadius: BorderRadius.md,
    paddingVertical: Spacing.sm,
    alignItems: 'center',
    marginTop: Spacing.sm,
  },
  addTokenButtonText: {
    ...Typography.labelMedium,
    color: Colors.text.inverse,
  },
  listContent: {
    paddingHorizontal: Spacing.lg,
    paddingBottom: 100,
  },
  tokenItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.background.secondary,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    marginBottom: Spacing.sm,
  },
  tokenIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Colors.background.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: Spacing.md,
  },
  tokenInfo: {
    flex: 1,
  },
  tokenName: {
    ...Typography.body,
    color: Colors.text.primary,
    fontWeight: '600',
  },
  tokenSubtitle: {
    ...Typography.caption,
    color: Colors.text.tertiary,
    marginTop: 2,
  },
  tokenActions: {
    flexDirection: 'row',
    gap: Spacing.xs,
  },
  actionButton: {
    padding: Spacing.sm,
  },
  emptyContainer: {
    paddingVertical: Spacing.xxl,
    alignItems: 'center',
  },
  emptyText: {
    ...Typography.body,
    color: Colors.text.tertiary,
  },
});

export default TokensSettingsScreen;
