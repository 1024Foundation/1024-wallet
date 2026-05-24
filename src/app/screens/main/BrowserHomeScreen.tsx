/**
 * Browser Home Screen
 *
 * dApp 浏览器首页：搜索、热门 dApps、书签、历史
 */

import { useNavigation, useFocusEffect } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Search, Bookmark, Clock, Star, Trash2, Globe } from 'lucide-react-native';
import React, { useState, useCallback } from 'react';
import {
  Alert,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Screen } from '@components/common';
import { browserManager, type Bookmark as BookmarkType, type BrowserHistoryItem } from '@core/browser';
import type { BrowserStackParamList } from '@navigation/types';
import { Colors } from '@theme/colors';
import { BorderRadius, Spacing } from '@theme/spacing';
import { Typography } from '@theme/typography';

type NavigationProp = NativeStackNavigationProp<BrowserStackParamList, 'BrowserHome'>;

// dApp 图标资源
const DappIcons = {
  '1024ex': require('@assets/dapps/1024ex.png'),
  '1024predict': require('@assets/dapps/1024predict.png'),
};

// 热门 dApps
type DappItem = {
  name: string;
  url: string;
  icon?: string;
  image?: keyof typeof DappIcons;
};

const FEATURED_DAPPS: DappItem[] = [
  { name: '1024EX', url: 'https://1024ex.com', image: '1024ex' },
  { name: '1024Predict', url: 'https://1024predict.com', image: '1024predict' },
  { name: 'Uniswap', url: 'https://app.uniswap.org', icon: '🦄' },
  { name: 'OpenSea', url: 'https://opensea.io', icon: '🌊' },
  { name: 'Aave', url: 'https://app.aave.com', icon: '👻' },
  { name: 'Jupiter', url: 'https://jup.ag', icon: '🪐' },
  { name: 'Raydium', url: 'https://raydium.io', icon: '💧' },
  { name: 'Lido', url: 'https://stake.lido.fi', icon: '🔥' },
];

export function BrowserHomeScreen() {
  const navigation = useNavigation<NavigationProp>();
  const insets = useSafeAreaInsets();

  const [searchQuery, setSearchQuery] = useState('');
  const [bookmarks, setBookmarks] = useState<BookmarkType[]>([]);
  const [history, setHistory] = useState<BrowserHistoryItem[]>([]);

  // 加载书签和历史
  useFocusEffect(
    useCallback(() => {
      setBookmarks(browserManager.getBookmarks());
      setHistory(browserManager.getHistory().slice(0, 5)); // 只显示最近 5 条
    }, [])
  );

  // 导航到 dApp
  const navigateToDapp = (url: string) => {
    navigation.navigate('DappBrowser', { url });
  };

  // 处理搜索/URL 输入
  const handleSearch = () => {
    let url = searchQuery.trim();
    if (!url) return;

    // 检查是否是 URL
    if (url.includes('.') && !url.includes(' ')) {
      if (!url.startsWith('http://') && !url.startsWith('https://')) {
        url = 'https://' + url;
      }
      navigateToDapp(url);
    } else {
      // 搜索
      navigateToDapp(`https://www.google.com/search?q=${encodeURIComponent(url)}`);
    }

    setSearchQuery('');
  };

  // 删除书签
  const handleDeleteBookmark = (id: string) => {
    Alert.alert('删除书签', '确定要删除这个书签吗？', [
      { text: '取消', style: 'cancel' },
      {
        text: '删除',
        style: 'destructive',
        onPress: () => {
          browserManager.removeBookmark(id);
          setBookmarks(browserManager.getBookmarks());
        },
      },
    ]);
  };

  // 清除历史
  const handleClearHistory = () => {
    Alert.alert('清除历史', '确定要清除所有浏览历史吗？', [
      { text: '取消', style: 'cancel' },
      {
        text: '清除',
        style: 'destructive',
        onPress: () => {
          browserManager.clearHistory();
          setHistory([]);
        },
      },
    ]);
  };

  // 格式化时间
  const formatTime = (timestamp: number): string => {
    const now = Date.now();
    const diff = now - timestamp;

    if (diff < 60000) return '刚刚';
    if (diff < 3600000) return `${Math.floor(diff / 60000)} 分钟前`;
    if (diff < 86400000) return `${Math.floor(diff / 3600000)} 小时前`;
    return new Date(timestamp).toLocaleDateString('zh-CN');
  };

  return (
    <Screen edges={['left', 'right']}>
      <View style={[styles.header, { paddingTop: insets.top + Spacing.md }]}>
        <Text style={styles.title}>浏览器</Text>
      </View>

      {/* Search Bar */}
      <View style={styles.searchContainer}>
        <Search size={20} color={Colors.text.tertiary} />
        <TextInput
          style={styles.searchInput}
          placeholder="搜索或输入 URL"
          placeholderTextColor={Colors.text.tertiary}
          value={searchQuery}
          onChangeText={setSearchQuery}
          onSubmitEditing={handleSearch}
          autoCapitalize="none"
          autoCorrect={false}
          keyboardType="url"
          returnKeyType="go"
        />
      </View>

      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
        {/* Featured dApps */}
        <Text style={styles.sectionTitle}>热门 dApps</Text>
        <View style={styles.dappsGrid}>
          {FEATURED_DAPPS.map((dapp, index) => (
            <Pressable
              key={index}
              style={({ pressed }) => [styles.dappCard, pressed && styles.pressed]}
              onPress={() => navigateToDapp(dapp.url)}>
              <View style={styles.dappIcon}>
                {dapp.image ? (
                  <Image source={DappIcons[dapp.image]} style={styles.dappImage} />
                ) : (
                  <Text style={styles.dappEmoji}>{dapp.icon}</Text>
                )}
              </View>
              <Text style={styles.dappName}>{dapp.name}</Text>
            </Pressable>
          ))}
        </View>

        {/* Bookmarks */}
        <View style={styles.sectionHeader}>
          <Bookmark size={18} color={Colors.text.secondary} />
          <Text style={styles.sectionTitleInline}>书签</Text>
        </View>
        {bookmarks.length === 0 ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyText}>暂无书签</Text>
            <Text style={styles.emptySubtext}>访问网站时点击星标添加书签</Text>
          </View>
        ) : (
          <View style={styles.listContainer}>
            {bookmarks.map(bookmark => (
              <Pressable
                key={bookmark.id}
                style={({ pressed }) => [styles.listRow, pressed && styles.pressed]}
                onPress={() => navigateToDapp(bookmark.url)}
                onLongPress={() => handleDeleteBookmark(bookmark.id)}>
                <Star size={16} color={Colors.accent.main} fill={Colors.accent.main} />
                <View style={styles.listInfo}>
                  <Text style={styles.listTitle} numberOfLines={1}>
                    {bookmark.title}
                  </Text>
                  <Text style={styles.listSubtitle} numberOfLines={1}>
                    {new URL(bookmark.url).hostname}
                  </Text>
                </View>
              </Pressable>
            ))}
          </View>
        )}

        {/* History */}
        <View style={styles.sectionHeader}>
          <Clock size={18} color={Colors.text.secondary} />
          <Text style={styles.sectionTitleInline}>最近访问</Text>
          {history.length > 0 && (
            <Pressable style={styles.clearButton} onPress={handleClearHistory}>
              <Trash2 size={16} color={Colors.text.tertiary} />
            </Pressable>
          )}
        </View>
        {history.length === 0 ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyText}>暂无浏览记录</Text>
          </View>
        ) : (
          <View style={styles.listContainer}>
            {history.map(item => (
              <Pressable
                key={item.id}
                style={({ pressed }) => [styles.listRow, pressed && styles.pressed]}
                onPress={() => navigateToDapp(item.url)}>
                <Globe size={16} color={Colors.text.tertiary} />
                <View style={styles.listInfo}>
                  <Text style={styles.listTitle} numberOfLines={1}>
                    {item.title}
                  </Text>
                  <Text style={styles.listSubtitle} numberOfLines={1}>
                    {new URL(item.url).hostname} · {formatTime(item.visitedAt)}
                  </Text>
                </View>
              </Pressable>
            ))}
          </View>
        )}
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: {
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing.md,
  },
  title: {
    ...Typography.titleLarge,
    color: Colors.text.primary,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.background.secondary,
    borderRadius: BorderRadius.md,
    marginHorizontal: Spacing.lg,
    marginBottom: Spacing.lg,
    paddingHorizontal: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.border.default,
  },
  searchInput: {
    flex: 1,
    height: 48,
    marginLeft: Spacing.sm,
    color: Colors.text.primary,
    fontSize: 16,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: Spacing.lg,
    paddingBottom: 100,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: Spacing.xl,
    marginBottom: Spacing.md,
  },
  sectionTitle: {
    ...Typography.subtitle,
    color: Colors.text.primary,
    marginBottom: Spacing.md,
  },
  sectionTitleInline: {
    ...Typography.subtitle,
    color: Colors.text.primary,
    marginLeft: Spacing.sm,
    flex: 1,
  },
  clearButton: {
    padding: Spacing.xs,
  },
  dappsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginHorizontal: -Spacing.xs,
  },
  dappCard: {
    width: '25%',
    alignItems: 'center',
    padding: Spacing.sm,
  },
  dappIcon: {
    width: 56,
    height: 56,
    borderRadius: 16,
    backgroundColor: Colors.background.secondary,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: Spacing.xs,
    borderWidth: 1,
    borderColor: Colors.border.default,
  },
  dappEmoji: {
    fontSize: 28,
  },
  dappImage: {
    width: 40,
    height: 40,
    borderRadius: 8,
  },
  dappName: {
    ...Typography.caption,
    color: Colors.text.secondary,
    textAlign: 'center',
  },
  listContainer: {
    backgroundColor: Colors.background.secondary,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    borderColor: Colors.border.default,
    overflow: 'hidden',
  },
  listRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border.default,
  },
  listInfo: {
    flex: 1,
    marginLeft: Spacing.md,
  },
  listTitle: {
    ...Typography.body,
    color: Colors.text.primary,
  },
  listSubtitle: {
    ...Typography.caption,
    color: Colors.text.tertiary,
    marginTop: 2,
  },
  emptyState: {
    backgroundColor: Colors.background.secondary,
    borderRadius: BorderRadius.md,
    padding: Spacing.xl,
    alignItems: 'center',
  },
  emptyText: {
    ...Typography.body,
    color: Colors.text.secondary,
  },
  emptySubtext: {
    ...Typography.caption,
    color: Colors.text.tertiary,
    marginTop: Spacing.xs,
  },
  pressed: {
    opacity: 0.9,
  },
});
