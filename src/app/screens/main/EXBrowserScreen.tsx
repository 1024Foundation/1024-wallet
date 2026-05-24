/**
 * 1024EX Browser Screen
 *
 * 1024EX 内嵌浏览器：全屏 WebView，默认加载 1024ex.com。
 * 通过 `useDappWebViewBridge` 注入双 Provider (EVM + SVM)。
 */

import React, { useCallback, useRef, useState } from 'react';
import { ActivityIndicator, Alert, Platform, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import WebView from 'react-native-webview';
import type { WebViewNavigation, ShouldStartLoadRequest } from 'react-native-webview';

import { phishingDetector } from '@core/security';
import { Colors } from '@theme/colors';

import { WALLET_UA_SUFFIX } from '../../../assets/wallet1024Logo';
import { useDappWebViewBridge } from '../../hooks/useDappWebViewBridge';

const EX_HOME_URL = 'https://1024ex.com';
const ANDROID_DEFAULT_UA = 'Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.6478.71 Mobile Safari/537.36';

export function EXBrowserScreen() {
  const insets = useSafeAreaInsets();
  const webViewRef = useRef<WebView | null>(null);

  const [currentUrl, setCurrentUrl] = useState(EX_HOME_URL);
  const [title, setTitle] = useState('1024EX');
  const [isLoading, setIsLoading] = useState(true);

  const { injectedScript, handleMessage } = useDappWebViewBridge({
    webViewRef,
    currentUrl,
    title,
  });

  const onShouldStartLoadWithRequest = useCallback((req: ShouldStartLoadRequest): boolean => {
    const check = phishingDetector.check(req.url);
    if (check.isPhishing) {
      Alert.alert('⚠️ 风险站点', `${check.message ?? '此站点可能存在风险'}\n\n${req.url}`, [
        { text: '我知道了', style: 'cancel' },
      ]);
      return false;
    }
    return true;
  }, []);

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <WebView
        ref={webViewRef}
        source={{ uri: EX_HOME_URL }}
        style={styles.webview}
        injectedJavaScriptBeforeContentLoaded={injectedScript}
        onMessage={handleMessage}
        onShouldStartLoadWithRequest={onShouldStartLoadWithRequest}
        applicationNameForUserAgent={Platform.OS === 'ios' ? WALLET_UA_SUFFIX : undefined}
        userAgent={Platform.OS === 'android' ? `${ANDROID_DEFAULT_UA} ${WALLET_UA_SUFFIX}` : undefined}
        onNavigationStateChange={(navState: WebViewNavigation) => {
          setCurrentUrl(navState.url);
          setTitle(navState.title || '1024EX');
        }}
        onLoadStart={() => setIsLoading(true)}
        onLoadEnd={() => setIsLoading(false)}
        javaScriptEnabled
        domStorageEnabled
        allowsBackForwardNavigationGestures
        sharedCookiesEnabled
      />
      {isLoading && (
        <View style={styles.loadingBar} pointerEvents="none">
          <ActivityIndicator size="small" color={Colors.primary.main} />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background.primary,
  },
  webview: {
    flex: 1,
    backgroundColor: Colors.background.primary,
  },
  loadingBar: {
    position: 'absolute',
    top: 0,
    right: 12,
    paddingTop: 4,
  },
});
