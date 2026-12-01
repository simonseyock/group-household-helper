import { DarkTheme, DefaultTheme, ThemeProvider, type Theme } from 'expo-router';
import type { ReactNode } from 'react';

import { useAppTheme } from '../theme';

/**
 * Gives the navigation (screen backgrounds, transitions) the colors of the Paper theme (ADR 0005).
 * Paper's adaptNavigationTheme() doesn't accept the theme type of Expo Router's bundled React
 * Navigation, so the colors are mapped here the same way.
 */
export function NavigationThemeProvider({ children }: { children: ReactNode }) {
  const paper = useAppTheme();
  const base = paper.dark ? DarkTheme : DefaultTheme;
  const theme: Theme = {
    ...base,
    colors: {
      primary: paper.colors.primary,
      background: paper.colors.background,
      card: paper.colors.elevation.level2,
      text: paper.colors.onSurface,
      border: paper.colors.outline,
      notification: paper.colors.error,
    },
  };
  return <ThemeProvider value={theme}>{children}</ThemeProvider>;
}
