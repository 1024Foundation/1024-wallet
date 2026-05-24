/**
 * Theme System Entry Point
 *
 * 统一导出所有主题相关配置
 */

export * from './colors';
export * from './spacing';
export * from './typography';

import { Colors, ColorScheme } from './colors';
import { Spacing, BorderRadius, Shadows } from './spacing';
import { Typography, FontFamily, FontSize, LineHeight } from './typography';

/**
 * 完整主题对象
 */
export interface Theme {
  colors: ColorScheme;
  spacing: typeof Spacing;
  borderRadius: typeof BorderRadius;
  shadows: typeof Shadows;
  typography: typeof Typography;
  fontFamily: typeof FontFamily;
  fontSize: typeof FontSize;
  lineHeight: typeof LineHeight;
}

/**
 * 默认深色主题
 */
export const darkTheme: Theme = {
  colors: Colors,
  spacing: Spacing,
  borderRadius: BorderRadius,
  shadows: Shadows,
  typography: Typography,
  fontFamily: FontFamily,
  fontSize: FontSize,
  lineHeight: LineHeight,
};

/**
 * 获取当前主题（暂时只返回深色主题）
 */
export function getTheme(_mode: 'dark' | 'light' = 'dark'): Theme {
  // TODO: 实现浅色主题
  return darkTheme;
}


