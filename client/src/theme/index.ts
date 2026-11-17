// App theme (ADR 0005): React Native Paper's Material Design 3 themes with our
// generated color schemes and a spacing scale. Features read colors and spacing
// through useAppTheme() instead of hard-coding them.
import { MD3DarkTheme, MD3LightTheme, useTheme, type MD3Theme } from 'react-native-paper';

import { darkColors, lightColors } from './colors';

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
} as const;

export type AppTheme = MD3Theme & { spacing: typeof spacing };

export const lightTheme: AppTheme = {
  ...MD3LightTheme,
  colors: lightColors,
  spacing,
};

export const darkTheme: AppTheme = {
  ...MD3DarkTheme,
  colors: darkColors,
  spacing,
};

export function themeFor(colorScheme: 'light' | 'dark' | null | undefined): AppTheme {
  return colorScheme === 'dark' ? darkTheme : lightTheme;
}

export const useAppTheme = () => useTheme<AppTheme>();
