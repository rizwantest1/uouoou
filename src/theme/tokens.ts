export const spacing = {
  xxs: 4,
  xs: 8,
  sm: 12,
  md: 16,
  lg: 20,
  xl: 24,
  xxl: 32,
  xxxl: 40,
  huge: 56,
} as const;

export const radii = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  full: 9999,
} as const;

export const fontSizes = {
  caption: 12,
  callout: 14,
  body: 16,
  headline: 18,
  title: 22,
  largeTitle: 28,
  display: 34,
} as const;

export const fontWeights = {
  regular: '400' as const,
  medium: '500' as const,
  semibold: '600' as const,
  bold: '700' as const,
};

export const fontFamilies = {
  regular: 'Inter-Regular',
  medium: 'Inter-Medium',
  semibold: 'Inter-SemiBold',
  bold: 'Inter-Bold',
  display: 'Fraunces-Bold',
} as const;

export const durations = {
  instant: 0,
  fast: 150,
  normal: 250,
  slow: 400,
} as const;

export const easings = {
  standard: Easing.bezier(0.4, 0, 0.2, 1),
  decelerate: Easing.bezier(0, 0, 0.2, 1),
  accelerate: Easing.bezier(0.4, 0, 1, 1),
  spring: Easing.bezier(0.175, 0.885, 0.32, 1.275),
} as const;

export const typography = {
  display: {
    fontSize: fontSizes.display,
    fontWeight: fontWeights.bold,
    lineHeight: 42,
    letterSpacing: -0.5,
  },
  largeTitle: {
    fontSize: fontSizes.largeTitle,
    fontWeight: fontWeights.bold,
    lineHeight: 34,
    letterSpacing: -0.3,
  },
  title: {
    fontSize: fontSizes.title,
    fontWeight: fontWeights.semibold,
    lineHeight: 28,
    letterSpacing: -0.2,
  },
  headline: {
    fontSize: fontSizes.headline,
    fontWeight: fontWeights.semibold,
    lineHeight: 24,
    letterSpacing: 0,
  },
  body: {
    fontSize: fontSizes.body,
    fontWeight: fontWeights.regular,
    lineHeight: 22,
    letterSpacing: 0,
  },
  callout: {
    fontSize: fontSizes.callout,
    fontWeight: fontWeights.regular,
    lineHeight: 18,
    letterSpacing: 0,
  },
  caption: {
    fontSize: fontSizes.caption,
    fontWeight: fontWeights.regular,
    lineHeight: 16,
    letterSpacing: 0.1,
  },
} as const;

import { Easing } from 'react-native-reanimated';
