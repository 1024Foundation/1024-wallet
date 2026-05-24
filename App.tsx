/**
 * Wallet1024 - Web3 Wallet for EVM, Solana & 1024Chain
 *
 * @format
 */

// Polyfills 必须最先导入
import './src/polyfills';

import React, { useEffect } from 'react';
import { AppState, StatusBar } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { DappRequestModal } from './src/app/components/dapp';
import { RootNavigator } from './src/app/navigation';
import { useFeatureFlagStore, useNetworkStore } from './src/app/store';
import { ThemeProvider } from './src/app/theme/ThemeProvider';

function App() {
  useEffect(() => {
    // 启动时拉取一次远程开关（不阻塞 UI，UI 先用本地缓存）
    useFeatureFlagStore.getState().initialize();

    // Initialize network store so lastEvm/SvmChainId are read from MMKV
    // before the in-app browser mounts.
    useNetworkStore.getState().initialize();

    // App 从后台回到前台时再刷新一次，让远程切换尽快生效
    const sub = AppState.addEventListener('change', (state) => {
      if (state === 'active') {
        useFeatureFlagStore.getState().refresh();
      }
    });
    return () => sub.remove();
  }, []);

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <ThemeProvider>
          <StatusBar barStyle="light-content" backgroundColor="#111111" />
          <RootNavigator />
          <DappRequestModal />
        </ThemeProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

export default App;
