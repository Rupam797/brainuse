import client from './client';

export type BattleRange = 'day' | 'week' | 'all';

export interface BackendBattleFriend {
  id: number;
  name: string;
  picture?: string | null;
  totalReels: number;
  totalSeconds: number;
  you: boolean;
}

export interface BackendLeaderboardResponse {
  inviteCode: string;
  range: BattleRange;
  entries: BackendBattleFriend[];
}

export const battleApi = {
  getLeaderboard: async (range: BattleRange = 'week'): Promise<BackendLeaderboardResponse> => {
    const res = await client.get<BackendLeaderboardResponse>('/battle/leaderboard', {
      params: { range },
    });
    return res.data;
  },

  joinByCode: async (inviteCode: string): Promise<BackendBattleFriend> => {
    const res = await client.post<BackendBattleFriend>('/battle/join', { inviteCode });
    return res.data;
  },

  removeFriend: async (friendId: string): Promise<void> => {
    await client.delete(`/battle/friends/${friendId}`);
  },
};
