/**
 * Spacing System (8pt Grid)
 *
 * 遵循 8pt 网格系统，所有间距为 8 的倍数
 */

export const Spacing = {
  /** 4px - 极小间距 */
  xxs: 4,
  /** 8px - 小间距 */
  xs: 8,
  /** 12px - 小中间距 */
  sm: 12,
  /** 16px - 中间距 */
  md: 16,
  /** 20px - 中大间距 */
  lg: 20,
  /** 24px - 大间距 */
  xl: 24,
  /** 32px - 超大间距 */
  xxl: 32,
  /** 40px - 巨大间距 */
  xxxl: 40,
  /** 48px */
  huge: 48,
  /** 64px */
  massive: 64,
} as const;

/**
 * 圆角系统
 */
export const BorderRadius = {
  /** 4px */
  xs: 4,
  /** 8px */
  sm: 8,
  /** 12px - 按钮/卡片 */
  md: 12,
  /** 16px - Sheet */
  lg: 16,
  /** 20px */
  xl: 20,
  /** 24px */
  xxl: 24,
  /** 完全圆形 */
  full: 9999,
} as const;

/**
 * 阴影系统
 */
export const Shadows = {
  sm: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
    elevation: 2,
  },
  md: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 4,
  },
  lg: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
} as const;


