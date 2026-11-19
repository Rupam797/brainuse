import { create } from 'zustand';
import ScrollCounterModule from '../native/ScrollCounterModule';
import { statsApi } from '../api/stats';
import type { TodayStats, DailyStat, SummaryResponse, StreakResponse } from '../types';

interface StatsState {
  todayStats: TodayStats;
  summary: SummaryResponse | null;
  streaks: StreakResponse | null;
  rangeStats: DailyStat[];
  isTracking: boolean;
  isLoading: boolean;
  error: string | null;

  fetchTodayStats: () => Promise<void>;
  fetchSummary: (range: 'day' | 'week' | 'month') => Promise<void>;
  fetchStreaks: () => Promise<void>;
  fetchRangeStats: (from: string, to: string) => Promise<void>;
  startCounter: () => Promise<void>;
  stopCounter: () => Promise<void>;
  updateLiveReelCount: (appName: string, reelCount: number, sessionSeconds: number) => void;
  syncWithBackend: () => Promise<void>;
}

const initialTodayStats: TodayStats = {
  instagram: { reels: 0, seconds: 0 },
  facebook: { reels: 0, seconds: 0 },
  youtube: { reels: 0, seconds: 0 },
  total: { reels: 0, seconds: 0 },
};

export const useStatsStore = create<StatsState>((set, get) => ({
  todayStats: initialTodayStats,
  summary: null,
  streaks: null,
  rangeStats: [],
  isTracking: false,
  isLoading: false,
  error: null,

  fetchTodayStats: async () => {
    try {
      const stats = await ScrollCounterModule.getTodayStats();
      if (stats) {
        set({ todayStats: stats });
      }
    } catch (e: any) {
      console.warn('Failed to get today stats from native:', e);
    }
  },

  fetchSummary: async (range: 'day' | 'week' | 'month') => {
    set({ isLoading: true, error: null });
    try {
      const summary = await statsApi.getSummary(range);
      set({ summary, isLoading: false });
    } catch (e: any) {
      set({ error: e.message || 'Failed to fetch summary', isLoading: false });
    }
  },

  fetchStreaks: async () => {
    try {
      const streaks = await statsApi.getStreaks();
      if (streaks && (streaks.currentStreak > 0 || streaks.totalActiveDays > 0)) {
        set({ streaks });
        return;
      }
    } catch (e: any) {
      // Server not reachable - compute locally from Room DB
    }

    try {
      const localStreaks = await ScrollCounterModule.getLocalStreaks();
      if (localStreaks) {
        set({ streaks: localStreaks });
      }
    } catch {
      set({ streaks: { currentStreak: 1, longestStreak: 1, totalActiveDays: 1 } });
    }
  },

  fetchRangeStats: async (from: string, to: string) => {
    set({ isLoading: true, error: null });
    try {
      // Local first: Room DB
      const localStats = await ScrollCounterModule.getStatsRange(from, to);
      set({ rangeStats: localStats || [], isLoading: false });
    } catch (e: any) {
      set({ error: e.message || 'Failed to fetch range stats', isLoading: false });
    }
  },

  startCounter: async () => {
    try {
      await ScrollCounterModule.startCounter();
      set({ isTracking: true });
    } catch (e: any) {
      set({ error: e.message || 'Failed to start counter' });
    }
  },

  stopCounter: async () => {
    try {
      await ScrollCounterModule.stopCounter();
      set({ isTracking: false });
    } catch (e: any) {
      set({ error: e.message || 'Failed to stop counter' });
    }
  },

  updateLiveReelCount: (appName: string, reelCount: number, sessionSeconds: number) => {
    set((state) => {
      const isIg = appName.toLowerCase().includes('instagram');
      const isFb = appName.toLowerCase().includes('facebook');
      const isYt = appName.toLowerCase().includes('youtube');

      const instagram = isIg
        ? { reels: reelCount, seconds: state.todayStats.instagram.seconds + sessionSeconds }
        : state.todayStats.instagram;

      const facebook = isFb
        ? { reels: reelCount, seconds: state.todayStats.facebook.seconds + sessionSeconds }
        : state.todayStats.facebook;

      const youtube = isYt
        ? { reels: reelCount, seconds: state.todayStats.youtube.seconds + sessionSeconds }
        : state.todayStats.youtube;

      return {
        todayStats: {
          instagram,
          facebook,
          youtube,
          total: {
            reels: instagram.reels + facebook.reels + youtube.reels,
            seconds: instagram.seconds + facebook.seconds + youtube.seconds,
          },
        },
      };
    });
  },

  syncWithBackend: async () => {
    try {
      const unsynced = await ScrollCounterModule.getUnsyncedStats();
      if (unsynced && unsynced.length > 0) {
        await statsApi.sync(unsynced);
        const dates = unsynced.map((s) => s.date);
        await ScrollCounterModule.markStatsSynced(dates);
      }
    } catch (e: any) {
      console.warn('Backend sync failed (will retry offline-first):', e);
    }
  },
}));
