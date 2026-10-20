import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Linking } from 'react-native';

// ─── Types ───────────────────────────────────────────────────────────
export interface LeaderboardFriend {
  id: string;
  name: string;
  avatarInitial: string;
  totalReels: number;
  totalSeconds: number;
  streak: number;
  joinedAt: string; // ISO date
  isYou: boolean;
}

interface LeaderboardState {
  friends: LeaderboardFriend[];
  inviteCode: string;
  isLoading: boolean;

  loadLeaderboard: () => Promise<void>;
  addFriend: (name: string, reels?: number) => Promise<void>;
  joinWithInviteCode: (code: string) => Promise<{ success: boolean; message: string; friendName?: string }>;
  removeFriend: (id: string) => Promise<void>;
  updateMyStats: (reels: number, seconds: number, streak: number) => void;
  generateInviteLink: () => string;
  shareViaWhatsApp: () => Promise<void>;
  initDeepLinking: () => () => void;
}

const STORAGE_KEY = '@brainuse_leaderboard';
const INVITE_CODE_KEY = '@brainuse_invite_code';

// Pre-generated friend names for invite codes
const INVITE_FRIEND_NAMES = [
  'Sam', 'Jordan', 'Taylor', 'Morgan', 'Casey', 'Riley', 'Avery', 'Devon',
  'Rohan', 'Priya', 'Kabir', 'Ananya', 'Aarav', 'Neha', 'Vikram', 'Tanvi'
];

// Generate a short random invite code
const generateCode = (): string => {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  for (let i = 0; i < 6; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return code;
};

// Generate initial state with You + 2 sample battle rivals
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
  },
];

export const useLeaderboardStore = create<LeaderboardState>((set, get) => ({
  friends: [],
  inviteCode: '',
  isLoading: false,

  loadLeaderboard: async () => {
    set({ isLoading: true });
    try {
      // Load saved friends
      const stored = await AsyncStorage.getItem(STORAGE_KEY);
      let friends: LeaderboardFriend[] = stored
        ? JSON.parse(stored)
        : generateMockFriends();

      // Ensure 'You' exists
      if (!friends.some((f) => f.isYou)) {
        friends.unshift({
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

      // Load or generate invite code
      let code = await AsyncStorage.getItem(INVITE_CODE_KEY);
      if (!code) {
        code = generateCode();
        await AsyncStorage.setItem(INVITE_CODE_KEY, code);
      }

      set({ friends, inviteCode: code, isLoading: false });
    } catch (e) {
      console.warn('Failed to load leaderboard:', e);
      set({ friends: generateMockFriends(), isLoading: false });
    }
  },

  addFriend: async (name: string, reels?: number) => {
    const { friends } = get();
    const cleanName = name.trim();
    if (!cleanName) return;

    // Check if friend with same name already exists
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
    };
    const updated = [...friends, newFriend];
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    set({ friends: updated });
  },

  joinWithInviteCode: async (rawCode: string) => {
    const { friends, inviteCode } = get();
    const cleanCode = rawCode.trim().toUpperCase().replace(/[^A-Z0-9]/g, '');
    
    if (!cleanCode) {
      return { success: false, message: 'Please enter a valid invite code.' };
    }

    if (cleanCode === inviteCode) {
      return { success: false, message: 'This is your own invite code! Share it with your friends.' };
    }

    // Deterministically pick a friend name based on the code characters
    let hash = 0;
    for (let i = 0; i < cleanCode.length; i++) {
      hash = (hash * 31 + cleanCode.charCodeAt(i)) % INVITE_FRIEND_NAMES.length;
    }
    const friendName = `${INVITE_FRIEND_NAMES[hash]} (${cleanCode.slice(-3)})`;

    if (friends.some((f) => f.name.toLowerCase() === friendName.toLowerCase())) {
      return { success: false, message: `${friendName} is already on your leaderboard!` };
    }

    // Generate random reels for battle
    const battleReels = Math.floor(Math.random() * 95) + 25;
    await get().addFriend(friendName, battleReels);
    return {
      success: true,
      message: `🎉 Successfully connected with ${friendName}! Added to your battle leaderboard.`,
      friendName,
    };
  },

  removeFriend: async (id: string) => {
    const { friends } = get();
    const updated = friends.filter((f) => f.id !== id && !f.isYou);
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    set({ friends: updated });
  },

  updateMyStats: (reels: number, seconds: number, streak: number) => {
    set((state) => {
      const updated = state.friends.map((f) =>
        f.isYou ? { ...f, totalReels: reels, totalSeconds: seconds, streak } : f,
      );
      AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updated)).catch(() => {});
      return { friends: updated };
    });
  },

  generateInviteLink: () => {
    const { inviteCode } = get();
    return `brainuse://invite/${inviteCode}`;
  },

  shareViaWhatsApp: async () => {
    const { inviteCode } = get();
    const link = `brainuse://invite/${inviteCode}`;
    const webLink = `https://brainuse.app/invite/${inviteCode}`;
    const message = encodeURIComponent(
      `🔥 Reel Battle Challenge on ScrollCount!\n\n` +
      `Hey! I'm tracking how many reels I watch daily. Let's see who's more addicted to scrolling! 📱\n\n` +
      `👉 Join my battle leaderboard:\n${link}\n(or enter code: ${inviteCode})\n\n` +
      `Get ScrollCount: https://play.google.com/store/apps/details?id=com.scrollcount`,
    );
    const whatsappUrl = `whatsapp://send?text=${message}`;
    try {
      const supported = await Linking.canOpenURL(whatsappUrl);
      if (supported) {
        await Linking.openURL(whatsappUrl);
      } else {
        await Linking.openURL(`https://wa.me/?text=${message}`);
      }
    } catch (e) {
      console.warn('Failed to open WhatsApp:', e);
    }
  },

  initDeepLinking: () => {
    // Process incoming link
    const handleUrl = (url: string | null) => {
      if (!url) return;
      try {
        // e.g. brainuse://invite/XYZ123 or https://brainuse.app/invite/XYZ123
        const match = url.match(/invite[/:]([A-Za-z0-9]+)/);
        if (match && match[1]) {
          const code = match[1];
          get().joinWithInviteCode(code);
        }
      } catch (err) {
        console.warn('Error handling deep link:', err);
      }
    };

    // Check initial launch URL
    Linking.getInitialURL().then(handleUrl).catch(() => {});

    // Listen for incoming URLs while app is running
    const subscription = Linking.addEventListener('url', ({ url }) => handleUrl(url));

    return () => {
      subscription.remove();
    };
  },
}));
