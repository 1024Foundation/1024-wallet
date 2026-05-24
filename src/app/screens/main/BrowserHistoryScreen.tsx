/**
 * Browser History Screen
 *
 * 浏览器历史记录页面
 */

import React, { useCallback, useEffect, useState } from 'react';
import {
  View,
  StyleSheet,
  SectionList,
  TouchableOpacity,
  Alert,
  Image,
} from 'react-native';
import { Text } from 'react-native-paper';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  ArrowLeft,
  Clock,
  Trash2,
  Globe,
} from 'lucide-react-native';

import { Screen } from '@components/common';
import { Colors } from '@theme/colors';
import { BorderRadius, Spacing } from '@theme/spacing';
import { Typography } from '@theme/typography';

import { browserManager, type HistoryItem } from '../../../core';

// ============================================
// Types
// ============================================
interface BrowserHistoryScreenProps {
  navigation: {
    goBack: () => void;
    navigate: (screen: string, params?: object) => void;
  };
}

interface HistorySection {
  title: string;
  data: HistoryItem[];
}

// ============================================
// Component
// ============================================
export function BrowserHistoryScreen({ navigation }: BrowserHistoryScreenProps) {
  const insets = useSafeAreaInsets();
  const [sections, setSections] = useState<HistorySection[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Load history
  useEffect(() => {
    loadHistory();
  }, []);

  const loadHistory = async () => {
    try {
      const items = browserManager.getHistory();
      const grouped = groupHistoryByDate(items);
      setSections(grouped);
    } catch (error) {
      console.error('Failed to load history:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const groupHistoryByDate = (items: HistoryItem[]): HistorySection[] => {
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
    const yesterday = today - 24 * 60 * 60 * 1000;
    const weekAgo = today - 7 * 24 * 60 * 60 * 1000;

    const groups: { [key: string]: HistoryItem[] } = {
      '今天': [],
      '昨天': [],
      '本周': [],
      '更早': [],
    };

    items.forEach(item => {
      if (item.visitedAt >= today) {
        groups['今天'].push(item);
      } else if (item.visitedAt >= yesterday) {
        groups['昨天'].push(item);
      } else if (item.visitedAt >= weekAgo) {
        groups['本周'].push(item);
      } else {
        groups['更早'].push(item);
      }
    });

    return Object.entries(groups)
      .filter(([_, items]) => items.length > 0)
      .map(([title, data]) => ({ title, data }));
  };

  // Handlers
  const handleOpenHistory = useCallback((item: HistoryItem) => {
    navigation.navigate('DappBrowser', { url: item.url });
  }, [navigation]);

  const handleDeleteHistory = useCallback((item: HistoryItem) => {
    browserManager.removeHistoryItem(item.url);
    loadHistory();
  }, []);

  const handleClearAll = useCallback(() => {
    Alert.alert(
      '清除历史记录',
      '确定要清除所有浏览历史吗？此操作不可撤销。',
      [
        { text: '取消', style: 'cancel' },
        {
          text: '清除',
          style: 'destructive',
          onPress: () => {
            browserManager.clearHistory();
            setSections([]);
          },
        },
      ]
    );
  }, []);

  const formatTime = (timestamp: number): string => {
    return new Date(timestamp).toLocaleTimeString('zh-CN', {
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  // Render
  const renderHistoryItem = ({ item }: { item: HistoryItem }) => (
    <TouchableOpacity
      style={styles.historyItem}
      onPress={() => handleOpenHistory(item)}
    >
      <View style={styles.historyIcon}>
        {item.favicon ? (
          <Image source={{ uri: item.favicon }} style={styles.favicon} />
        ) : (
          <Globe size={20} color={Colors.text.tertiary} />
        )}
      </View>
      <View style={styles.historyInfo}>
        <Text style={styles.historyTitle} numberOfLines={1}>
          {item.title}
        </Text>
        <Text style={styles.historyUrl} numberOfLines={1}>
          {item.url}
        </Text>
      </View>
      <Text style={styles.historyTime}>{formatTime(item.visitedAt)}</Text>
    </TouchableOpacity>
  );

  const renderSectionHeader = ({ section }: { section: HistorySection }) => (
    <View style={styles.sectionHeader}>
      <Text style={styles.sectionTitle}>{section.title}</Text>
    </View>
  );

  return (
    <Screen edges={['left', 'right']}>
      {/* Header */}
      <View style={[styles.header, { paddingTop: insets.top + Spacing.md }]}>
        <TouchableOpacity onPress={navigation.goBack} style={styles.backButton}>
          <ArrowLeft size={24} color={Colors.text.primary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>历史记录</Text>
        {sections.length > 0 && (
          <TouchableOpacity onPress={handleClearAll} style={styles.clearButton}>
            <Trash2 size={20} color={Colors.status.error} />
          </TouchableOpacity>
        )}
      </View>

      {/* Content */}
      {sections.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Clock size={48} color={Colors.text.tertiary} />
          <Text style={styles.emptyText}>暂无历史记录</Text>
          <Text style={styles.emptySubtext}>
            您访问的网页将显示在这里
          </Text>
        </View>
      ) : (
        <SectionList
          sections={sections}
          renderItem={renderHistoryItem}
          renderSectionHeader={renderSectionHeader}
          keyExtractor={(item, index) => `${item.url}-${index}`}
          contentContainerStyle={styles.listContent}
          stickySectionHeadersEnabled
        />
      )}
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
  clearButton: {
    padding: Spacing.xs,
  },
  listContent: {
    paddingBottom: 100,
  },
  sectionHeader: {
    backgroundColor: Colors.background.primary,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border.default,
  },
  sectionTitle: {
    ...Typography.labelSmall,
    color: Colors.text.tertiary,
    textTransform: 'uppercase',
  },
  historyItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    backgroundColor: Colors.background.primary,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border.default,
  },
  historyIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: Colors.background.secondary,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: Spacing.md,
  },
  favicon: {
    width: 20,
    height: 20,
    borderRadius: 4,
  },
  historyInfo: {
    flex: 1,
  },
  historyTitle: {
    ...Typography.body,
    color: Colors.text.primary,
    marginBottom: 2,
  },
  historyUrl: {
    ...Typography.caption,
    color: Colors.text.tertiary,
  },
  historyTime: {
    ...Typography.caption,
    color: Colors.text.tertiary,
    marginLeft: Spacing.sm,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: Spacing.xxl,
  },
  emptyText: {
    ...Typography.body,
    color: Colors.text.secondary,
    marginTop: Spacing.md,
  },
  emptySubtext: {
    ...Typography.caption,
    color: Colors.text.tertiary,
    textAlign: 'center',
    marginTop: Spacing.xs,
  },
});

export default BrowserHistoryScreen;
