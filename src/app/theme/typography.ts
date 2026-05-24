/**
 * Typography System
 *
 * 字体层级定义
 */

import { Platform, TextStyle } from 'react-native';

/**
 * 字体家族
 * iOS 使用 SF Pro，Android 使用 Roboto
 */
export const FontFamily = {
  regular: Platform.select({
    ios: 'System',
    android: 'Roboto',
    default: 'System',
  }),
  medium: Platform.select({
    ios: 'System',
    android: 'Roboto-Medium',
    default: 'System',
  }),
  bold: Platform.select({
    ios: 'System',
    android: 'Roboto-Bold',
    default: 'System',
  }),
  mono: Platform.select({
    ios: 'Menlo',
    android: 'monospace',
    default: 'monospace',
  }),
} as const;

/**
 * 字体大小
 */
export const FontSize = {
  xs: 11,
  sm: 13,
  md: 15,
  lg: 17,
  xl: 20,
  xxl: 24,
  xxxl: 28,
  display: 34,
} as const;

/**
 * 行高
 */
export const LineHeight = {
  xs: 14,
  sm: 18,
  md: 22,
  lg: 24,
  xl: 28,
  xxl: 32,
  xxxl: 36,
  display: 42,
} as const;

/**
 * 预定义字体样式
 */
export const Typography: Record<string, TextStyle> = {
  // 显示标题
  displayLarge: {
    fontFamily: FontFamily.bold,
    fontSize: FontSize.display,
    lineHeight: LineHeight.display,
    fontWeight: '700',
  },

  // 大标题
  titleLarge: {
    fontFamily: FontFamily.bold,
    fontSize: FontSize.xxl,
    lineHeight: LineHeight.xxl,
    fontWeight: '700',
  },

  // 标题
  title: {
    fontFamily: FontFamily.bold,
    fontSize: FontSize.xl,
    lineHeight: LineHeight.xl,
    fontWeight: '600',
  },

  // 副标题
  subtitle: {
    fontFamily: FontFamily.medium,
    fontSize: FontSize.lg,
    lineHeight: LineHeight.lg,
    fontWeight: '500',
  },

  // 正文
  body: {
    fontFamily: FontFamily.regular,
    fontSize: FontSize.md,
    lineHeight: LineHeight.md,
    fontWeight: '400',
  },

  // 正文（小）
  bodySmall: {
    fontFamily: FontFamily.regular,
    fontSize: FontSize.sm,
    lineHeight: LineHeight.sm,
    fontWeight: '400',
  },

  // 标签/按钮
  label: {
    fontFamily: FontFamily.medium,
    fontSize: FontSize.md,
    lineHeight: LineHeight.md,
    fontWeight: '500',
  },

  // 标签（小）
  labelSmall: {
    fontFamily: FontFamily.medium,
    fontSize: FontSize.sm,
    lineHeight: LineHeight.sm,
    fontWeight: '500',
  },

  // 说明文字
  caption: {
    fontFamily: FontFamily.regular,
    fontSize: FontSize.xs,
    lineHeight: LineHeight.xs,
    fontWeight: '400',
  },

  // 等宽字体（地址、哈希）
  mono: {
    fontFamily: FontFamily.mono,
    fontSize: FontSize.sm,
    lineHeight: LineHeight.sm,
    fontWeight: '400',
  },

  // 大数字显示（余额）
  balance: {
    fontFamily: FontFamily.bold,
    fontSize: FontSize.xxxl,
    lineHeight: LineHeight.xxxl,
    fontWeight: '700',
  },
} as const;


