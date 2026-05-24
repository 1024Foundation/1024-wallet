/**
 * Network Selector Screen
 */

import { useNavigation } from '@react-navigation/native';
import { Check, Plus } from 'lucide-react-native';
import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { useNetworkStore, useAccountStore } from '@app/store';
import { Header, Screen } from '@components/common';
import type { ChainConfig } from '@core/chains';
import { Colors } from '@theme/colors';
import { BorderRadius, Spacing } from '@theme/spacing';
import { Typography } from '@theme/typography';

export function NetworkSelectorScreen() {
  const navigation = useNavigation();
  const [selectedTab, setSelectedTab] = useState<'EVM' | 'SVM'>('EVM');

  const { evmChains, svmChains, activeChainId, setActiveChain } = useNetworkStore();
  const { fetchAllBalances } = useAccountStore();

  const chains = selectedTab === 'EVM' ? evmChains : svmChains;

  const handleSelectChain = async (chain: ChainConfig) => {
    setActiveChain(chain.id);
    await fetchAllBalances();
    navigation.goBack();
  };

  return (
    <Screen>
      <Header
        title="选择网络"
        rightElement={
          <Pressable style={styles.addButton}>
            <Plus size={24} color={Colors.primary.main} />
          </Pressable>
        }
      />

      {/* Tabs */}
      <View style={styles.tabs}>
        {(['EVM', 'SVM'] as const).map(tab => (
          <Pressable
            key={tab}
            style={[styles.tab, selectedTab === tab && styles.activeTab]}
            onPress={() => setSelectedTab(tab)}>
            <Text style={[styles.tabText, selectedTab === tab && styles.activeTabText]}>
              {tab}
            </Text>
          </Pressable>
        ))}
      </View>

      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
        {chains.map(chain => (
          <Pressable
            key={chain.id}
            style={({ pressed }) => [
              styles.chainRow,
              activeChainId === chain.id && styles.selectedChain,
              pressed && styles.pressed,
            ]}
            onPress={() => handleSelectChain(chain)}>
            <View
              style={[
                styles.chainIcon,
                { backgroundColor: chain.color + '20' },
              ]}>
              <Text style={[styles.chainIconText, { color: chain.color }]}>
                {chain.shortName[0]}
              </Text>
            </View>
            <View style={styles.chainInfo}>
              <Text style={styles.chainName}>{chain.name}</Text>
              <Text style={styles.chainSymbol}>
                {chain.nativeCurrency.symbol}
              </Text>
            </View>
            {activeChainId === chain.id && (
              <Check size={20} color={Colors.primary.main} />
            )}
            {chain.testnet && (
              <View style={styles.testnetBadge}>
                <Text style={styles.testnetText}>测试网</Text>
              </View>
            )}
          </Pressable>
        ))}
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  addButton: {
    padding: Spacing.xs,
  },
  tabs: {
    flexDirection: 'row',
    marginHorizontal: Spacing.lg,
    marginBottom: Spacing.md,
    backgroundColor: Colors.background.secondary,
    borderRadius: BorderRadius.md,
    padding: 4,
  },
  tab: {
    flex: 1,
    paddingVertical: Spacing.sm,
    alignItems: 'center',
    borderRadius: BorderRadius.sm,
  },
  activeTab: {
    backgroundColor: Colors.background.tertiary,
  },
  tabText: {
    ...Typography.label,
    color: Colors.text.tertiary,
  },
  activeTabText: {
    color: Colors.text.primary,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: Spacing.lg,
  },
  chainRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.background.secondary,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    marginBottom: Spacing.sm,
    borderWidth: 1,
    borderColor: Colors.border.default,
  },
  selectedChain: {
    borderColor: Colors.primary.main,
  },
  chainIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: Spacing.md,
  },
  chainIconText: {
    ...Typography.subtitle,
  },
  chainInfo: {
    flex: 1,
  },
  chainName: {
    ...Typography.body,
    color: Colors.text.primary,
    marginBottom: 2,
  },
  chainSymbol: {
    ...Typography.caption,
    color: Colors.text.tertiary,
  },
  testnetBadge: {
    backgroundColor: Colors.status.warning + '30',
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: BorderRadius.xs,
    marginLeft: Spacing.sm,
  },
  testnetText: {
    ...Typography.caption,
    color: Colors.status.warning,
  },
  pressed: {
    opacity: 0.9,
  },
});
