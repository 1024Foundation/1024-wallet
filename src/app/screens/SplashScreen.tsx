/**
 * Splash Screen
 *
 * 启动页：初始化 App、检测钱包状态、决定路由
 */

import { Wallet } from 'lucide-react-native';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';

import { useWalletStore } from '@app/store';
import { Screen } from '@components/common';
import { Colors } from '@theme/colors';
import { Typography } from '@theme/typography';

interface SplashScreenProps {
  onReady: (destination: 'onboarding' | 'lock' | 'main') => void;
}

export function SplashScreen({ onReady }: SplashScreenProps) {
  const { initialize: initWallet, status: walletStatus } = useWalletStore();
  const [isInitialized, setIsInitialized] = useState(false);

  useEffect(() => {
    const init = async () => {
      try {
        await initWallet();
      } catch (err) {
        console.error('Failed to initialize:', err);
      } finally {
        setIsInitialized(true);
      }
    };

    init();
  }, [initWallet]);

  useEffect(() => {
    if (!isInitialized) return;

    const timer = setTimeout(() => {
      if (walletStatus === 'none') {
        onReady('onboarding');
      } else if (walletStatus === 'locked') {
        onReady('lock');
      } else if (walletStatus === 'unlocked') {
        onReady('main');
      } else {
        onReady('main');
      }
    }, 1000);

    return () => clearTimeout(timer);
  }, [isInitialized, walletStatus, onReady]);

  return (
    <Screen edges={[]} style={styles.container}>
      <View style={styles.content}>
        <View style={styles.logoContainer}>
          <Wallet size={48} color="#FFFFFF" />
        </View>

        <Text style={styles.appName}>1024 Wallet</Text>
        <Text style={styles.tagline}>多链 Web3 钱包</Text>

        <ActivityIndicator
          size="small"
          color={Colors.primary.main}
          style={styles.loader}
        />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  container: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    alignItems: 'center',
  },
  logoContainer: {
    width: 120,
    height: 120,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
    backgroundColor: '#4CF8F0',
  },
  appName: {
    ...Typography.displayLarge,
    color: Colors.text.primary,
    marginBottom: 8,
  },
  tagline: {
    ...Typography.body,
    color: Colors.text.secondary,
    marginBottom: 48,
  },
  loader: {
    marginTop: 24,
  },
});
