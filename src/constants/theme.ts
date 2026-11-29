import { ColorPalette, DarkColors, LightColors } from './colors';

export type ThemeMode = 'light' | 'dark';

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
} as const;

export const Radius = {
  sm: 8,
  md: 12,
  lg: 18,
  full: 9999,
} as const;

export const Typography = {
  title: {
    fontSize: 28,
    fontWeight: '700' as const,
    lineHeight: 34,
  },
  heading: {
    fontSize: 20,
    fontWeight: '600' as const,
    lineHeight: 26,
  },
  body: {
    fontSize: 16,
    fontWeight: '400' as const,
    lineHeight: 22,
  },
  caption: {
    fontSize: 13,
    fontWeight: '400' as const,
    lineHeight: 18,
  },
  label: {
    fontSize: 15,
    fontWeight: '600' as const,
    lineHeight: 20,
  },
} as const;

export interface AppTheme {
  mode: ThemeMode;
  colors: ColorPalette;
  spacing: typeof Spacing;
  radius: typeof Radius;
  typography: typeof Typography;
}

export const lightTheme: AppTheme = {
  mode: 'light',
  colors: LightColors,
  spacing: Spacing,
  radius: Radius,
  typography: Typography,
};

export const darkTheme: AppTheme = {
  mode: 'dark',
  colors: DarkColors,
  spacing: Spacing,
  radius: Radius,
  typography: Typography,
};
