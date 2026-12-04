/**
 * Design tokens for Paddock.
 * Every colour, spacing value and type style used in the UI comes from here,
 * so the dark and light themes stay consistent across all screens.
 */

export const F1_RED = '#E10600';

export interface ColorPalette {
  background: string;
  surface: string;
  surfaceElevated: string;
  surfacePressed: string;
  border: string;
  divider: string;
  textPrimary: string;
  textSecondary: string;
  textMuted: string;
  textOnAccent: string;
  accent: string;
  accentSoft: string;
  success: string;
  warning: string;
  info: string;
  danger: string;
  fastestLap: string;
  gold: string;
  silver: string;
  bronze: string;
  tabBar: string;
  overlay: string;
}

export const darkColors: ColorPalette = {
  background: '#0B0B0D',
  surface: '#15151A',
  surfaceElevated: '#1D1D23',
  surfacePressed: '#25252D',
  border: '#2A2A32',
  divider: '#222229',
  textPrimary: '#FFFFFF',
  textSecondary: '#A1A1AC',
  textMuted: '#6E6E79',
  textOnAccent: '#FFFFFF',
  accent: F1_RED,
  accentSoft: 'rgba(225, 6, 0, 0.16)',
  success: '#2BD576',
  warning: '#FFB020',
  info: '#3D9BFF',
  danger: '#FF4D4F',
  fastestLap: '#B455FF',
  gold: '#E8C547',
  silver: '#C3C7CF',
  bronze: '#C98A4B',
  tabBar: '#101014',
  overlay: 'rgba(0, 0, 0, 0.5)',
};

export const lightColors: ColorPalette = {
  background: '#F4F4F6',
  surface: '#FFFFFF',
  surfaceElevated: '#FFFFFF',
  surfacePressed: '#ECECF0',
  border: '#E2E2E8',
  divider: '#EDEDF1',
  textPrimary: '#111114',
  textSecondary: '#5A5A66',
  textMuted: '#8C8C97',
  textOnAccent: '#FFFFFF',
  accent: F1_RED,
  accentSoft: 'rgba(225, 6, 0, 0.10)',
  success: '#12A150',
  warning: '#C77C00',
  info: '#1E6FD9',
  danger: '#D92D20',
  fastestLap: '#8A2BE2',
  gold: '#B8921A',
  silver: '#8E939C',
  bronze: '#A0632C',
  tabBar: '#FFFFFF',
  overlay: 'rgba(0, 0, 0, 0.3)',
};

/** 4-point spacing scale. */
export const spacing = {
  xxs: 2,
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
} as const;

export const radius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  pill: 999,
} as const;

export type TypographyVariant =
  | 'display'
  | 'title'
  | 'heading'
  | 'body'
  | 'bodyStrong'
  | 'caption'
  | 'captionStrong'
  | 'micro';

export interface TypographyStyle {
  fontSize: number;
  lineHeight: number;
  fontWeight: '400' | '500' | '600' | '700' | '800';
  letterSpacing?: number;
  textTransform?: 'uppercase' | 'none';
}

export const typography: Record<TypographyVariant, TypographyStyle> = {
  display: { fontSize: 32, lineHeight: 38, fontWeight: '800', letterSpacing: -0.6 },
  title: { fontSize: 22, lineHeight: 28, fontWeight: '700', letterSpacing: -0.3 },
  heading: { fontSize: 17, lineHeight: 22, fontWeight: '700' },
  body: { fontSize: 15, lineHeight: 21, fontWeight: '400' },
  bodyStrong: { fontSize: 15, lineHeight: 21, fontWeight: '600' },
  caption: { fontSize: 13, lineHeight: 18, fontWeight: '500' },
  captionStrong: { fontSize: 13, lineHeight: 18, fontWeight: '700' },
  micro: {
    fontSize: 11,
    lineHeight: 14,
    fontWeight: '700',
    letterSpacing: 0.8,
    textTransform: 'uppercase',
  },
};

export interface Theme {
  scheme: 'dark' | 'light';
  colors: ColorPalette;
  spacing: typeof spacing;
  radius: typeof radius;
  typography: typeof typography;
}

export function buildTheme(scheme: 'dark' | 'light'): Theme {
  return {
    scheme,
    colors: scheme === 'dark' ? darkColors : lightColors,
    spacing,
    radius,
    typography,
  };
}
