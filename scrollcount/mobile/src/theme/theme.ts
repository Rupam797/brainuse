export const colors = {
  // Primary palette – deep purple to electric violet
  primary: '#7C3AED',
  primaryLight: '#A78BFA',
  primaryDark: '#5B21B6',

  // Accent – vibrant teal
  accent: '#14B8A6',
  accentLight: '#5EEAD4',

  // Backgrounds
  bgDark: '#0F0F1A',
  bgCard: '#1A1A2E',
  bgCardLight: '#25253D',
  bgLight: '#F8FAFC',
  bgCardDay: '#FFFFFF',

  // Text
  textPrimary: '#F1F5F9',
  textSecondary: '#94A3B8',
  textDark: '#1E293B',
  textMuted: '#64748B',

  // Status
  success: '#22C55E',
  warning: '#F59E0B',
  error: '#EF4444',

  // Instagram gradient
  igPink: '#E1306C',
  igPurple: '#833AB4',
  igOrange: '#F77737',

  // Facebook
  fbBlue: '#1877F2',

  // YouTube
  ytRed: '#FF0000',
  ytDarkRed: '#CC0000',

  // Overlay / Utility
  overlay: 'rgba(0, 0, 0, 0.5)',
  border: '#2D2D4A',
  borderLight: '#E2E8F0',
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
};

export const borderRadius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  full: 999,
};

export const fontSize = {
  xs: 12,
  sm: 14,
  md: 16,
  lg: 20,
  xl: 24,
  xxl: 32,
  hero: 48,
};

export const fontWeight = {
  regular: '400' as const,
  medium: '500' as const,
  semibold: '600' as const,
  bold: '700' as const,
};

export type ThemeMode = 'dark' | 'light';

export const getThemeColors = (mode: ThemeMode) => ({
  bg: mode === 'dark' ? colors.bgDark : colors.bgLight,
  card: mode === 'dark' ? colors.bgCard : colors.bgCardDay,
  cardAlt: mode === 'dark' ? colors.bgCardLight : '#F1F5F9',
  text: mode === 'dark' ? colors.textPrimary : colors.textDark,
  textSecondary: mode === 'dark' ? colors.textSecondary : colors.textMuted,
  border: mode === 'dark' ? colors.border : colors.borderLight,
  primary: colors.primary,
  accent: colors.accent,
});
