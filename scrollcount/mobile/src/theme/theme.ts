import { useSettingsStore } from '../store/useSettingsStore';

// ── User's Custom Sunset & Brand Colors (Constant) ──────────────────
export const brandColors = {
  c1: '#F43F6F',
  c2: '#FF5A4F',
  c3: '#FF7A45',
  c4: '#FF9A55',
  c5: '#FFB45F',
  white: '#FFFFFF',

  primary: '#F43F6F',
  primaryLight: '#FF7A45',
  primaryDark: '#D82658',

  accent: '#FFB45F',
  accentLight: '#FFCA85',
  accentWarm: '#FF5A4F',

  // Status
  success: '#10B981',
  warning: '#F59E0B',
  error: '#EF4444',

  // Social Brand Accents
  igPink: '#E1306C',
  igPurple: '#833AB4',
  igOrange: '#F77737',
  fbBlue: '#1877F2',
  ytRed: '#FF0000',
  ytDarkRed: '#CC0000',
};

// ── Dark Theme (Default) ──────────────────────────────────────────
export const darkColors = {
  ...brandColors,
  isDark: true,

  // Deep Obsidian / Velvet Midnight Gradient
  bgGradient: [
    '#1E0D22',
    '#170A1A',
    '#110714',
    '#0C050F',
    '#07030A',
  ] as const,

  bgDark: '#0A060D',
  bgLight: '#0A060D',
  bgSolid: '#07030A',

  // Cards & Surfaces
  bgCard: 'rgba(28, 21, 38, 0.90)',
  bgCardSolid: '#181324',
  bgCardLight: 'rgba(38, 30, 52, 0.75)',
  bgCardDay: '#181324',
  card: 'rgba(28, 21, 38, 0.90)',
  cardSolid: '#181324',

  // Frosted Glass
  glassCard: 'rgba(28, 21, 38, 0.88)',
  glassHeader: 'rgba(20, 10, 24, 0.96)',
  glassPill: 'rgba(255, 255, 255, 0.12)',

  // Typography
  textPrimary: '#FFFFFF',
  textSecondary: '#A89FB5',
  textLight: '#FFFFFF',
  textLightSecondary: 'rgba(255, 255, 255, 0.85)',
  textDark: '#FFFFFF',
  textMuted: '#797086',

  // Borders & Dividers
  border: 'rgba(255, 255, 255, 0.12)',
  borderLight: 'rgba(255, 255, 255, 0.08)',
  borderCard: 'rgba(255, 255, 255, 0.14)',
  divider: 'rgba(255, 255, 255, 0.08)',

  // Inputs & Controls
  inputBg: '#130E1F',
  inputBorder: 'rgba(255, 255, 255, 0.15)',
  tabBarBg: '#09050E',
  tabBarBorder: 'rgba(255, 255, 255, 0.06)',
  overlay: 'rgba(0, 0, 0, 0.65)',
};

// ── Light Theme ───────────────────────────────────────────────────
export const lightColors = {
  ...brandColors,
  isDark: false,

  // Warm Sunset Gradient ending in light tint
  bgGradient: [
    '#F43F6F',
    '#FF5A4F',
    '#FF7A45',
    '#FF9A55',
    '#FFB45F',
    '#FFF8F5',
  ] as const,

  bgDark: '#17141D',
  bgLight: '#FFFBF8',
  bgSolid: '#FFF8F5',

  // Cards & Surfaces
  bgCard: 'rgba(255, 255, 255, 0.92)',
  bgCardSolid: '#FFFFFF',
  bgCardLight: 'rgba(255, 255, 255, 0.80)',
  bgCardDay: '#FFFFFF',
  card: 'rgba(255, 255, 255, 0.92)',
  cardSolid: '#FFFFFF',

  // Frosted Glass
  glassCard: 'rgba(255, 255, 255, 0.88)',
  glassHeader: 'rgba(244, 63, 111, 0.95)',
  glassPill: 'rgba(255, 255, 255, 0.25)',

  // Typography
  textPrimary: '#1E1B26',
  textSecondary: '#6B6275',
  textLight: '#FFFFFF',
  textLightSecondary: 'rgba(255, 255, 255, 0.85)',
  textDark: '#1E293B',
  textMuted: '#9E94A8',

  // Borders & Dividers
  border: 'rgba(255, 255, 255, 0.55)',
  borderLight: 'rgba(0, 0, 0, 0.08)',
  borderCard: 'rgba(255, 255, 255, 0.85)',
  divider: 'rgba(0, 0, 0, 0.08)',

  // Inputs & Controls
  inputBg: '#FFFFFF',
  inputBorder: 'rgba(0, 0, 0, 0.12)',
  tabBarBg: '#FFFFFF',
  tabBarBorder: 'rgba(0, 0, 0, 0.08)',
  overlay: 'rgba(0, 0, 0, 0.40)',
};

// Default static colors fallback (defaults to Dark Mode as requested)
export const colors = darkColors;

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

export const getThemeColors = (mode: ThemeMode) =>
  mode === 'dark' ? darkColors : lightColors;

/**
 * Reactive Theme Hook
 * Subscribes to the dark mode setting from useSettingsStore
 */
export const useTheme = () => {
  const isDark = useSettingsStore((state) => state.settings.darkMode);
  const toggleDarkMode = useSettingsStore((state) => state.toggleDarkMode);
  const setDarkMode = useSettingsStore((state) => state.setDarkMode);

  const activeColors = isDark ? darkColors : lightColors;

  return {
    isDark,
    colors: activeColors,
    toggleTheme: toggleDarkMode,
    setDarkMode,
    spacing,
    borderRadius,
    fontSize,
    fontWeight,
  };
};
