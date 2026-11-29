export interface ColorPalette {
  background: string;
  surface: string;
  surfaceElevated: string;
  primary: string;
  primarySoft: string;
  primaryText: string;
  text: string;
  textSecondary: string;
  textMuted: string;
  border: string;
  danger: string;
}

export const LightColors: ColorPalette = {
  background: '#F6F8F7',
  surface: '#FFFFFF',
  surfaceElevated: '#EEF3F0',
  primary: '#16A34A',
  primarySoft: '#DCFCE7',
  primaryText: '#FFFFFF',
  text: '#0F172A',
  textSecondary: '#475569',
  textMuted: '#94A3B8',
  border: '#E2E8F0',
  danger: '#DC2626',
};

export const DarkColors: ColorPalette = {
  background: '#0B141A',
  surface: '#111B21',
  surfaceElevated: '#1F2C34',
  primary: '#22C55E',
  primarySoft: '#143322',
  primaryText: '#052E16',
  text: '#E9EDEF',
  textSecondary: '#8696A0',
  textMuted: '#667781',
  border: '#222E35',
  danger: '#EF4444',
};
