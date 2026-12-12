import { NativeModules, NativeEventEmitter, Platform } from 'react-native';
import type { TodayStats, DailyStat } from '../types';

const { ScrollCounterModule: NativeModule } = NativeModules;

// Event emitter for real-time reel count updates
const eventEmitter = new NativeEventEmitter(NativeModule);

/**
 * TypeScript wrapper around the native Kotlin ScrollCounterModule.
 * All methods map 1:1 to the bridge API defined in ScrollCounterModule.kt.
 */
const ScrollCounterModule = {
  // ─── Permission Checks ──────────────────────────────────────────

  /** Check if accessibility service is enabled for this app */
  isAccessibilityEnabled: (): Promise<boolean> =>
    NativeModule.isAccessibilityEnabled(),

  /** Check if SYSTEM_ALERT_WINDOW (overlay) permission is granted */
  isOverlayPermissionGranted: (): Promise<boolean> =>
    NativeModule.isOverlayPermissionGranted(),

  /** Check if PACKAGE_USAGE_STATS permission is granted */
  isUsageAccessGranted: (): Promise<boolean> =>
    NativeModule.isUsageAccessGranted(),

  // ─── Permission Settings Openers ────────────────────────────────

  /** Open Android accessibility settings (user must manually enable the service) */
  openAccessibilitySettings: (): void =>
    NativeModule.openAccessibilitySettings(),

  /** Open overlay permission settings for this app */
  openOverlaySettings: (): void =>
    NativeModule.openOverlaySettings(),

  /** Open usage access settings */
  openUsageAccessSettings: (): void =>
    NativeModule.openUsageAccessSettings(),

  /** Open battery optimization settings so background service won't be killed */
  openBatteryOptimizationSettings: (): void =>
    NativeModule.openBatteryOptimizationSettings(),

  /** Sync daily limit goal to native overlay prefs */
  setDailyLimitGoal: (limit: number): void =>
    NativeModule.setDailyLimitGoal(limit),

  /** Sync Pro subscription status to native AccessibilityService */
  setSubscriptionActive: (isPro: boolean): void => {
    if (Platform.OS === 'android' && NativeModule.setSubscriptionActive) {
      NativeModule.setSubscriptionActive(isPro);
    }
  },

  /** Sync Pro auto-block toggle to native AccessibilityService */
  setAutoBlockEnabled: (enabled: boolean): void => {
    if (Platform.OS === 'android' && NativeModule.setAutoBlockEnabled) {
      NativeModule.setAutoBlockEnabled(enabled);
    }
  },

  /** Sync theme preference to native overlay ('system' | 'light' | 'dark') */
  setThemePreference: (theme: string): void => {
    if (Platform.OS === 'android' && NativeModule.setThemePreference) {
      NativeModule.setThemePreference(theme);
    }
  },

  // ─── Home Screen Widget ──────────────────────────────────────────

  /** Request Android system to pin BRAINUSE widget directly to Home Screen */
  requestPinWidget: (): Promise<{ supported: boolean; success: boolean }> =>
    Platform.OS === 'android' && NativeModule.requestPinWidget
      ? NativeModule.requestPinWidget()
      : Promise.resolve({ supported: false, success: false }),

  /** Trigger an immediate update of all active widgets */
  updateWidget: (): void => {
    if (Platform.OS === 'android' && NativeModule.updateWidget) {
      NativeModule.updateWidget();
    }
  },

  // ─── Counter Control ────────────────────────────────────────────

  /** Start the floating counter overlay + begin tracking */
  startCounter: (): Promise<void> =>
    NativeModule.startCounter(),

  /** Stop the floating counter and tracking */
  stopCounter: (): Promise<void> =>
    NativeModule.stopCounter(),

  // ─── Stats Queries ──────────────────────────────────────────────

  /** Get today's counts and time from Room DB */
  getTodayStats: (): Promise<TodayStats> =>
    NativeModule.getTodayStats(),

  /**
   * Get stats for a date range from Room DB.
   * @param fromDate YYYY-MM-DD
   * @param toDate YYYY-MM-DD
   */
  getStatsRange: (fromDate: string, toDate: string): Promise<DailyStat[]> =>
    NativeModule.getStatsRange(fromDate, toDate),

  /** Get local streaks calculated from Room DB */
  getLocalStreaks: (): Promise<{ currentStreak: number; longestStreak: number; totalActiveDays: number }> =>
    Platform.OS === 'android' && NativeModule.getLocalStreaks
      ? NativeModule.getLocalStreaks()
      : Promise.resolve({ currentStreak: 1, longestStreak: 1, totalActiveDays: 1 }),

  /** Get unsynced stats from Room DB (for background sync to backend) */
  getUnsyncedStats: (): Promise<DailyStat[]> =>
    NativeModule.getUnsyncedStats(),

  /** Mark stats as synced in Room DB after successful backend sync */
  markStatsSynced: (dates: string[]): Promise<void> =>
    NativeModule.markStatsSynced(dates),

  // ─── Event Listeners ────────────────────────────────────────────

  /**
   * Subscribe to real-time reel count changes.
   * Callback receives { reelCount: number, appName: string, sessionSeconds: number }
   */
  onReelCountChanged: (
    callback: (data: { reelCount: number; appName: string; sessionSeconds: number }) => void,
  ) => {
    const subscription = eventEmitter.addListener('onReelCountChanged', callback);
    return () => subscription.remove();
  },
};

export default ScrollCounterModule;
