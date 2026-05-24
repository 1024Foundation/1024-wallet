/**
 * Theme Provider
 *
 * 提供主题上下文，支持深色/浅色模式切换
 */

import React, { createContext, useContext, useMemo } from 'react';
import { MD3DarkTheme, PaperProvider } from 'react-native-paper';

import { Colors } from './colors';

import { darkTheme, Theme } from './index';

// ============================================
// Theme Context
// ============================================
interface ThemeContextValue {
  theme: Theme;
  isDark: boolean;
}

const ThemeContext = createContext<ThemeContextValue>({
  theme: darkTheme,
  isDark: true,
});

export const useTheme = () => useContext(ThemeContext);

// ============================================
// Paper Theme (for react-native-paper)
// ============================================
const paperDarkTheme = {
  ...MD3DarkTheme,
  colors: {
    ...MD3DarkTheme.colors,
    primary: Colors.primary.main,
    onPrimary: Colors.primary.contrast,
    primaryContainer: Colors.primary.dark,
    secondary: Colors.accent.main,
    onSecondary: Colors.accent.contrast,
    background: Colors.background.primary,
    surface: Colors.background.secondary,
    surfaceVariant: Colors.background.tertiary,
    onSurface: Colors.text.primary,
    onSurfaceVariant: Colors.text.secondary,
    outline: Colors.border.default,
    error: Colors.status.error,
  },
};

// ============================================
// Theme Provider Component
// ============================================
interface ThemeProviderProps {
  children: React.ReactNode;
}

export function ThemeProvider({ children }: ThemeProviderProps) {
  // TODO: 实现浅色模式时使用 useColorScheme()
  const isDark = true;

  const value = useMemo(
    () => ({
      theme: darkTheme,
      isDark,
    }),
    [isDark],
  );

  return (
    <ThemeContext.Provider value={value}>
      <PaperProvider theme={paperDarkTheme}>{children}</PaperProvider>
    </ThemeContext.Provider>
  );
}

