import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { AppSettings, PermissionStatus, ThemePreference } from '../types';
import ScrollCounterModule from '../native/ScrollCounterModule';

interface SettingsState {
  settings: AppSettings;
  permissions: PermissionStatus;
  isLoading: boolean;

  loadSettings: () => Promise<void>;
  updateSettings: (newSettings: Partial<AppSettings>) => Promise<void>;
  checkPermissions: () => Promise<PermissionStatus>;
  setDailyLimit: (limit: number) => Promise<void>;
  toggleAutoBlock: () => Promise<void>;
  toggleAppTracking: (app: 'instagram' | 'facebook' | 'youtube') => Promise<void>;
  toggleOverlay: () => Promise<void>;
  toggleDarkMode: () => Promise<void>;
  setDarkMode: (enabled: boolean) => Promise<void>;
  setThemePreference: (pref: ThemePreference) => Promise<void>;
}

const defaultSettings: AppSettings = {
  trackedApps: {
    instagram: true,
    facebook: true,
    youtube: true,
  },
  dailyLimitGoal: 100,
  autoBlockOnLimit: true,
  overlayEnabled: true,
  darkMode: false,
  themePreference: 'system', // Follow the device theme by default
};

export const useSettingsStore = create<SettingsState>((set, get) => ({
  settings: defaultSettings,
  permissions: {
    accessibility: false,
    overlay: false,
    usageAccess: false,
  },
  isLoading: true,

  loadSettings: async () => {
    try {
      const stored = await AsyncStorage.getItem('appSettings');
      if (stored) {
        const parsed = JSON.parse(stored);
        // Migrate legacy: if no themePreference key, derive from darkMode
        if (!parsed.themePreference) {
          parsed.themePreference = parsed.darkMode ? 'dark' : 'system';
        }
        set({ settings: { ...defaultSettings, ...parsed } });
        if (parsed.dailyLimitGoal) {
          ScrollCounterModule.setDailyLimitGoal(parsed.dailyLimitGoal);
        }
        ScrollCounterModule.setAutoBlockEnabled(
          parsed.autoBlockOnLimit !== undefined ? parsed.autoBlockOnLimit : true,
        );
        if (parsed.themePreference) {
          ScrollCounterModule.setThemePreference(parsed.themePreference);
        }
      }
    } catch {
      // Keep defaults
    } finally {
      set({ isLoading: false });
    }
  },

  updateSettings: async (newSettings: Partial<AppSettings>) => {
    const updated = { ...get().settings, ...newSettings };
    set({ settings: updated });
    await AsyncStorage.setItem('appSettings', JSON.stringify(updated));
    if (newSettings.dailyLimitGoal) {
      ScrollCounterModule.setDailyLimitGoal(newSettings.dailyLimitGoal);
    }
  },

  checkPermissions: async () => {
    try {
      const [accessibility, overlay, usageAccess] = await Promise.all([
        ScrollCounterModule.isAccessibilityEnabled().catch(() => false),
        ScrollCounterModule.isOverlayPermissionGranted().catch(() => false),
        ScrollCounterModule.isUsageAccessGranted().catch(() => false),
      ]);
      const permissions: PermissionStatus = { accessibility, overlay, usageAccess };
      set({ permissions });
      return permissions;
    } catch {
      const fallback = { accessibility: false, overlay: false, usageAccess: false };
      set({ permissions: fallback });
      return fallback;
    }
  },

  setDailyLimit: async (dailyLimitGoal: number) => {
    await get().updateSettings({ dailyLimitGoal });
  },

  toggleAutoBlock: async () => {
    const next = !get().settings.autoBlockOnLimit;
    await get().updateSettings({ autoBlockOnLimit: next });
    ScrollCounterModule.setAutoBlockEnabled(next);
  },

  toggleAppTracking: async (app: 'instagram' | 'facebook' | 'youtube') => {
    const current = get().settings.trackedApps;
    await get().updateSettings({
      trackedApps: {
        ...current,
        [app]: !current[app],
      },
    });
  },

  toggleOverlay: async () => {
    const current = get().settings.overlayEnabled;
    await get().updateSettings({ overlayEnabled: !current });
  },

  /**
   * Legacy toggle — cycles between light and dark only (no system).
   * Prefer setThemePreference for full control.
   */
  toggleDarkMode: async () => {
    const pref = get().settings.themePreference;
    // If currently system/light → go dark; if dark → go light
    const next: ThemePreference = pref === 'dark' ? 'light' : 'dark';
    await get().setThemePreference(next);
  },

  setDarkMode: async (enabled: boolean) => {
    await get().setThemePreference(enabled ? 'dark' : 'light');
  },

  setThemePreference: async (pref: ThemePreference) => {
    await get().updateSettings({ themePreference: pref });
    ScrollCounterModule.setThemePreference(pref);
  },
}));
