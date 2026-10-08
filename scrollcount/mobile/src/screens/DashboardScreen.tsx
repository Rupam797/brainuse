import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Switch,
  SafeAreaView,
  RefreshControl,
  Image,
} from 'react-native';
import { useStatsStore } from '../store/useStatsStore';
import { useSettingsStore } from '../store/useSettingsStore';
import { useAuthStore } from '../store/useAuthStore';
import { StatCard } from '../components/StatCard';
import ScrollCounterModule from '../native/ScrollCounterModule';
import { colors, spacing, borderRadius, fontSize, fontWeight } from '../theme/theme';
import { formatDuration } from '../utils/format';

const getBrainHealthAsset = (reels: number, limit: number) => {
  const effectiveLimit = limit > 0 ? limit : 100;
  const ratio = reels / effectiveLimit;
  if (ratio < 0.20) return { img: require('../brain_health/brain_1.png'), label: 'Optimal' };
  if (ratio < 0.40) return { img: require('../brain_health/brain_2.png'), label: 'Mild Strain' };
  if (ratio < 0.60) return { img: require('../brain_health/brain_3.png'), label: 'Fatigued' };
  if (ratio < 0.80) return { img: require('../brain_health/brain_4.png'), label: 'Exhausted' };
  if (ratio < 1.00) return { img: require('../brain_health/brain_5.png'), label: 'Critical' };
  return { img: require('../brain_health/brain_6.png'), label: 'Overloaded' };
};

export const DashboardScreen: React.FC = () => {
  const { todayStats, fetchTodayStats, startCounter, stopCounter, isTracking, updateLiveReelCount, syncWithBackend } =
    useStatsStore();
  const { settings, checkPermissions, permissions } = useSettingsStore();
  const { user } = useAuthStore();
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    fetchTodayStats();
    checkPermissions();

    // Listen to real-time reel updates from native accessibility service
    const unsubscribe = ScrollCounterModule.onReelCountChanged((event) => {
      updateLiveReelCount(event.appName, event.reelCount, event.sessionSeconds);
    });

    return () => unsubscribe();
  }, []);

  const onRefresh = async () => {
    setRefreshing(true);
    await Promise.all([fetchTodayStats(), checkPermissions(), syncWithBackend()]);
    setRefreshing(false);
  };

  const toggleTracking = async () => {
    if (isTracking) {
      await stopCounter();
    } else {
      await startCounter();
    }
  };

  const totalReels = todayStats.total.reels;
  const totalSeconds = todayStats.total.seconds;
  const dailyLimit = settings.dailyLimitGoal;
  const progressPercent = Math.min(Math.round((totalReels / dailyLimit) * 100), 100);
  const isOverLimit = totalReels >= dailyLimit;
  const brainHealth = getBrainHealthAsset(totalReels, dailyLimit);

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        contentContainerStyle={styles.container}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />
        }
      >
        {/* Top Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.greeting}>Hello, {user?.name || 'Scroller'} 👋</Text>
            <Text style={styles.dateText}>
              {new Date().toLocaleDateString('en-US', {
                weekday: 'long',
                month: 'short',
                day: 'numeric',
              })}
            </Text>
          </View>

          {/* Quick Start/Stop pill */}
          <TouchableOpacity
            style={[styles.togglePill, isTracking ? styles.togglePillActive : styles.togglePillInactive]}
            onPress={toggleTracking}
            activeOpacity={0.8}
          >
            <View
              style={[
                styles.statusIndicator,
                { backgroundColor: isTracking ? colors.success : colors.textMuted },
              ]}
            />
            <Text style={styles.togglePillText}>{isTracking ? 'Active' : 'Paused'}</Text>
          </TouchableOpacity>
        </View>

        {/* Warning if permissions not fully granted */}
        {(!permissions.accessibility || !permissions.overlay) && (
          <View style={styles.permWarning}>
            <Text style={styles.permWarningText}>
              ⚠️ Tracking requires Accessibility & Overlay permissions. Tap to fix.
            </Text>
          </View>
        )}

        {/* Main Hero Card: Today's Reel Count + Brain Health */}
        <View style={styles.heroCard}>
          <View style={styles.heroHeaderRow}>
            <View>
              <Text style={styles.heroPre}>TODAY'S TOTAL</Text>
              <View style={styles.heroRow}>
                <Text style={styles.heroCount}>{totalReels}</Text>
                <Text style={styles.heroUnit}>reels</Text>
              </View>
            </View>
            <View style={styles.heroBrainBadge}>
              <Image source={brainHealth.img} style={styles.heroBrainImg} resizeMode="contain" />
              <Text style={styles.heroBrainLabel}>{brainHealth.label}</Text>
            </View>
          </View>

          {/* Daily Limit Progress */}
          <View style={styles.progressContainer}>
            <View style={styles.progressLabels}>
              <Text style={styles.progressLabelText}>Daily Goal ({dailyLimit} max)</Text>
              <Text
                style={[
                  styles.progressPercentText,
                  isOverLimit && { color: colors.error },
                ]}
              >
                {progressPercent}%
              </Text>
            </View>
            <View style={styles.progressBarTrack}>
              <View
                style={[
                  styles.progressBarFill,
                  {
                    width: `${progressPercent}%`,
                    backgroundColor: isOverLimit ? colors.error : colors.accent,
                  },
                ]}
              />
            </View>
          </View>
        </View>

        {/* Metric Cards Row */}
        <View style={styles.statsRow}>
          <StatCard
            title="Time Scrolling"
            value={formatDuration(totalSeconds)}
            subtitle="Today's total"
            icon="clock"
            accentColor={colors.accent}
          />
          <View style={{ width: spacing.md }} />
          <StatCard
            title="Avg per Reel"
            value={totalReels > 0 ? `${Math.round(totalSeconds / totalReels)}s` : '0s'}
            subtitle="Pace"
            icon="bolt"
            accentColor={colors.primaryLight}
          />
        </View>

        {/* Per-App Breakdown */}
        <Text style={styles.sectionTitle}>App Breakdown</Text>

        {/* Instagram Card */}
        <View style={[styles.appCard, { borderLeftColor: colors.igPink }]}>
          <View style={styles.appCardHeader}>
            <View style={styles.appTitleGroup}>
              <View style={[styles.appDot, { backgroundColor: colors.igPink }]} />
              <Text style={styles.appName}>Instagram</Text>
            </View>
            <Text style={styles.appReelsCount}>{todayStats.instagram.reels} reels</Text>
          </View>
          <View style={styles.appCardFooter}>
            <Text style={styles.appTime}>
              Time: {formatDuration(todayStats.instagram.seconds)}
            </Text>
            <Text style={styles.appShare}>
              {totalReels > 0
                ? `${Math.round((todayStats.instagram.reels / totalReels) * 100)}% of total`
                : '0%'}
            </Text>
          </View>
        </View>

        {/* Facebook Card */}
        <View style={[styles.appCard, { borderLeftColor: colors.fbBlue }]}>
          <View style={styles.appCardHeader}>
            <View style={styles.appTitleGroup}>
              <View style={[styles.appDot, { backgroundColor: colors.fbBlue }]} />
              <Text style={styles.appName}>Facebook</Text>
            </View>
            <Text style={styles.appReelsCount}>{todayStats.facebook.reels} reels</Text>
          </View>
          <View style={styles.appCardFooter}>
            <Text style={styles.appTime}>
              Time: {formatDuration(todayStats.facebook.seconds)}
            </Text>
            <Text style={styles.appShare}>
              {totalReels > 0
                ? `${Math.round((todayStats.facebook.reels / totalReels) * 100)}% of total`
                : '0%'}
            </Text>
          </View>
        </View>

        {/* YouTube Shorts Card */}
        <View style={[styles.appCard, { borderLeftColor: colors.ytRed }]}>
          <View style={styles.appCardHeader}>
            <View style={styles.appTitleGroup}>
              <View style={[styles.appDot, { backgroundColor: colors.ytRed }]} />
              <Text style={styles.appName}>YouTube Shorts</Text>
            </View>
            <Text style={styles.appReelsCount}>{todayStats.youtube.reels} shorts</Text>
          </View>
          <View style={styles.appCardFooter}>
            <Text style={styles.appTime}>
              Time: {formatDuration(todayStats.youtube.seconds)}
            </Text>
            <Text style={styles.appShare}>
              {totalReels > 0
                ? `${Math.round((todayStats.youtube.reels / totalReels) * 100)}% of total`
                : '0%'}
            </Text>
          </View>
        </View>

        {/* Live Overlay Toggle Card */}
        <View style={styles.actionCard}>
          <View style={styles.actionCardInfo}>
            <Text style={styles.actionCardTitle}>Floating Counter Overlay</Text>
            <Text style={styles.actionCardSubtitle}>
              Shows real-time pill over Instagram, Facebook & YouTube Shorts
            </Text>
          </View>
          <Switch
            value={isTracking}
            onValueChange={toggleTracking}
            trackColor={{ false: colors.border, true: colors.primary }}
            thumbColor={isTracking ? colors.accent : colors.textSecondary}
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.bgDark,
  },
  container: {
    padding: spacing.md,
    paddingBottom: spacing.xxl,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
    marginTop: spacing.xs,
  },
  greeting: {
    color: colors.textPrimary,
    fontSize: fontSize.lg,
    fontWeight: fontWeight.bold,
  },
  dateText: {
    color: colors.textSecondary,
    fontSize: fontSize.xs,
    marginTop: 2,
  },
  togglePill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs + 2,
    borderRadius: borderRadius.full,
    borderWidth: 1,
  },
  togglePillActive: {
    backgroundColor: 'rgba(34, 197, 94, 0.1)',
    borderColor: colors.success,
  },
  togglePillInactive: {
    backgroundColor: colors.bgCard,
    borderColor: colors.border,
  },
  statusIndicator: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 6,
  },
  togglePillText: {
    color: colors.textPrimary,
    fontSize: fontSize.xs,
    fontWeight: fontWeight.bold,
  },
  permWarning: {
    backgroundColor: 'rgba(245, 158, 11, 0.15)',
    borderRadius: borderRadius.md,
    padding: spacing.sm + 2,
    marginBottom: spacing.md,
    borderWidth: 1,
    borderColor: colors.warning,
  },
  permWarningText: {
    color: colors.warning,
    fontSize: fontSize.xs,
    fontWeight: fontWeight.medium,
  },
  heroCard: {
    backgroundColor: colors.bgCard,
    borderRadius: borderRadius.xl,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: spacing.md,
  },
  heroPre: {
    color: colors.primaryLight,
    fontSize: fontSize.xs,
    fontWeight: fontWeight.bold,
    letterSpacing: 1.5,
  },
  heroHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  heroRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    marginVertical: spacing.xs,
  },
  heroBrainBadge: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroBrainImg: {
    width: 58,
    height: 58,
  },
  heroBrainLabel: {
    color: colors.textSecondary,
    fontSize: 10,
    fontWeight: fontWeight.medium,
    marginTop: 4,
  },
  heroCount: {
    color: colors.textPrimary,
    fontSize: 54,
    fontWeight: fontWeight.bold,
    letterSpacing: -1,
  },
  heroUnit: {
    color: colors.textSecondary,
    fontSize: fontSize.lg,
    fontWeight: fontWeight.medium,
    marginLeft: spacing.sm,
  },
  progressContainer: {
    marginTop: spacing.md,
  },
  progressLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: spacing.xs,
  },
  progressLabelText: {
    color: colors.textSecondary,
    fontSize: fontSize.xs,
  },
  progressPercentText: {
    color: colors.accent,
    fontSize: fontSize.xs,
    fontWeight: fontWeight.bold,
  },
  progressBarTrack: {
    height: 8,
    backgroundColor: colors.bgCardLight,
    borderRadius: borderRadius.full,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    borderRadius: borderRadius.full,
  },
  statsRow: {
    flexDirection: 'row',
    marginBottom: spacing.xs,
  },
  sectionTitle: {
    color: colors.textPrimary,
    fontSize: fontSize.md,
    fontWeight: fontWeight.bold,
    marginTop: spacing.sm,
    marginBottom: spacing.sm,
  },
  appCard: {
    backgroundColor: colors.bgCard,
    borderRadius: borderRadius.lg,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
    borderLeftWidth: 4,
    marginBottom: spacing.sm,
  },
  appCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.xs,
  },
  appTitleGroup: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  appDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginRight: spacing.sm,
  },
  appName: {
    color: colors.textPrimary,
    fontSize: fontSize.md,
    fontWeight: fontWeight.semibold,
  },
  appReelsCount: {
    color: colors.textPrimary,
    fontSize: fontSize.md,
    fontWeight: fontWeight.bold,
  },
  appCardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  appTime: {
    color: colors.textSecondary,
    fontSize: fontSize.xs,
  },
  appShare: {
    color: colors.accent,
    fontSize: fontSize.xs,
    fontWeight: fontWeight.medium,
  },
  actionCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: colors.bgCard,
    borderRadius: borderRadius.lg,
    padding: spacing.md,
    marginTop: spacing.sm,
    borderWidth: 1,
    borderColor: colors.border,
  },
  actionCardInfo: {
    flex: 1,
    marginRight: spacing.md,
  },
  actionCardTitle: {
    color: colors.textPrimary,
    fontSize: fontSize.sm,
    fontWeight: fontWeight.semibold,
  },
  actionCardSubtitle: {
    color: colors.textSecondary,
    fontSize: fontSize.xs,
    marginTop: 2,
  },
});
