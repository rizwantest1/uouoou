import React, { createContext, useContext, useEffect, useState, useMemo, ReactNode } from 'react';
import { useColorScheme, Appearance } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { lightPalette, darkPalette, ThemeColors, AccentToken, accentColors } from './colors';
import { spacing, radii, typography, durations, easings } from './tokens';

export type ThemeMode = 'light' | 'dark' | 'system';

interface ThemeContextValue {
  colors: ThemeColors;
  spacing: typeof spacing;
  radii: typeof radii;
  typography: typeof typography;
  durations: typeof durations;
  easings: typeof easings;
  isDark: boolean;
  mode: ThemeMode;
  accentColor: AccentToken;
  setMode: (mode: ThemeMode) => void;
  setAccentColor: (color: AccentToken) => void;
}

const ThemeContext = createContext<ThemeContextValue | undefined>(undefined);

const STORAGE_KEY = '@habit_tracker_theme';

const reportDebug = (
  hypothesisId: 'A' | 'B' | 'C' | 'D' | 'E',
  location: string,
  msg: string,
  data: Record<string, unknown> = {}
) => {
  fetch('http://127.0.0.1:7777/event', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      sessionId: 'web-blank-screen',
      runId: 'pre-fix',
      hypothesisId,
      location,
      msg: `[DEBUG] ${msg}`,
      data,
      ts: Date.now(),
    }),
  }).catch(() => {});
};

interface ThemeProviderProps {
  children: ReactNode;
}

export function ThemeProvider({ children }: ThemeProviderProps) {
  const systemColorScheme = useColorScheme();
  const [mode, setModeState] = useState<ThemeMode>('system');
  const [accentColor, setAccentColorState] = useState<AccentToken>('coral');

  useEffect(() => {
    const loadTheme = async () => {
      // #region debug-point A:theme-load-start
      reportDebug('A', 'ThemeProvider.tsx:loadTheme', 'Theme load started');
      // #endregion
      try {
        const stored = await AsyncStorage.getItem(STORAGE_KEY);
        // #region debug-point A:theme-storage-read
        reportDebug('A', 'ThemeProvider.tsx:loadTheme', 'Theme storage read completed', {
          hasStoredTheme: Boolean(stored),
          storedValueLength: stored?.length ?? 0,
        });
        // #endregion
        if (stored) {
          const parsed = JSON.parse(stored);
          if (parsed.mode) setModeState(parsed.mode);
          if (parsed.accentColor) setAccentColorState(parsed.accentColor);
        }
      } catch (error) {
        // #region debug-point B:theme-load-error
        reportDebug('B', 'ThemeProvider.tsx:loadTheme', 'Theme load failed', {
          error: error instanceof Error ? error.message : String(error),
        });
        // #endregion
      } finally {
        // #region debug-point A:theme-load-finished
        reportDebug('A', 'ThemeProvider.tsx:loadTheme', 'Theme load finished', {
          mode,
          accentColor,
        });
        // #endregion
      }
    };
    loadTheme();
  }, []);

  const setMode = async (newMode: ThemeMode) => {
    setModeState(newMode);
    try {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify({ mode: newMode, accentColor }));
    } catch {}
  };

  const setAccentColor = async (color: AccentToken) => {
    setAccentColorState(color);
    try {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify({ mode, accentColor: color }));
    } catch {}
  };

  const isDark = useMemo(() => {
    if (mode === 'system') return systemColorScheme === 'dark';
    return mode === 'dark';
  }, [mode, systemColorScheme]);

  const baseColors = useMemo(() => {
    return isDark ? darkPalette : lightPalette;
  }, [isDark]);

  const colors: ThemeColors = useMemo(() => {
    const selectedAccent = accentColors[accentColor];
    return {
      ...baseColors,
      accent: {
        primary: selectedAccent,
        muted: isDark ? `${selectedAccent}33` : `${selectedAccent}26`,
      },
    };
  }, [baseColors, accentColor, isDark]);

  const value = useMemo(
    () => ({
      colors,
      spacing,
      radii,
      typography,
      durations,
      easings,
      isDark,
      mode,
      accentColor,
      setMode,
      setAccentColor,
    }),
    [colors, isDark, mode, accentColor]
  );

  // #region debug-point A:theme-provider-ready
  reportDebug('A', 'ThemeProvider.tsx:render', 'Theme provider ready', {
    mode,
    accentColor,
    isDark,
  });
  // #endregion

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme(): ThemeContextValue {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
}

export { accentColors };
