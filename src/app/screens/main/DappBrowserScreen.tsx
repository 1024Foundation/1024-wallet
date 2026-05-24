/**
 * DApp Browser Screen
 *
 * 内置 dApp 浏览器。WebView 注入双 Provider (EVM + SVM)，
 * 由 `useDappWebViewBridge` 统一处理消息路由。
 */

import { useNavigation, useRoute } from '@react-navigation/native';
import type { RouteProp } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import {
  ArrowLeft,
  ArrowRight,
  Lock,
  MoreVertical,
  RefreshCw,
  Share2,
  Star,
  X,
} from 'lucide-react-native';
import React, { useCallback, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import WebView from 'react-native-webview';
import type { WebViewNavigation, ShouldStartLoadRequest } from 'react-native-webview';

import { Screen } from '@components/common';
import { browserManager } from '@core/browser';
import type { BrowserStackParamList } from '@navigation/types';
import { phishingDetector } from '@core/security';
import { Colors } from '@theme/colors';
import { BorderRadius, Spacing } from '@theme/spacing';
import { Typography } from '@theme/typography';

import { useDappWebViewBridge } from '../../hooks/useDappWebViewBridge';
import { WALLET_UA_SUFFIX } from '../../../assets/wallet1024Logo';

type NavigationProp = NativeStackNavigationProp<BrowserStackParamList, 'DappBrowser'>;
type BrowserRouteProp = RouteProp<BrowserStackParamList, 'DappBrowser'>;

// Android WebView default UA template — we append the wallet suffix.
const ANDROID_DEFAULT_UA = 'Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.6478.71 Mobile Safari/537.36';

// ============================================
// Main Component
// ============================================
export function DappBrowserScreen() {
  const navigation = useNavigation<NavigationProp>();
  const route = useRoute<BrowserRouteProp>();
  const insets = useSafeAreaInsets();
  const webViewRef = useRef<WebView | null>(null);

  // State
  const [currentUrl, setCurrentUrl] = useState(route.params?.url || 'https://app.uniswap.org');
  const [inputUrl, setInputUrl] = useState(route.params?.url || 'https://app.uniswap.org');
  const [title, setTitle] = useState('');
  const [canGoBack, setCanGoBack] = useState(false);
  const [canGoForward, setCanGoForward] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isSecure, setIsSecure] = useState(false);
  const [isEditing, setIsEditing] = useState(false);

  // Bridge — injectedScript + handleMessage + outbound pushes
  const { injectedScript, handleMessage } = useDappWebViewBridge({
    webViewRef,
    currentUrl,
    title,
  });

  // Pre-navigation phishing check
  const onShouldStartLoadWithRequest = useCallback((req: ShouldStartLoadRequest): boolean => {
    const check = phishingDetector.check(req.url);
    if (check.isPhishing) {
      Alert.alert(
        '⚠️ 风险站点',
        `${check.message ?? '此站点可能存在风险'}\n\n${req.url}`,
        [{ text: '我知道了', style: 'cancel' }]
      );
      return false;
    }
    return true;
  }, []);

  // ============================================
  // Navigation Handlers
  // ============================================

  const handleGoBack = () => {
    if (canGoBack) {
      webViewRef.current?.goBack();
    }
  };

  const handleGoForward = () => {
    if (canGoForward) {
      webViewRef.current?.goForward();
    }
  };

  const handleReload = () => {
    webViewRef.current?.reload();
  };

  const handleGoHome = () => {
    navigation.goBack();
  };

  const handleUrlSubmit = () => {
    let url = inputUrl.trim();
    if (!url.startsWith('http://') && !url.startsWith('https://')) {
      url = 'https://' + url;
    }
    setCurrentUrl(url);
    setIsEditing(false);
  };

  const handleToggleBookmark = () => {
    if (browserManager.isBookmarked(currentUrl)) {
      const bookmark = browserManager.getBookmarkByUrl(currentUrl);
      if (bookmark) {
        browserManager.removeBookmark(bookmark.id);
      }
    } else {
      browserManager.addBookmark(currentUrl, title);
    }
  };

  // ============================================
  // Render
  // ============================================

  const isBookmarked = browserManager.isBookmarked(currentUrl);

  return (
    <Screen edges={['left', 'right']}>
      <View style={[styles.container, { paddingTop: insets.top }]}>
        {/* URL Bar */}
        <View style={styles.urlBar}>
          <Pressable style={styles.navButton} onPress={handleGoHome}>
            <X size={20} color={Colors.text.secondary} />
          </Pressable>

          <View style={styles.urlInputContainer}>
            {isSecure && <Lock size={14} color={Colors.status.success} />}
            {isEditing ? (
              <TextInput
                style={styles.urlInput}
                value={inputUrl}
                onChangeText={setInputUrl}
                onSubmitEditing={handleUrlSubmit}
                onBlur={() => setIsEditing(false)}
                autoFocus
                autoCapitalize="none"
                autoCorrect={false}
                keyboardType="url"
                returnKeyType="go"
                selectTextOnFocus
              />
            ) : (
              <Pressable
                style={styles.urlDisplay}
                onPress={() => {
                  setInputUrl(currentUrl);
                  setIsEditing(true);
                }}>
                <Text style={styles.urlText} numberOfLines={1}>
                  {safeHostname(currentUrl)}
                </Text>
              </Pressable>
            )}
            {isLoading && <ActivityIndicator size="small" color={Colors.primary.main} />}
          </View>

          <Pressable style={styles.navButton} onPress={handleReload}>
            <RefreshCw size={18} color={Colors.text.secondary} />
          </Pressable>
        </View>

        {/* WebView */}
        <WebView
          ref={webViewRef}
          source={{ uri: currentUrl }}
          style={styles.webview}
          injectedJavaScriptBeforeContentLoaded={injectedScript}
          onMessage={handleMessage}
          onShouldStartLoadWithRequest={onShouldStartLoadWithRequest}
          // iOS appends to the WKWebView user-agent; Android needs full UA.
          applicationNameForUserAgent={Platform.OS === 'ios' ? WALLET_UA_SUFFIX : undefined}
          userAgent={Platform.OS === 'android' ? `${ANDROID_DEFAULT_UA} ${WALLET_UA_SUFFIX}` : undefined}
          onNavigationStateChange={(navState: WebViewNavigation) => {
            setCanGoBack(navState.canGoBack);
            setCanGoForward(navState.canGoForward);
            setCurrentUrl(navState.url);
            setTitle(navState.title || '');
            setIsSecure(navState.url.startsWith('https://'));
            if (navState.url && navState.title) {
              browserManager.addHistory(navState.url, navState.title);
            }
          }}
          onLoadStart={() => setIsLoading(true)}
          onLoadEnd={() => setIsLoading(false)}
          javaScriptEnabled
          domStorageEnabled
          allowsBackForwardNavigationGestures
          sharedCookiesEnabled
        />

        {/* Bottom Navigation */}
        <View style={[styles.bottomBar, { paddingBottom: insets.bottom || Spacing.sm }]}>
          <Pressable
            style={[styles.bottomButton, !canGoBack && styles.disabledButton]}
            onPress={handleGoBack}
            disabled={!canGoBack}>
            <ArrowLeft size={22} color={canGoBack ? Colors.text.primary : Colors.text.disabled} />
          </Pressable>

          <Pressable
            style={[styles.bottomButton, !canGoForward && styles.disabledButton]}
            onPress={handleGoForward}
            disabled={!canGoForward}>
            <ArrowRight size={22} color={canGoForward ? Colors.text.primary : Colors.text.disabled} />
          </Pressable>

          <Pressable style={styles.bottomButton} onPress={handleToggleBookmark}>
            <Star
              size={22}
              color={isBookmarked ? Colors.accent.main : Colors.text.primary}
              fill={isBookmarked ? Colors.accent.main : 'transparent'}
            />
          </Pressable>

          <Pressable style={styles.bottomButton}>
            <Share2 size={22} color={Colors.text.primary} />
          </Pressable>

          <Pressable style={styles.bottomButton}>
            <MoreVertical size={22} color={Colors.text.primary} />
          </Pressable>
        </View>
      </View>
    </Screen>
  );
}

function safeHostname(url: string): string {
  try {
    return new URL(url).hostname;
  } catch {
    return url;
  }
}

// ============================================
// Styles
// ============================================
const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  urlBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.sm,
    backgroundColor: Colors.background.primary,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border.default,
  },
  navButton: {
    padding: Spacing.sm,
  },
  urlInputContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.background.secondary,
    borderRadius: BorderRadius.md,
    paddingHorizontal: Spacing.md,
    height: 40,
    marginHorizontal: Spacing.sm,
    gap: Spacing.xs,
  },
  urlInput: {
    flex: 1,
    ...Typography.body,
    color: Colors.text.primary,
  },
  urlDisplay: {
    flex: 1,
  },
  urlText: {
    ...Typography.body,
    color: Colors.text.primary,
  },
  webview: {
    flex: 1,
  },
  bottomBar: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    backgroundColor: Colors.background.primary,
    borderTopWidth: 1,
    borderTopColor: Colors.border.default,
    paddingTop: Spacing.sm,
  },
  bottomButton: {
    padding: Spacing.md,
  },
  disabledButton: {
    opacity: 0.5,
  },
});
