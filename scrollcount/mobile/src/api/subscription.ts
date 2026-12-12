import client from './client';
import type { SubscriptionInfo, SubscriptionPlanCode } from '../types';

export const subscriptionApi = {
  getStatus: async (): Promise<SubscriptionInfo> => {
    const res = await client.get<SubscriptionInfo>('/subscription/status');
    return res.data;
  },

  activateTrial: async (): Promise<SubscriptionInfo> => {
    const res = await client.post<SubscriptionInfo>('/subscription/activate-trial');
    return res.data;
  },

  activatePlan: async (
    planCode: Extract<SubscriptionPlanCode, 'pro_monthly' | 'pro_yearly'>,
    provider: 'preview' | 'play_store' | 'razorpay' = 'preview',
    externalToken?: string,
  ): Promise<SubscriptionInfo> => {
    const res = await client.post<SubscriptionInfo>('/subscription/activate', {
      planCode,
      provider,
      externalToken,
    });
    return res.data;
  },

  cancelSubscription: async (): Promise<SubscriptionInfo> => {
    const res = await client.post<SubscriptionInfo>('/subscription/cancel');
    return res.data;
  },
};
