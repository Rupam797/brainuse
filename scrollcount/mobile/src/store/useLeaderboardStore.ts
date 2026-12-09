import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Linking, Share } from 'react-native';
import { battleApi, type BattleRange } from '../api/battle';

// ─── Types ───────────────────────────────────────────────────────────
export interface LeaderboardFriend {
  id: string;
  name: string;
  avatarInitial: string;
  picture?: string | null;
  totalReels: number;
  totalSeconds: number;
  streak: number;
  joinedAt: string; // ISO date
  isYou: boolean;
  isLocalOnly?: boolean;
}

export interface InviteFeedback {
  type: 'success' | 'error';
  message: string;
}

interface LeaderboardState {
  friends: LeaderboardFriend[];
  inviteCode: string;
  range: BattleRange;
  isLoading: boolean;
  isBackendSynced: boolean;
  lastInviteFeedback: InviteFeedback | null;

  loadLeaderboard: (range?: BattleRange) => Promise<void>;
  setRange: (range: BattleRange) => Promise<void>;
  addFriend: (name: string, reels?: number) => Promise<void>;
  joinWithInviteCode: (code: string) => Promise<{ success: boolean; message: string; friendName?: string }>;
  removeFriend: (id: string) => Promise<void>;
  updateMyStats: (reels: number, seconds: number, streak: number) => void;
  generateInviteLink: () => string;
  shareViaWhatsApp: () => Promise<void>;
  initDeepLinking: () => () => void;
  clearInviteFeedback: () => void;
}

const STORAGE_KEY = '@brainuse_leaderboard';
const INVITE_CODE_KEY = '@brainuse_invite_code';
const INVITE_BASE_URL = 'https://brainuse.onrender.com/invite';

const INVITE_FRIEND_NAMES = [
  'Sam', 'Jordan', 'Taylor', 'Morgan', 'Casey', 'Riley', 'Avery', 'Devon',
  'Rohan', 'Priya', 'Kabir', 'Ananya', 'Aarav', 'Neha', 'Vikram', 'Tanvi',
];

const generateCode = (): string => {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  for (let i = 0; i < 6; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return code;
};

const generateMockFriends = (): LeaderboardFriend[] => [
  {
    id: 'me',
    name: 'You',
    avatarInitial: 'Y',
    totalReels: 0,
    totalSeconds: 0,
    streak: 0,
    joinedAt: new Date().toISOString(),
    isYou: true,
  },
  {
    id: 'friend_sample_1',
    name: 'Rohan Sharma',
    avatarInitial: 'R',
    totalReels: 84,
    totalSeconds: 3840,
    streak: 3,
    joinedAt: new Date(Date.now() - 86400000).toISOString(),
    isYou: false,
    isLocalOnly: true,
  },
  {
    id: 'friend_sample_2',
    name: 'Priya Patel',
    avatarInitial: 'P',
    totalReels: 42,
    totalSeconds: 1980,
    streak: 5,
    joinedAt: new Date(Date.now() - 172800000).toISOString(),
    isYou: false,
    isLocalOnly: true,
  },
];

export const useLeaderboardStore = create<LeaderboardState>((set, get) => ({
  friends: [],
  inviteCode: '',
  range: 'week',
  isLoading: false,
  isBackendSynced: false,
  lastInviteFeedback: null,

  clearInviteFeedback: () => set({ lastInviteFeedback: null }),

  loadLeaderboard: async (requestedRange?: BattleRange) => {
    const activeRange = requestedRange ?? get().range;
    set({ isLoading: true, range: activeRange });

    try {
      // 1. Load cached leaderboard + code immediately
      const [stored, storedCode, token] = await Promise.all([
        AsyncStorage.getItem(STORAGE_KEY),
        AsyncStorage.getItem(INVITE_CODE_KEY),
        AsyncStorage.getItem('accessToken'),
      ]);

      let localFriends: LeaderboardFriend[] = stored
        ? JSON.parse(stored)
        : generateMockFriends();

      if (!localFriends.some((f) => f.isYou)) {
        localFriends.unshift({
          id: 'me',
          name: 'You',
          avatarInitial: 'Y',
          totalReels: 0,
          totalSeconds: 0,
          streak: 0,
          joinedAt: new Date().toISOString(),
          isYou: true,
        });
      }

      let code = storedCode;
      if (!code) {
        code = generateCode();
        await AsyncStorage.setItem(INVITE_CODE_KEY, code);
      }

      set({ friends: localFriends, inviteCode: code });

      // 2. If signed in, fetch real synced Battle leaderboard + invite code from backend
      if (token) {
        try {
          const data = await battleApi.getLeaderboard(activeRange);
          const localOnlyFriends = localFriends.filter((f) => f.isLocalOnly && !f.isYou);

          const serverEntries: LeaderboardFriend[] = data.entries.map((e) => ({
            id: String(e.id),
            name: e.you ? 'You' : e.name,
            avatarInitial: (e.name || (e.you ? 'Y' : 'F')).charAt(0).toUpperCase(),
            picture: e.picture,
            totalReels: e.totalReels,
            totalSeconds: e.totalSeconds,
            streak: 0,
            joinedAt: new Date().toISOString(),
            isYou: e.you,
            isLocalOnly: false,
          }));

          // Show server friends (+ local sample rivals only when no real friends joined yet)
          const hasRealFriends = serverEntries.some((e) => !e.isYou);
          const merged = hasRealFriends
            ? serverEntries
            : [...serverEntries, ...localOnlyFriends];

          if (data.inviteCode) {
            await AsyncStorage.setItem(INVITE_CODE_KEY, data.inviteCode);
          }
          await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(merged));

          set({
            friends: merged,
            inviteCode: data.inviteCode || code,
            isBackendSynced: true,
            isLoading: false,
          });
          return;
        } catch (apiErr) {
          console.warn('Battle API unavailable, using cached leaderboard:', apiErr);
        }
      }

      set({ isLoading: false, isBackendSynced: false });
    } catch (e) {
      console.warn('Failed to load leaderboard:', e);
      set({ friends: generateMockFriends(), isLoading: false });
    }
  },

  setRange: async (range: BattleRange) => {
    await get().loadLeaderboard(range);
  },

  addFriend: async (name: string, reels?: number) => {
    const { friends } = get();
    const cleanName = name.trim();
    if (!cleanName) return;

    if (friends.some((f) => f.name.toLowerCase() === cleanName.toLowerCase())) {
      return;
    }

    const reelCount = reels !== undefined ? reels : Math.floor(Math.random() * 110) + 15;
    const newFriend: LeaderboardFriend = {
      id: `friend_${Date.now()}_${Math.random().toString(36).substring(7)}`,
      name: cleanName,
      avatarInitial: cleanName.charAt(0).toUpperCase(),
      totalReels: reelCount,
      totalSeconds: reelCount * 45 + Math.floor(Math.random() * 200),
      streak: Math.floor(Math.random() * 10) + 1,
      joinedAt: new Date().toISOString(),
      isYou: false,
      isLocalOnly: true,
    };
    const updated = [...friends, newFriend];
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    set({ friends: updated });
  },

  joinWithInviteCode: async (rawCode: string) => {
    const { friends, inviteCode } = get();
    const cleanCode = rawCode.trim().toUpperCase().replace(/[^A-Z0-9]/g, '');

    if (!cleanCode || cleanCode.length < 4) {
      return { success: false, message: 'Please enter a valid invite code (e.g. 7XBV7N).' };
    }

    if (cleanCode === inviteCode) {
      return { success: false, message: 'This is your own invite code! Share it with your friends.' };
    }

    // Try real backend invite join when signed in
    const token = await AsyncStorage.getItem('accessToken');
    if (token) {
      try {
        const joined = await battleApi.joinByCode(cleanCode);
        await get().loadLeaderboard();
        return {
          success: true,
          message: `Connected with ${joined.name}! Added to your Battle leaderboard.`,
          friendName: joined.name,
        };
      } catch (err: any) {
        const status = err?.response?.status;
        const serverMsg = err?.response?.data?.message;
        if (status === 400 || status === 404) {
          return {
            success: false,
            message: serverMsg || `No Brainuse user found with code "${cleanCode}".`,
          };
        }
        // Network error — fall through only if offline, otherwise report clear error
        return {
          success: false,
          message: serverMsg || 'Could not reach server. Please check your internet connection.',
        };
      }
    }

    // Guest fallback (no account signed in)
    let hash = 0;
    for (let i = 0; i < cleanCode.length; i++) {
      hash = (hash * 31 + cleanCode.charCodeAt(i)) % INVITE_FRIEND_NAMES.length;
    }
    const friendName = `${INVITE_FRIEND_NAMES[hash]} (${cleanCode.slice(-3)})`;

    if (friends.some((f) => f.name.toLowerCase() === friendName.toLowerCase())) {
      return { success: false, message: `${friendName} is already on your leaderboard!` };
    }

    const battleReels = Math.floor(Math.random() * 95) + 25;
    await get().addFriend(friendName, battleReels);
    return {
      success: true,
      message: `Added ${friendName} locally. Sign in with an account to battle real friends!`,
      friendName,
    };
  },

  removeFriend: async (id: string) => {
    const { friends } = get();
    const target = friends.find((f) => f.id === id);
    if (target && !target.isLocalOnly && !target.isYou) {
      try {
        await battleApi.removeFriend(id);
      } catch (e) {
        console.warn('Failed to remove backend friend:', e);
      }
    }
    const updated = friends.filter((f) => f.id !== id || f.isYou);
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    set({ friends: updated });
  },

  updateMyStats: (reels: number, seconds: number, streak: number) => {
    set((state) => {
      const updated = state.friends.map((f) =>
        f.isYou
          ? {
              ...f,
              totalReels: Math.max(f.totalReels, reels),
              totalSeconds: Math.max(f.totalSeconds, seconds),
              streak,
            }
          : f,
      );
      AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updated)).catch(() => {});
      return { friends: updated };
    });
  },

  generateInviteLink: () => {
    const { inviteCode } = get();
    return `${INVITE_BASE_URL}/${inviteCode}`;
  },

  shareViaWhatsApp: async () => {
    const { inviteCode } = get();
    const webLink = `${INVITE_BASE_URL}/${inviteCode}`;
    const rawMessage =
      `Reel Battle Challenge on Brainuse!\n\n` +
      `Join my Battle leaderboard & compare daily reels!\n` +
      `Tap link: ${webLink}\n` +
      `Or enter invite code: ${inviteCode}`;
    const encoded = encodeURIComponent(rawMessage);
    const whatsappUrl = `whatsapp://send?text=${encoded}`;

    try {
      const canOpenWhatsApp = await Linking.canOpenURL(whatsappUrl);
      if (canOpenWhatsApp) {
        await Linking.openURL(whatsappUrl);
        return;
      }
      const waMeUrl = `https://wa.me/?text=${encoded}`;
      const canOpenWaMe = await Linking.canOpenURL(waMeUrl);
      if (canOpenWaMe) {
        await Linking.openURL(waMeUrl);
        return;
      }
    } catch (e) {
      console.warn('WhatsApp deep link failed, falling back to share sheet:', e);
    }

    try {
      await Share.share({ message: rawMessage });
    } catch (shareErr) {
      console.warn('Share sheet failed:', shareErr);
    }
  },

  initDeepLinking: () => {
    const handleUrl = async (url: string | null) => {
      if (!url) return;
      try {
        // Matches brainuse://invite/CODE or https://brainuse.onrender.com/invite/CODE
        const match = url.match(/invite\/([A-Za-z0-9]+)/i);
        if (match && match[1]) {
          const code = match[1].toUpperCase();
          const result = await get().joinWithInviteCode(code);
          set({
            lastInviteFeedback: {
              type: result.success ? 'success' : 'error',
              message: result.message,
            },
          });
        }
      } catch (err) {
        console.warn('Error handling deep link:', err);
      }
    };

    Linking.getInitialURL().then(handleUrl).catch(() => {});
    const subscription = Linking.addEventListener('url', ({ url }) => {
      handleUrl(url);
    });

    return () => {
      subscription.remove();
    };
  },
}));
