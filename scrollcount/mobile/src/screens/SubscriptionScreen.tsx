import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  ActivityIndicator,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../types';
import { AppBackground } from '../components/AppBackground';
import { Icon, type IconName } from '../components/Icon';
import { showDialog } from '../components/AppDialog';
import { useTheme, borderRadius } from '../theme/theme';
import { useSubscriptionStore } from '../store/useSubscriptionStore';
import { useAuthStore } from '../store/useAuthStore';
import { useSettingsStore } from '../store/useSettingsStore';
import ScrollCounterModule from '../native/ScrollCounterModule';

const PRO_FEATURES: Array<{ icon: IconName; title: string; desc: string }> = [
  {
    icon: 'lock',
    title: 'Auto-Close Reels Apps on Limit',
    desc: 'Automatically closes Facebook, Instagram & YouTube once your daily reels limit is crossed.',
  },
  {
    icon: 'flame',
    title: 'Unlimited Streak Protection',
    desc: 'Keep your mindful streak safe and track long-term consistency.',
  },
  {
    icon: 'insightsChart',
    title: '30-Day Deep Usage Breakdown',
    desc: 'Full per-app trends across Instagram Reels, YouTube Shorts, and Facebook Reels.',
  },
  {
    icon: 'bolt',
    title: 'Real-Time Floating Pill',
    desc: 'Live scroll counter & dynamic brain mascot synced with your daily goal.',
  },
];

const PLAN_LABELS: Record<string, string> = {
  pro_trial: '7-Day Free Trial',
  pro_monthly: 'Pro Monthly',
  pro_yearly: 'Pro Yearly',
  free: 'Free Plan',
};

export const SubscriptionScreen: React.FC = () => {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { isDark, colors } = useTheme();
  const { isAuthenticated } = useAuthStore();
  const { settings, updateSettings } = useSettingsStore();
  const {
    subscription,
    isUpdating,
    startFreeTrial,
    activatePlan,
    cancelSubscription,
  } = useSubscriptionStore();

  const [selectedPlan, setSelectedPlan] = useState<'pro_yearly' | 'pro_monthly'>('pro_yearly');

  const cardBg = isDark ? '#121212' : '#FFFFFF';
  const cardBorder = isDark ? 'rgba(255,255,255,0.10)' : '#ECE6DC';
  const textPrimary = isDark ? '#FFFFFF' : '#1E2022';
  const textSecondary = isDark ? '#9E9E9E' : '#6B7280';

  const ensureAutoBlockOn = async () => {
    if (!settings.autoBlockOnLimit) {
      await updateSettings({ autoBlockOnLimit: true });
    }
    ScrollCounterModule.setAutoBlockEnabled(true);
  };

  const handleStartTrial = async () => {
    try {
      await startFreeTrial(isAuthenticated);
      await ensureAutoBlockOn();
      showDialog({
        title: 'Pro Trial Activated',
        message: `Your 7-day free trial is live! Instagram, Facebook & YouTube will now auto-close when you cross ${settings.dailyLimitGoal} reels/day.`,
        icon: 'crown',
        tone: 'success',
        buttons: [{ text: 'Awesome', onPress: () => navigation.goBack() }],
      });
    } catch (err: any) {
      showDialog({
        title: 'Could Not Start Trial',
        message: err.message || 'Please try again.',
        icon: 'warning',
        tone: 'destructive',
      });
    }
  };

  const handleSubscribePreview = () => {
    const label = selectedPlan === 'pro_yearly' ? 'Pro Yearly (₹499/yr)' : 'Pro Monthly (₹79/mo)';
    showDialog({
      title: `Activate ${label}`,
      message:
        'Live checkout (Google Play Billing / Razorpay) activates once your store keys are linked. Activate Preview Mode now to unlock Pro and test Auto-Lock immediately?',
      icon: 'crown',
      tone: 'default',
      buttons: [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Activate Pro Preview',
          onPress: async () => {
            try {
              await activatePlan(selectedPlan, isAuthenticated);
              await ensureAutoBlockOn();
              showDialog({
                title: 'Brainuse Pro Active',
                message: `Subscribed to ${label}. Auto-Lock is armed for ${settings.dailyLimitGoal} reels/day across Facebook, Instagram & YouTube.`,
                icon: 'check',
                tone: 'success',
                buttons: [{ text: 'Done', onPress: () => navigation.goBack() }],
              });
            } catch (err: any) {
              showDialog({
                title: 'Activation Failed',
                message: err.message || 'Please try again.',
                icon: 'warning',
                tone: 'destructive',
              });
            }
          },
        },
      ],
    });
  };

  const handleCancelSubscription = () => {
    showDialog({
      title: 'Cancel Subscription',
      message:
        'Cancel your Brainuse Pro plan? Auto-closing Facebook, Instagram & YouTube when crossing your daily limit will turn off.',
      icon: 'warning',
      tone: 'destructive',
      buttons: [
        { text: 'Keep Pro', style: 'cancel' },
        {
          text: 'Cancel Plan',
          style: 'destructive',
          onPress: async () => {
            try {
              await cancelSubscription(isAuthenticated);
              showDialog({
                title: 'Subscription Canceled',
                message: 'Your account has returned to the Free plan.',
                icon: 'info',
                tone: 'default',
              });
            } catch (err: any) {
              showDialog({
                title: 'Error',
                message: err.message || 'Could not cancel subscription.',
                icon: 'warning',
                tone: 'destructive',
              });
            }
          },
        },
      ],
    });
  };

  const expiryText = subscription.expiresAt
    ? new Date(subscription.expiresAt).toLocaleDateString(undefined, {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      })
    : null;

  return (
    <AppBackground>
      <SafeAreaView style={styles.safeArea}>
        <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
          {/* Top Bar */}
          <View style={styles.topRow}>
            <TouchableOpacity
              style={[
                styles.backBtn,
                {
                  backgroundColor: isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.06)',
                  borderColor: isDark ? 'rgba(255,255,255,0.15)' : 'rgba(0,0,0,0.08)',
                },
              ]}
              onPress={() => navigation.goBack()}
              activeOpacity={0.75}
            >
              <Icon name="chevronLeft" size={18} color={textPrimary} strokeWidth={2.4} />
            </TouchableOpacity>
            <Text style={[styles.headerTitle, { color: textPrimary }]}>Brainuse Pro</Text>
            <View style={styles.discountBadge}>
              <Text style={styles.discountBadgeText}>
                {subscription.pro ? 'ACTIVE' : '70% OFF'}
              </Text>
            </View>
          </View>

          {/* Hero Card */}
          <View
            style={[
              styles.heroCard,
              {
                backgroundColor: isDark ? '#181110' : '#FFF4F1',
                borderColor: isDark ? 'rgba(250,133,114,0.32)' : 'rgba(192,80,59,0.22)',
              },
            ]}
          >
            <View
              style={[
                styles.heroCrownWrap,
                { backgroundColor: isDark ? 'rgba(250,133,114,0.16)' : '#FDE5DF' },
              ]}
            >
              <Icon name="crown" size={30} color="#FA8572" />
            </View>
            <Text style={[styles.heroTitle, { color: textPrimary }]}>
              {subscription.pro ? 'Focus Mode Unlocked' : 'Stop Mindless Scrolling Automatically'}
            </Text>
            <Text style={[styles.heroSubtitle, { color: textSecondary }]}>
              When you cross your daily reels limit, Brainuse automatically closes Instagram,
              Facebook & YouTube until tomorrow.
            </Text>
          </View>

          {/* Feature List */}
          <View style={[styles.featuresCard, { backgroundColor: cardBg, borderColor: cardBorder }]}>
            {PRO_FEATURES.map((feat, idx) => (
              <View
                key={feat.title}
                style={[
                  styles.featureRow,
                  idx < PRO_FEATURES.length - 1 && {
                    borderBottomWidth: 1,
                    borderBottomColor: cardBorder,
                    paddingBottom: 14,
                    marginBottom: 14,
                  },
                ]}
              >
                <View
                  style={[
                    styles.featureIconBox,
                    { backgroundColor: isDark ? 'rgba(250,133,114,0.14)' : '#FDECE8' },
                  ]}
                >
                  <Icon name={feat.icon} size={17} color="#FA8572" />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.featureTitle, { color: textPrimary }]}>{feat.title}</Text>
                  <Text style={[styles.featureDesc, { color: textSecondary }]}>{feat.desc}</Text>
                </View>
              </View>
            ))}
          </View>

          {subscription.pro ? (
            /* ── Active Pro Management ──────────────────────────────── */
            <View style={[styles.activePlanCard, { backgroundColor: cardBg, borderColor: cardBorder }]}>
              <View style={styles.activeHeader}>
                <View>
                  <Text style={[styles.activePlanTitle, { color: textPrimary }]}>
                    {PLAN_LABELS[subscription.planCode] || 'Brainuse Pro'}
                  </Text>
                  {expiryText ? (
                    <Text style={[styles.activeMeta, { color: textSecondary }]}>
                      Valid until {expiryText}
                    </Text>
                  ) : null}
                </View>
                <View style={styles.activeStatusPill}>
                  <View style={styles.greenDot} />
                  <Text style={styles.activeStatusText}>PRO ACTIVE</Text>
                </View>
              </View>

              <View
                style={[
                  styles.autoLockStatusBox,
                  {
                    backgroundColor: isDark ? '#191919' : '#FAF8F5',
                    borderColor: cardBorder,
                  },
                ]}
              >
                <Icon
                  name="lock"
                  size={16}
                  color={settings.autoBlockOnLimit ? '#4ADE80' : '#F59E0B'}
                  style={{ marginRight: 10 }}
                />
                <Text style={[styles.autoLockStatusText, { color: textPrimary }]}>
                  {settings.autoBlockOnLimit
                    ? `Auto-Lock armed at ${settings.dailyLimitGoal} reels/day`
                    : 'Auto-Lock is paused (enable in Settings)'}
                </Text>
              </View>

              <TouchableOpacity
                style={[styles.primaryCtaBtn, { backgroundColor: '#C0503B' }]}
                onPress={() => {
                  navigation.goBack();
                }}
                activeOpacity={0.85}
              >
                <Text style={styles.primaryCtaText}>Done</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.cancelLinkBtn}
                onPress={handleCancelSubscription}
                disabled={isUpdating}
              >
                <Text style={styles.cancelLinkText}>Cancel Subscription</Text>
              </TouchableOpacity>
            </View>
          ) : (
            /* ── Plan Selector & Trial/Subscribe CTAs ───────────────── */
            <>
              <View style={styles.plansRow}>
                {/* Yearly Plan */}
                <TouchableOpacity
                  activeOpacity={0.88}
                  onPress={() => setSelectedPlan('pro_yearly')}
                  style={[
                    styles.planCard,
                    {
                      backgroundColor: cardBg,
                      borderColor:
                        selectedPlan === 'pro_yearly'
                          ? '#FA8572'
                          : cardBorder,
                      borderWidth: selectedPlan === 'pro_yearly' ? 2 : 1,
                    },
                  ]}
                >
                  <View style={styles.bestValueBadge}>
                    <Text style={styles.bestValueText}>BEST VALUE</Text>
                  </View>
                  <Text style={[styles.planTitle, { color: textPrimary }]}>Yearly</Text>
                  <View style={styles.priceLine}>
                    <Text style={[styles.planPrice, { color: textPrimary }]}>₹499</Text>
                    <Text style={[styles.planPeriod, { color: textSecondary }]}> / yr</Text>
                  </View>
                  <Text style={[styles.planStrike, { color: textSecondary }]}>₹1,699</Text>
                  <Text style={styles.planSubHighlight}>₹42 / month</Text>
                </TouchableOpacity>

                {/* Monthly Plan */}
                <TouchableOpacity
                  activeOpacity={0.88}
                  onPress={() => setSelectedPlan('pro_monthly')}
                  style={[
                    styles.planCard,
                    {
                      backgroundColor: cardBg,
                      borderColor:
                        selectedPlan === 'pro_monthly'
                          ? '#FA8572'
                          : cardBorder,
                      borderWidth: selectedPlan === 'pro_monthly' ? 2 : 1,
                    },
                  ]}
                >
                  <Text style={[styles.planTitle, { color: textPrimary, marginTop: 18 }]}>
                    Monthly
                  </Text>
                  <View style={styles.priceLine}>
                    <Text style={[styles.planPrice, { color: textPrimary }]}>₹79</Text>
                    <Text style={[styles.planPeriod, { color: textSecondary }]}> / mo</Text>
                  </View>
                  <Text style={[styles.planStrike, { color: textSecondary }]}>₹260</Text>
                  <Text style={[styles.planSubMuted, { color: textSecondary }]}>Cancel anytime</Text>
                </TouchableOpacity>
              </View>

              {!subscription.trialUsed && (
                <TouchableOpacity
                  style={[styles.primaryCtaBtn, { backgroundColor: '#FA8572' }]}
                  onPress={handleStartTrial}
                  disabled={isUpdating}
                  activeOpacity={0.88}
                >
                  {isUpdating ? (
                    <ActivityIndicator color="#FFFFFF" />
                  ) : (
                    <Text style={styles.primaryCtaText}>Start 7-Day Free Trial</Text>
                  )}
                </TouchableOpacity>
              )}

              <TouchableOpacity
                style={[
                  styles.secondaryCtaBtn,
                  {
                    backgroundColor: subscription.trialUsed ? '#FA8572' : cardBg,
                    borderColor: subscription.trialUsed ? '#FA8572' : cardBorder,
                  },
                ]}
                onPress={handleSubscribePreview}
                disabled={isUpdating}
                activeOpacity={0.85}
              >
                <Text
                  style={[
                    styles.secondaryCtaText,
                    { color: subscription.trialUsed ? '#FFFFFF' : textPrimary },
                  ]}
                >
                  Subscribe {selectedPlan === 'pro_yearly' ? '₹499 / year' : '₹79 / month'} (Preview)
                </Text>
              </TouchableOpacity>

              <Text style={[styles.billingNote, { color: colors.textMuted }]}>
                Preview billing mode active. Play Billing / Razorpay checkout plugs directly into
                your Brainuse backend once store keys are connected.
              </Text>
            </>
          )}
        </ScrollView>
      </SafeAreaView>
    </AppBackground>
  );
};

const styles = StyleSheet.create({
  safeArea: { flex: 1 },
  container: {
    paddingHorizontal: 20,
    paddingTop: 14,
    paddingBottom: 36,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 18,
  },
  backBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  headerTitle: {
    fontSize: 19,
    fontWeight: '800',
  },
  discountBadge: {
    backgroundColor: 'rgba(250, 133, 114, 0.16)',
    borderWidth: 1,
    borderColor: 'rgba(250, 133, 114, 0.35)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: borderRadius.full,
  },
  discountBadgeText: {
    color: '#FA8572',
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.4,
  },
  heroCard: {
    borderRadius: 22,
    borderWidth: 1,
    padding: 20,
    alignItems: 'center',
    marginBottom: 16,
  },
  heroCrownWrap: {
    width: 58,
    height: 58,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  heroTitle: {
    fontSize: 21,
    fontWeight: '800',
    textAlign: 'center',
    marginBottom: 8,
  },
  heroSubtitle: {
    fontSize: 13.5,
    lineHeight: 20,
    textAlign: 'center',
  },
  featuresCard: {
    borderRadius: 20,
    borderWidth: 1,
    padding: 16,
    marginBottom: 18,
  },
  featureRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  featureIconBox: {
    width: 36,
    height: 36,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
    marginTop: 2,
  },
  featureTitle: {
    fontSize: 14.5,
    fontWeight: '700',
    marginBottom: 2,
  },
  featureDesc: {
    fontSize: 12.5,
    lineHeight: 18,
  },
  plansRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 16,
  },
  planCard: {
    flex: 1,
    borderRadius: 18,
    padding: 16,
    alignItems: 'center',
  },
  bestValueBadge: {
    backgroundColor: '#FA8572',
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: 99,
    marginBottom: 6,
  },
  bestValueText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  planTitle: {
    fontSize: 15,
    fontWeight: '700',
    marginBottom: 6,
  },
  priceLine: {
    flexDirection: 'row',
    alignItems: 'baseline',
  },
  planPrice: {
    fontSize: 24,
    fontWeight: '900',
  },
  planPeriod: {
    fontSize: 12.5,
    fontWeight: '600',
  },
  planStrike: {
    fontSize: 12,
    textDecorationLine: 'line-through',
    marginTop: 2,
  },
  planSubHighlight: {
    color: '#4ADE80',
    fontSize: 12,
    fontWeight: '700',
    marginTop: 6,
  },
  planSubMuted: {
    fontSize: 12,
    fontWeight: '500',
    marginTop: 6,
  },
  primaryCtaBtn: {
    borderRadius: 16,
    paddingVertical: 15,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  primaryCtaText: {
    color: '#FFFFFF',
    fontSize: 15.5,
    fontWeight: '800',
  },
  secondaryCtaBtn: {
    borderRadius: 16,
    paddingVertical: 14,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    marginBottom: 12,
  },
  secondaryCtaText: {
    fontSize: 14.5,
    fontWeight: '700',
  },
  billingNote: {
    fontSize: 11.5,
    textAlign: 'center',
    lineHeight: 16,
    paddingHorizontal: 8,
  },
  activePlanCard: {
    borderRadius: 20,
    borderWidth: 1,
    padding: 18,
  },
  activeHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  activePlanTitle: {
    fontSize: 17,
    fontWeight: '800',
  },
  activeMeta: {
    fontSize: 12.5,
    marginTop: 3,
  },
  activeStatusPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(74, 222, 128, 0.14)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 99,
  },
  greenDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: '#4ADE80',
    marginRight: 6,
  },
  activeStatusText: {
    color: '#4ADE80',
    fontSize: 11,
    fontWeight: '800',
  },
  autoLockStatusBox: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 13,
    borderRadius: 14,
    borderWidth: 1,
    marginBottom: 16,
  },
  autoLockStatusText: {
    fontSize: 13.5,
    fontWeight: '600',
    flex: 1,
  },
  cancelLinkBtn: {
    alignItems: 'center',
    paddingVertical: 10,
    marginTop: 4,
  },
  cancelLinkText: {
    color: '#EF4444',
    fontSize: 13.5,
    fontWeight: '600',
  },
});
