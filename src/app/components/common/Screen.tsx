/**
 * Screen Component
 *
 * 基础屏幕容器，提供统一的深色背景和安全区域
 */

import React from 'react';
import { StyleSheet, View, ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Colors } from '@theme/colors';

interface ScreenProps {
  children: React.ReactNode;
  style?: ViewStyle;
  edges?: ('top' | 'bottom' | 'left' | 'right')[];
  withBackground?: boolean;
}

export function Screen({
  children,
  style,
  edges = ['top', 'bottom'],
  withBackground = true,
}: ScreenProps) {
  const insets = useSafeAreaInsets();

  const paddingStyle: ViewStyle = {
    paddingTop: edges.includes('top') ? insets.top : 0,
    paddingBottom: edges.includes('bottom') ? insets.bottom : 0,
    paddingLeft: edges.includes('left') ? insets.left : 0,
    paddingRight: edges.includes('right') ? insets.right : 0,
  };

  return (
    <View style={[styles.container, withBackground && styles.background, paddingStyle, style]}>
      {/* 左上角青色光效 */}
      {withBackground && <View style={styles.glowTopLeft} />}
      {/* 右下角橙色光效 */}
      {withBackground && <View style={styles.glowBottomRight} />}
      {/* 内容 */}
      <View style={styles.content}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  background: {
    backgroundColor: Colors.background.primary,
  },
  content: {
    flex: 1,
    zIndex: 10,
  },
  glowTopLeft: {
    position: 'absolute',
    top: -200,
    left: -200,
    width: 500,
    height: 500,
    borderRadius: 250,
    backgroundColor: 'rgba(41, 122, 119, 0.15)',
    opacity: 0.8,
  },
  glowBottomRight: {
    position: 'absolute',
    bottom: -200,
    right: -200,
    width: 500,
    height: 500,
    borderRadius: 250,
    backgroundColor: 'rgba(255, 129, 39, 0.1)',
    opacity: 0.8,
  },
});

