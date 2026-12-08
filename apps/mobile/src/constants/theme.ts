import { Platform } from 'react-native';

export const Colors = {
  light: {
    text: '#1A1815',
    background: '#FAF7F2',
    backgroundElement: '#F1ECE3',
    backgroundSelected: '#E8E1D5',
    textSecondary: '#6B6459',
    accent: '#C94F3D',
    accentId: '#2F4B7C',
    accentEn: '#B07D2B',
    good: '#3E7B4F',
    again: '#A94438',
    separator: 'rgba(26, 24, 21, 0.12)',
  },
  dark: {
    text: '#F2EFE8',
    background: '#151412',
    backgroundElement: '#1E1C19',
    backgroundSelected: '#2A2723',
    textSecondary: '#A8A196',
    accent: '#E0725F',
    accentId: '#7D9BC9',
    accentEn: '#D3A757',
    good: '#6FA97F',
    again: '#D0685C',
    separator: 'rgba(242, 239, 232, 0.14)',
  },
} as const;

export type ThemeColor = keyof typeof Colors.light & keyof typeof Colors.dark;

export const Fonts = Platform.select({
  ios: {
    sans: 'system-ui',
    serif: 'ui-serif',
    rounded: 'ui-rounded',
    mono: 'ui-monospace',
  },
  default: {
    sans: 'normal',
    serif: 'serif',
    rounded: 'normal',
    mono: 'monospace',
  },
  web: {
    sans: 'var(--font-display)',
    serif: 'var(--font-serif)',
    rounded: 'var(--font-rounded)',
    mono: 'var(--font-mono)',
  },
});

export const Spacing = {
  half: 2,
  one: 4,
  two: 8,
  three: 16,
  four: 24,
  five: 32,
  six: 64,
} as const;

export const Radius = {
  button: 10,
  card: 14,
  sheet: 20,
  pill: 999,
} as const;

export const BottomTabInset = Platform.select({ ios: 60, android: 90 }) ?? 0;
export const MaxContentWidth = 640;
