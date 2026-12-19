import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { subscriptionApi } from '../api/subscription';
import ScrollCounterModule from '../native/ScrollCounterModule';
import type { SubscriptionInfo, SubscriptionPlanCode } from '../types';

const STORAGE_KEY = '@brainuse_subscription';

const DEFAULT_SUBSCRIPTION: SubscriptionInfo = {
  planCode: 'free',
  status: 'inactive',
  pro: false,
  provider: null,
  startedAt: null,
  expiresAt: null,
  trialUsed: false,
};

const isLocallyValidPro = (info: SubscriptionInfo): boolean => {
  if (!info.pro) return false;
  if (!info.expiresAt) return true;
  return new Date(info.expiresAt).getTime() > Date.now();
};

const isServerUnavailableError = (err: any): boolean => {
  const status = err?.response?.status;
  // Network error / timeout OR older backend deploy missing /api/subscription/* (403/404/405/5xx)
  if (!err?.response) return true;
  return status === 403 || status === 404 || status === 405 || status >= 500;
};

const persistAndSyncNative = async (info: SubscriptionInfo): Promise<SubscriptionInfo> => {
  const proActive = isLocallyValidPro(info);
  const normalized: SubscriptionInfo = proActive
    ? info
    : {
        ...info,
        pro: false,
        status: info.status === 'active' || info.status === 'trialing' ? 'expired' : info.status,
      };
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(normalized));
  ScrollCounterModule.setSubscriptionActive(normalized.pro);
  return normalized;
};

interface SubscriptionState {
  subscription: SubscriptionInfo;
  isLoading: boolean;
  isUpdating: boolean;

  initSubscription: (isAuthenticated: boolean) => Promise<void>;
  refreshSubscription: (isAuthenticated: boolean) => Promise<void>;
  startFreeTrial: (isAuthenticated: boolean) => Promise<SubscriptionInfo>;
  activatePlan: (
    planCode: Extract<SubscriptionPlanCode, 'pro_monthly' | 'pro_yearly'>,
    isAuthenticated: boolean,
  ) => Promise<SubscriptionInfo>;
  cancelSubscription: (isAuthenticated: boolean) => Promise<SubscriptionInfo>;
  resetSubscriptionLocal: () => Promise<void>;
}

export const useSubscriptionStore = create<SubscriptionState>((set, get) => ({
  subscription: DEFAULT_SUBSCRIPTION,
  isLoading: true,
  isUpdating: false,

  initSubscription: async (isAuthenticated: boolean) => {
    try {
      const cached = await AsyncStorage.getItem(STORAGE_KEY);
      if (cached) {
        const parsed: SubscriptionInfo = JSON.parse(cached);
        const normalized = await persistAndSyncNative(parsed);
        set({ subscription: normalized, isLoading: false });
      } else {
        ScrollCounterModule.setSubscriptionActive(false);
        set({ subscription: DEFAULT_SUBSCRIPTION, isLoading: false });
      }
    } catch {
      ScrollCounterModule.setSubscriptionActive(false);
      set({ subscription: DEFAULT_SUBSCRIPTION, isLoading: false });
    }

    if (isAuthenticated) {
      await get().refreshSubscription(true);
    }
  },

  refreshSubscription: async (isAuthenticated: boolean) => {
    if (!isAuthenticated) return;
    try {
      const serverSub = await subscriptionApi.getStatus();
      const currentLocal = get().subscription;
      // Preserve locally active preview/trial if server has no active plan yet
      if (!serverSub.pro && currentLocal.pro) {
        return;
      }
      const normalized = await persistAndSyncNative(serverSub);
      set({ subscription: normalized });
    } catch {
      // Offline / undeployed endpoint fallback: keep locally persisted entitlement
    }
  },

  startFreeTrial: async (isAuthenticated: boolean) => {
    set({ isUpdating: true });
    try {
      const current = get().subscription;
      let updated: SubscriptionInfo | null = null;

      if (isAuthenticated) {
        try {
          updated = await subscriptionApi.activateTrial();
        } catch (apiErr: any) {
          if (!isServerUnavailableError(apiErr)) {
            throw apiErr;
          }
        }
      }

      if (!updated) {
        if (current.trialUsed) {
          throw new Error('Your 7-day free trial has already been used on this device.');
        }
        const now = new Date();
        const expires = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
        updated = {
          planCode: 'pro_trial',
          status: 'trialing',
          pro: true,
          provider: 'trial',
          startedAt: now.toISOString(),
          expiresAt: expires.toISOString(),
          trialUsed: true,
        };
      }

      const normalized = await persistAndSyncNative(updated);
      set({ subscription: normalized, isUpdating: false });
      return normalized;
    } catch (err: any) {
      set({ isUpdating: false });
      const message = err.response?.data?.message || err.message || 'Could not start free trial.';
      throw new Error(message);
    }
  },

  activatePlan: async (planCode, isAuthenticated) => {
    set({ isUpdating: true });
    try {
      const current = get().subscription;
      let updated: SubscriptionInfo | null = null;

      if (isAuthenticated) {
        try {
          updated = await subscriptionApi.activatePlan(planCode, 'preview');
        } catch (apiErr: any) {
          if (!isServerUnavailableError(apiErr)) {
            throw apiErr;
          }
        }
      }

      if (!updated) {
        const now = new Date();
        const days = planCode === 'pro_yearly' ? 365 : 30;
        const expires = new Date(now.getTime() + days * 24 * 60 * 60 * 1000);
        updated = {
          planCode,
          status: 'active',
          pro: true,
          provider: 'preview',
          startedAt: now.toISOString(),
          expiresAt: expires.toISOString(),
          trialUsed: current.trialUsed,
        };
      }

      const normalized = await persistAndSyncNative(updated);
      set({ subscription: normalized, isUpdating: false });
      return normalized;
    } catch (err: any) {
      set({ isUpdating: false });
      const message = err.response?.data?.message || err.message || 'Could not activate subscription.';
      throw new Error(message);
    }
  },

  cancelSubscription: async (isAuthenticated) => {
    set({ isUpdating: true });
    try {
      const current = get().subscription;
      let updated: SubscriptionInfo | null = null;

      if (isAuthenticated) {
        try {
          updated = await subscriptionApi.cancelSubscription();
        } catch (apiErr: any) {
          if (!isServerUnavailableError(apiErr)) {
            throw apiErr;
          }
        }
      }

      if (!updated) {
        updated = {
          ...current,
          status: 'canceled',
          pro: false,
        };
      }

      const normalized = await persistAndSyncNative(updated);
      set({ subscription: normalized, isUpdating: false });
      return normalized;
    } catch (err: any) {
      set({ isUpdating: false });
      const message = err.response?.data?.message || err.message || 'Could not cancel subscription.';
      throw new Error(message);
    }
  },

  resetSubscriptionLocal: async () => {
    await AsyncStorage.removeItem(STORAGE_KEY);
    ScrollCounterModule.setSubscriptionActive(false);
    set({ subscription: DEFAULT_SUBSCRIPTION });
  },
}));
