import client from './client';
import type { DailyStat, SummaryResponse, StreakResponse, DayBreakdown } from '../types';

export const statsApi = {
  sync: async (stats: Omit<DailyStat, 'synced'>[]): Promise<{ synced: number }> => {
    const payload = stats.map((s) => ({
      appName: s.appName,
      statDate: s.date,
      reelsCount: s.reelsCount,
      secondsSpent: s.secondsSpent,
    }));
    const res = await client.post('/stats/sync', { stats: payload });
    return res.data;
  },

  getSummary: async (range: 'day' | 'week' | 'month'): Promise<SummaryResponse> => {
    const res = await client.get('/stats/summary', { params: { range } });
    return res.data;
  },

  getBreakdown: async (from: string, to: string): Promise<{ days: DayBreakdown[] }> => {
    const res = await client.get('/stats/breakdown', { params: { from, to } });
    return res.data;
  },

  getStreaks: async (): Promise<StreakResponse> => {
    const res = await client.get('/stats/streaks');
    return res.data;
  },

  deleteAccount: async (): Promise<void> => {
    await client.delete('/users/me');
  },
};
