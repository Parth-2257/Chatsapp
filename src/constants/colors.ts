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
  dangerSoft: string;
  shadow: string;
  outgoingBubble: string;
  outgoingText: string;
  outgoingMeta: string;
  incomingBubble: string;
  incomingText: string;
  incomingMeta: string;
}

export const LightColors: ColorPalette = {
  background: '#FFFFFF',
  surface: '#F5F5F5',
  surfaceElevated: '#EEEEEE',
  primary: '#111111',
  primarySoft: '#EEEEEE',
  primaryText: '#FFFFFF',
  accent: '#111111',
  text: '#111111',
  textSecondary: '#666666',
  textMuted: '#8E8E8E',
  border: '#E5E5E5',
  danger: '#B91C1C',
  dangerSoft: '#FEE2E2',
  shadow: 'rgba(0, 0, 0, 0.08)',
  outgoingBubble: '#111111',
  outgoingText: '#FFFFFF',
  outgoingMeta: '#D4D4D4',
  incomingBubble: '#F5F5F5',
  incomingText: '#111111',
  incomingMeta: '#666666',
};

export const DarkColors: ColorPalette = {
  background: '#000000',
  surface: '#171717',
  surfaceElevated: '#222222',
  primary: '#FFFFFF',
  primarySoft: '#222222',
  primaryText: '#000000',
  accent: '#FFFFFF',
  text: '#FFFFFF',
  textSecondary: '#A3A3A3',
  textMuted: '#737373',
  border: '#303030',
  danger: '#F87171',
  dangerSoft: 'rgba(248, 113, 113, 0.16)',
  shadow: 'rgba(0, 0, 0, 0.45)',
  outgoingBubble: '#FFFFFF',
  outgoingText: '#000000',
  outgoingMeta: '#525252',
  incomingBubble: '#171717',
  incomingText: '#FFFFFF',
  incomingMeta: '#A3A3A3',
};
