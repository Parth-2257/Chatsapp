export interface ColorPalette {
  background: string;
  surface: string;
  surfaceElevated: string;
  primary: string;
  primarySoft: string;
  primaryText: string;
  accent: string;
  text: string;
  textSecondary: string;
  textMuted: string;
  border: string;
  danger: string;
  shadow: string;
}

export const LightColors: ColorPalette = {
  background: '#FAFBF9',
  surface: '#FFFFFF',
  surfaceElevated: '#F0F7F4',
  primary: '#059669',
  primarySoft: '#D1FAE5',
  primaryText: '#FFFFFF',
  accent: '#10B981',
  text: '#111827',
  textSecondary: '#4B5563',
  textMuted: '#9CA3AF',
  border: '#E5ECE8',
  danger: '#DC2626',
  shadow: 'rgba(6, 78, 59, 0.08)',
};

export const DarkColors: ColorPalette = {
  background: '#0E1412',
  surface: '#161F1C',
  surfaceElevated: '#1E2B26',
  primary: '#10B981',
  primarySoft: '#064E3B',
  primaryText: '#ECFDF5',
  accent: '#34D399',
  text: '#F3F4F6',
  textSecondary: '#9CA3AF',
  textMuted: '#6B7280',
  border: '#24332D',
  danger: '#F87171',
  shadow: 'rgba(0, 0, 0, 0.35)',
};
