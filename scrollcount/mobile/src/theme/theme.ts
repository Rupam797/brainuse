export const colors = {
  // User's custom sunset palette (deep to light)
  c1: '#F43F6F',
  c2: '#FF5A4F',
  c3: '#FF7A45',
  c4: '#FF9A55',
  c5: '#FFB45F',
  white: '#FFFFFF',

  // Primary semantic roles
  primary: '#F43F6F',
  primaryLight: '#FF7A45',
  primaryDark: '#D82658',

  // Accent – warm sunset amber & peach
  accent: '#FFB45F',
  accentLight: '#FFCA85',
  accentWarm: '#FF5A4F',

  // Background gradient array (from up to down: deep to light)
  bgGradient: [
    '#F43F6F',
    '#FF5A4F',
    '#FF7A45',
    '#FF9A55',
    '#FFB45F',
    '#FFFFFF',
  ] as const,

  // Fallback / solid backgrounds
  bgDark: '#17141D',
  bgCard: 'rgba(255, 255, 255, 0.90)',
  bgCardSolid: '#FFFFFF',
  bgCardLight: 'rgba(255, 255, 255, 0.75)',
  bgLight: '#FFFBF8',
  bgCardDay: '#FFFFFF',

  // Frosted Glass & Surface cards
  glassCard: 'rgba(255, 255, 255, 0.88)',
  glassHeader: 'rgba(244, 63, 111, 0.95)',
  glassPill: 'rgba(255, 255, 255, 0.25)',

  // Text colors
  textPrimary: '#1E1B26',
  textSecondary: '#6B6275',
  textLight: '#FFFFFF',
  textLightSecondary: 'rgba(255, 255, 255, 0.85)',
  textDark: '#1E293B',
  textMuted: '#9E94A8',

  // Status
  success: '#10B981',
  warning: '#F59E0B',
  error: '#EF4444',

  // Social / platform brand accents
  igPink: '#E1306C',
  igPurple: '#833AB4',
  igOrange: '#F77737',
  fbBlue: '#1877F2',
  ytRed: '#FF0000',
  ytDarkRed: '#CC0000',

  // Borders & Dividers
  border: 'rgba(255, 255, 255, 0.55)',
  borderLight: 'rgba(0, 0, 0, 0.08)',
  borderCard: 'rgba(255, 255, 255, 0.85)',

  // Overlay / Utility
  overlay: 'rgba(0, 0, 0, 0.40)',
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
