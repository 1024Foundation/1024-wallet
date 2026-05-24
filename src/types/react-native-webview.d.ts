declare module 'react-native-webview' {
  import { Component } from 'react';
  import { ViewStyle } from 'react-native';

  export interface WebViewMessageEvent {
    nativeEvent: {
      data: string;
    };
  }

  export interface WebViewNavigation {
    url: string;
    title: string;
    canGoBack: boolean;
    canGoForward: boolean;
    loading: boolean;
  }

  export interface ShouldStartLoadRequest {
    url: string;
    title?: string;
    loading?: boolean;
    navigationType?: string;
    mainDocumentURL?: string;
  }

  export interface WebViewProps {
    source: { uri: string } | { html: string };
    style?: ViewStyle;
    injectedJavaScriptBeforeContentLoaded?: string;
    injectedJavaScript?: string;
    onMessage?: (event: WebViewMessageEvent) => void;
    onNavigationStateChange?: (navState: WebViewNavigation) => void;
    onShouldStartLoadWithRequest?: (request: ShouldStartLoadRequest) => boolean;
    onLoadStart?: () => void;
    onLoadEnd?: () => void;
    javaScriptEnabled?: boolean;
    domStorageEnabled?: boolean;
    allowsBackForwardNavigationGestures?: boolean;
    sharedCookiesEnabled?: boolean;
    originWhitelist?: string[];
    userAgent?: string;
    applicationNameForUserAgent?: string;
    ref?: React.LegacyRef<WebView>;
  }

  export default class WebView extends Component<WebViewProps> {
    goBack(): void;
    goForward(): void;
    reload(): void;
    injectJavaScript(script: string): void;
  }
}

