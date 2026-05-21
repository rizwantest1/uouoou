export type AccentToken =
  | 'coral'
  | 'emerald'
  | 'amber'
  | 'violet'
  | 'sky'
  | 'rose'
  | 'teal'
  | 'indigo';

export const accentColors = {
  coral: '#FF6B5B',
  emerald: '#0F9D58',
  amber: '#F5A524',
  violet: '#8B5CF6',
  sky: '#0EA5E9',
  rose: '#F43F5E',
  teal: '#14B8A6',
  indigo: '#6366F1',
} as const;

export const lightPalette = {
  bg: {
    primary: '#FAFAF7',
    secondary: '#F2F2EF',
    elevated: '#FFFFFF',
    tertiary: '#E8E8E4',
  },
  text: {
    primary: '#1A1A1A',
    secondary: '#6B6B6B',
    tertiary: '#9B9B9B',
  },
  accent: {
    primary: '#FF6B5B',
    muted: 'rgba(255, 107, 91, 0.15)',
  },
  success: '#0F9D58',
  warning: '#F5A524',
  danger: '#EF4444',
  sky: '#0EA5E9',
  border: {
    subtle: '#E5E5E0',
    strong: '#D4D4CF',
  },
  streak: {
    primary: '#F5A524',
    muted: 'rgba(245, 165, 36, 0.15)',
  },
} as const;

export const darkPalette = {
  bg: {
    primary: '#0B0B0F',
    secondary: '#16161A',
    elevated: '#1E1E24',
    tertiary: '#28282F',
  },
  text: {
    primary: '#FAFAF7',
    secondary: '#A0A0A0',
    tertiary: '#6B6B6B',
  },
  accent: {
    primary: '#FF6B5B',
    muted: 'rgba(255, 107, 91, 0.2)',
  },
  success: '#10B981',
  warning: '#FBBF24',
  danger: '#EF4444',
  sky: '#38BDF8',
  border: {
    subtle: '#2A2A30',
    strong: '#3A3A42',
  },
  streak: {
    primary: '#F5A524',
    muted: 'rgba(245, 165, 36, 0.2)',
  },
} as const;

export type ColorPalette = typeof lightPalette;

export interface ThemeColors {
  bg: {
    primary: string;
    secondary: string;
    elevated: string;
    tertiary: string;
  };
  text: {
    primary: string;
    secondary: string;
    tertiary: string;
  };
  accent: {
    primary: string;
    muted: string;
  };
  success: string;
  warning: string;
  danger: string;
  sky: string;
  border: {
    subtle: string;
    strong: string;
  };
  streak: {
    primary: string;
    muted: string;
  };
}
