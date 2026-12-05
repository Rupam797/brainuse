// ─── Stats Types ──────────────────────────────────────────────────────

export interface DailyStat {
  appName: string;
  date: string; // YYYY-MM-DD
  reelsCount: number;
  secondsSpent: number;
  synced: boolean;
}

export interface TodayStats {
  instagram: { reels: number; seconds: number };
  facebook: { reels: number; seconds: number };
  youtube: { reels: number; seconds: number };
  total: { reels: number; seconds: number };
}

export interface DayBreakdown {
  date: string;
  totalReels: number;
  totalSeconds: number;
  apps: AppBreakdown[];
}

export interface AppBreakdown {
  appName: string;
  reelsCount: number;
  secondsSpent: number;
}

export interface SummaryResponse {
  totalReels: number;
  totalSeconds: number;
  reelsByApp: Record<string, number>;
  secondsByApp: Record<string, number>;
  from: string;
  to: string;
}

export interface StreakResponse {
  currentStreak: number;
  longestStreak: number;
  totalActiveDays: number;
}

// ─── Auth Types ──────────────────────────────────────────────────────

export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  name: string;
  email: string;
  picture?: string | null;
}

export interface LoginForm {
  email: string;
  password: string;
}

export interface RegisterForm {
  name: string;
  email: string;
  password: string;
}

// ─── Permission Types ────────────────────────────────────────────────

export interface PermissionStatus {
  accessibility: boolean;
  overlay: boolean;
  usageAccess: boolean;
}

// ─── Settings Types ──────────────────────────────────────────────────

export type ThemePreference = 'system' | 'light' | 'dark';

export interface AppSettings {
  trackedApps: {
    instagram: boolean;
    facebook: boolean;
    youtube: boolean;
  };
  dailyLimitGoal: number; // in reels
  overlayEnabled: boolean;
  darkMode: boolean;         // legacy — kept for backward compat (derived from themePreference)
  themePreference: ThemePreference; // 'system' | 'light' | 'dark'
}

// ─── Navigation Types ────────────────────────────────────────────────

export type RootStackParamList = {
  Welcome: undefined;
  Onboarding: undefined;
  WidgetPrompt: undefined;
  Auth: undefined;
  Login: undefined;
  Register: undefined;
  MainTabs: undefined;
  PrivacyPolicy: undefined;
};

export type TabParamList = {
  Dashboard: undefined;
  Analytics: undefined;
  Share: undefined;
  Settings: undefined;
};
