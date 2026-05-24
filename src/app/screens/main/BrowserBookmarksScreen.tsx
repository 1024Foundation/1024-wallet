/**
 * Browser Bookmarks Screen
 *
 * 浏览器书签管理页面
 */

import React, { useCallback, useEffect, useState } from 'react';
import {
  View,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Alert,
  Image,
} from 'react-native';
import { Text } from 'react-native-paper';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  ArrowLeft,
  Bookmark,
  Trash2,
  ExternalLink,
  Globe,
} from 'lucide-react-native';

import { Screen } from '@components/common';
import { Colors } from '@theme/colors';
import { BorderRadius, Spacing } from '@theme/spacing';
import { Typography } from '@theme/typography';

import { browserManager, type BookmarkItem } from '../../../core';

// ============================================
// Types
// ============================================
interface BrowserBookmarksScreenProps {
  navigation: {
    goBack: () => void;
    navigate: (screen: string, params?: object) => void;
  };
}

// ============================================
// Component
// ============================================
export function BrowserBookmarksScreen({ navigation }: BrowserBookmarksScreenProps) {
  const insets = useSafeAreaInsets();
  const [bookmarks, setBookmarks] = useState<BookmarkItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Load bookmarks
  useEffect(() => {
    loadBookmarks();
  }, []);

  const loadBookmarks = async () => {
    try {
      const items = browserManager.getBookmarks();
      setBookmarks(items);
    } catch (error) {
      console.error('Failed to load bookmarks:', error);
    } finally {
      setIsLoading(false);
    }
  };

  // Handlers
  const handleOpenBookmark = useCallback((item: BookmarkItem) => {
    navigation.navigate('DappBrowser', { url: item.url });
  }, [navigation]);

  const handleDeleteBookmark = useCallback((item: BookmarkItem) => {
    Alert.alert(
      '删除书签',
      `确定要删除 "${item.title}" 吗？`,
      [
        { text: '取消', style: 'cancel' },
        {
          text: '删除',
          style: 'destructive',
          onPress: () => {
            browserManager.removeBookmark(item.url);
            setBookmarks(prev => prev.filter(b => b.url !== item.url));
          },
        },
      ]
    );
  }, []);

  // Render
  const renderBookmark = ({ item }: { item: BookmarkItem }) => (
    <TouchableOpacity
      style={styles.bookmarkItem}
      onPress={() => handleOpenBookmark(item)}
      onLongPress={() => handleDeleteBookmark(item)}
    >
      <View style={styles.bookmarkIcon}>
        {item.favicon ? (
          <Image source={{ uri: item.favicon }} style={styles.favicon} />
        ) : (
          <Globe size={24} color={Colors.text.tertiary} />
        )}
      </View>
      <View style={styles.bookmarkInfo}>
        <Text style={styles.bookmarkTitle} numberOfLines={1}>
          {item.title}
        </Text>
        <Text style={styles.bookmarkUrl} numberOfLines={1}>
          {item.url}
        </Text>
      </View>
      <TouchableOpacity
        style={styles.deleteButton}
        onPress={() => handleDeleteBookmark(item)}
      >
        <Trash2 size={18} color={Colors.status.error} />
      </TouchableOpacity>
    </TouchableOpacity>
  );

  return (
    <Screen edges={['left', 'right']}>
      {/* Header */}
      <View style={[styles.header, { paddingTop: insets.top + Spacing.md }]}>
        <TouchableOpacity onPress={navigation.goBack} style={styles.backButton}>
          <ArrowLeft size={24} color={Colors.text.primary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>书签</Text>
        <View style={styles.placeholder} />
      </View>

      {/* Content */}
      {bookmarks.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Bookmark size={48} color={Colors.text.tertiary} />
          <Text style={styles.emptyText}>暂无书签</Text>
          <Text style={styles.emptySubtext}>
            在浏览网页时点击书签图标添加
          </Text>
        </View>
      ) : (
        <FlatList
          data={bookmarks}
          renderItem={renderBookmark}
          keyExtractor={item => item.url}
          contentContainerStyle={styles.listContent}
          ItemSeparatorComponent={() => <View style={styles.separator} />}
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
    textAlign: 'center',
  },
  placeholder: {
    width: 24,
    marginLeft: Spacing.md,
  },
  listContent: {
    padding: Spacing.lg,
  },
  bookmarkItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.background.secondary,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
  },
  bookmarkIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Colors.background.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: Spacing.md,
  },
  favicon: {
    width: 24,
    height: 24,
    borderRadius: 4,
  },
  bookmarkInfo: {
    flex: 1,
  },
  bookmarkTitle: {
    ...Typography.body,
    color: Colors.text.primary,
    marginBottom: 2,
  },
  bookmarkUrl: {
    ...Typography.caption,
    color: Colors.text.tertiary,
  },
  deleteButton: {
    padding: Spacing.sm,
  },
  separator: {
    height: Spacing.sm,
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

export default BrowserBookmarksScreen;
