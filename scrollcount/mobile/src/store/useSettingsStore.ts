import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { AppSettings, PermissionStatus } from '../types';
import ScrollCounterModule from '../native/ScrollCounterModule';

interface SettingsState {
  settings: AppSettings;
  permissions: PermissionStatus;
  isLoading: boolean;

  loadSettings: () => Promise<void>;
  updateSettings: (newSettings: Partial<AppSettings>) => Promise<void>;
  checkPermissions: () => Promise<PermissionStatus>;
  setDailyLimit: (limit: number) => Promise<void>;
  toggleAppTracking: (app: 'instagram' | 'facebook' | 'youtube') => Promise<void>;
  toggleOverlay: () => Promise<void>;
  toggleDarkMode: () => Promise<void>;
  setDarkMode: (enabled: boolean) => Promise<void>;
}

const defaultSettings: AppSettings = {
  trackedApps: {
    instagram: true,
    facebook: true,
    youtube: true,
  },
  dailyLimitGoal: 100,
  overlayEnabled: true,
  darkMode: true,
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
        set({ settings: { ...defaultSettings, ...parsed } });
        if (parsed.dailyLimitGoal) {
          ScrollCounterModule.setDailyLimitGoal(parsed.dailyLimitGoal);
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

  toggleDarkMode: async () => {
    const current = get().settings.darkMode;
    await get().updateSettings({ darkMode: !current });
  },

  setDarkMode: async (enabled: boolean) => {
    await get().updateSettings({ darkMode: enabled });
  },
}));
