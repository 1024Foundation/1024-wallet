/**
 * Root Navigator
 *
 * 根导航器：管理 Splash / Lock / Onboarding / Main 流程
 */

import { NavigationContainer } from '@react-navigation/native';
import React, { useState, useCallback } from 'react';

import { Colors } from '@theme/colors';

import { AppLockScreen } from '../screens/AppLockScreen';
import { SplashScreen } from '../screens/SplashScreen';

import { MainTabNavigator } from './MainTabNavigator';
import { OnboardingNavigator } from './OnboardingNavigator';

type AppState = 'splash' | 'lock' | 'onboarding' | 'main';

const navigationTheme = {
  dark: true,
  colors: {
    primary: Colors.primary.main,
    background: Colors.background.primary,
    card: Colors.background.secondary,
    text: Colors.text.primary,
    border: Colors.border.default,
    notification: Colors.accent.main,
  },
  fonts: {
    regular: { fontFamily: 'System', fontWeight: '400' as const },
    medium: { fontFamily: 'System', fontWeight: '500' as const },
    bold: { fontFamily: 'System', fontWeight: '700' as const },
    heavy: { fontFamily: 'System', fontWeight: '800' as const },
  },
};

export function RootNavigator() {
  const [appState, setAppState] = useState<AppState>('splash');

  const handleSplashReady = useCallback(
    (destination: 'onboarding' | 'lock' | 'main') => {
      setAppState(destination);
    },
    []
  );

  const handleUnlock = useCallback(() => {
    setAppState('main');
  }, []);

  const handleOnboardingComplete = useCallback(() => {
    setAppState('main');
  }, []);

  if (appState === 'splash') {
    return <SplashScreen onReady={handleSplashReady} />;
  }

  if (appState === 'lock') {
    return <AppLockScreen onUnlock={handleUnlock} />;
  }

  if (appState === 'onboarding') {
    return (
      <NavigationContainer theme={navigationTheme}>
        <OnboardingNavigator onComplete={handleOnboardingComplete} />
      </NavigationContainer>
    );
  }

  return (
    <NavigationContainer theme={navigationTheme}>
      <MainTabNavigator />
    </NavigationContainer>
  );
}
