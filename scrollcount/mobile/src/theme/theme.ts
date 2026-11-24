import { useColorScheme } from 'react-native';
import { useSettingsStore } from '../store/useSettingsStore';
import type { ThemePreference } from '../types';

// ── User's Custom Sunset & Brand Colors (Constant) ──────────────────
export const brandColors = {
  c1: '#C0503B',
  c2: '#C8533C',
  c3: '#D9654C',
  c4: '#E57368',
  c5: '#FBEBE6',
  white: '#FFFFFF',

  primary: '#C0503B',
  primaryLight: '#FBEBE6',
  primaryDark: '#9E3926',

  accent: '#C0503B',
  accentLight: '#F9ECE7',
  accentWarm: '#D9654C',

  // Status
  success: '#3B6B4C',
  successLight: '#EBF5ED',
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

// ── Dark Theme (Pure Full Black / AMOLED Mode - No Blue/Purple Tint) ──
export const darkColors = {
  ...brandColors,
  isDark: true,

  // Full pure black AMOLED dark mode (zero blue, zero purple)
  bgGradient: [
    '#000000',
    '#000000',
    '#000000',
    '#000000',
    '#000000',
  ] as const,

  bgDark: '#000000',
  bgLight: '#000000',
  bgSolid: '#000000',

  // Cards & Surfaces (Pure neutral dark gray / black, zero blue)
  bgCard: '#121212',
  bgCardSolid: '#121212',
  bgCardLight: '#181818',
  bgCardDay: '#121212',
  card: '#121212',
  cardSolid: '#121212',

  // Frosted Glass & Accents
  glassCard: '#121212',
  glassHeader: 'rgba(0, 0, 0, 0.96)',
  glassPill: 'rgba(255, 255, 255, 0.10)',

  // Typography (Neutral clean grays, zero blue/lavender tint)
  textPrimary: '#FFFFFF',
  textSecondary: '#9E9E9E',
  textLight: '#FFFFFF',
  textLightSecondary: 'rgba(255, 255, 255, 0.85)',
  textDark: '#FFFFFF',
  textMuted: '#707070',

  // Borders & Dividers (Neutral monochromatic borders)
  border: 'rgba(255, 255, 255, 0.10)',
  borderLight: 'rgba(255, 255, 255, 0.06)',
  borderCard: 'rgba(255, 255, 255, 0.10)',
  divider: 'rgba(255, 255, 255, 0.08)',

  // Inputs & Controls
  inputBg: '#141414',
  inputBorder: 'rgba(255, 255, 255, 0.14)',
  tabBarBg: '#000000',
  tabBarBorder: 'rgba(255, 255, 255, 0.08)',
  overlay: 'rgba(0, 0, 0, 0.80)',
};

// ── Light Theme (Warm Ivory / Terracotta Aesthetic) ──────────────────
export const lightColors = {
  ...brandColors,
  isDark: false,

  bgGradient: [
    '#FAF8F5',
    '#FAF8F5',
    '#FAF8F5',
    '#FAF8F5',
    '#FAF8F5',
  ] as const,

  bgDark: '#FAF8F5',
  bgLight: '#FAF8F5',
  bgSolid: '#FAF8F5',

  // Cards & Surfaces
  bgCard: '#FFFFFF',
  bgCardSolid: '#FFFFFF',
  bgCardLight: '#FBF9F6',
  bgCardDay: '#FFFFFF',
  card: '#FFFFFF',
  cardSolid: '#FFFFFF',

  // Frosted Glass & Accents
  glassCard: '#FFFFFF',
  glassHeader: 'rgba(250, 248, 245, 0.95)',
  glassPill: '#FBEBE6',

  // Typography
  textPrimary: '#1E2022',
  textSecondary: '#6B7280',
  textLight: '#FFFFFF',
  textLightSecondary: 'rgba(255, 255, 255, 0.85)',
  textDark: '#1E2022',
  textMuted: '#9CA3AF',

  // Borders & Dividers
  border: '#F0ECE4',
  borderLight: 'rgba(0, 0, 0, 0.05)',
  borderCard: '#F0ECE4',
  divider: '#F0ECE4',

  // Inputs & Controls
  inputBg: '#FFFFFF',
  inputBorder: '#E8E5DF',
  tabBarBg: '#FFFFFF',
  tabBarBorder: '#F0ECE4',
  overlay: 'rgba(0, 0, 0, 0.45)',
};

// Default fallback export (used in static StyleSheet contexts)
export const colors = lightColors;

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
 *
 * - 'system'  → follows the device's OS dark/light preference
 * - 'dark'    → always dark, regardless of OS setting
 * - 'light'   → always light, regardless of OS setting
 *
 * The user's choice is persisted in useSettingsStore (AsyncStorage).
 */
export const useTheme = () => {
  const themePreference: ThemePreference = useSettingsStore(
    (state) => state.settings.themePreference ?? 'system',
  );
  const toggleDarkMode = useSettingsStore((state) => state.toggleDarkMode);
  const setThemePreference = useSettingsStore((state) => state.setThemePreference);
  const setDarkMode = useSettingsStore((state) => state.setDarkMode);

  // Read the actual OS scheme (updates live when user changes OS setting)
  const systemScheme = useColorScheme(); // 'dark' | 'light' | null | undefined

  // Resolve effective isDark:
  //   'system' → follow OS (default to light if OS returns null)
  //   'dark'   → always true
  //   'light'  → always false
  const isDark =
    themePreference === 'dark'
      ? true
      : themePreference === 'light'
      ? false
      : systemScheme === 'dark'; // 'system'

  const activeColors = isDark ? darkColors : lightColors;

  return {
    isDark,
    themePreference,
    colors: activeColors,
    toggleTheme: toggleDarkMode,
    setDarkMode,
    setThemePreference,
    spacing,
    borderRadius,
    fontSize,
    fontWeight,
  };
};
