/**
 * Wallet1024 Color System
 *
 * 视觉风格：
 * - 深色背景 (#111111)
 * - 青色主色调 (#4cf8f0)
 * - 橙色点缀 (rgba(255,129,39))
 * - 白色文本层级
 */

export const Colors = {
  // 背景色
  background: {
    primary: '#111111',
    secondary: '#1a1a1a',
    tertiary: '#222222',
    elevated: '#2a2a2a',
  },

  // 主色调 - 青色
  primary: {
    main: '#4cf8f0',
    light: '#7ffaf5',
    dark: '#2dc4be',
    contrast: '#000000',
  },

  // 点缀色 - 橙色
  accent: {
    main: '#ff8127',
    light: '#ffab5c',
    dark: '#cc6620',
    contrast: '#000000',
  },

  // 文本色
  text: {
    primary: '#ffffff',
    secondary: 'rgba(255, 255, 255, 0.7)',
    tertiary: 'rgba(255, 255, 255, 0.5)',
    disabled: 'rgba(255, 255, 255, 0.3)',
    inverse: '#000000',
  },

  // 边框色
  border: {
    default: 'rgba(255, 255, 255, 0.1)',
    focused: 'rgba(255, 255, 255, 0.2)',
    error: '#ff4444',
  },

  // 状态色
  status: {
    success: '#4cf8f0',
    warning: '#ff8127',
    error: '#ff4444',
    info: '#4dabf7',
    pending: '#ffd43b',
  },

  // 特殊渐变色（用于背景光效）
  gradients: {
    primaryGlow: 'rgba(41, 122, 119, 0.75)',
    accentGlow: 'rgba(255, 129, 39, 0.75)',
    overlay: 'rgba(0, 0, 0, 0.8)',
  },

  // 链标识色
  chains: {
    ethereum: '#627eea',
    solana: '#00ffa3',
    chain1024: '#4cf8f0',
  },

  // 透明色
  transparent: 'transparent',
  white: '#ffffff',
  black: '#000000',
} as const;

/**
 * 浅色主题色彩（保留接口，暂不实现）
 */
export const LightColors = {
  // TODO: 实现浅色主题
  ...Colors,
} as const;

export type ColorScheme = typeof Colors;


