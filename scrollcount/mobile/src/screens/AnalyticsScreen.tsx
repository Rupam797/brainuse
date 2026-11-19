import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  ActivityIndicator,
  Dimensions,
} from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { useStatsStore } from '../store/useStatsStore';
import { useSettingsStore } from '../store/useSettingsStore';
import { ChartCard } from '../components/ChartCard';
import { AppBackground } from '../components/AppBackground';
import { Icon } from '../components/Icon';
import { colors as staticColors, useTheme, spacing, borderRadius, fontSize, fontWeight } from '../theme/theme';
import { formatDuration, formatDateShort, daysAgo, getTodayStr } from '../utils/format';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

// ── Helpers ─────────────────────────────────────────────────────────
const formatTimeCompact = (sec: number): string => {
  if (sec === 0) return '0s';
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  const s = sec % 60;
  if (h > 0) return m > 0 ? `${h}h ${m}m` : `${h}h`;
  if (m > 0) return s > 0 ? `${m}m ${s}s` : `${m}m`;
  return `${s}s`;
};

type RangeOption = 'day' | 'week' | 'month';

// ═══════════════════════════════════════════════════════════════════
//  ANALYTICS SCREEN — Redesigned with per-app breakdown
// ═══════════════════════════════════════════════════════════════════
export const AnalyticsScreen: React.FC = () => {
  const { colors, isDark } = useTheme();
  const { streaks, rangeStats, fetchSummary, fetchStreaks, fetchRangeStats, isLoading } =
    useStatsStore();
  const { settings } = useSettingsStore();
  const [selectedRange, setSelectedRange] = useState<RangeOption>('week');

  const dailyGoal = settings.dailyLimitGoal || 100;

  useEffect(() => {
    fetchSummary(selectedRange);
    fetchStreaks();
    const days = selectedRange === 'day' ? 1 : selectedRange === 'week' ? 7 : 30;
    fetchRangeStats(daysAgo(days - 1), getTodayStr());
  }, [selectedRange]);

  // ── Chart Data ──────────────────────────────────────────────────
  const barChartData = rangeStats.map((stat) => ({
    value: stat.reelsCount,
    label: formatDateShort(stat.date),
    topLabelComponent: () => (
      <Text style={{ color: colors.textSecondary, fontSize: 9 }}>{stat.reelsCount}</Text>
    ),
  }));

  const lineChartData = rangeStats.map((stat) => ({
    value: Math.round(stat.secondsSpent / 60),
    dataPointText: `${Math.round(stat.secondsSpent / 60)}m`,
    label: formatDateShort(stat.date),
  }));

  // ── Per-App Aggregation ─────────────────────────────────────────
  let igReels = 0, igSeconds = 0;
  let ytReels = 0, ytSeconds = 0;
  let fbReels = 0, fbSeconds = 0;

  rangeStats.forEach((s) => {
    const app = s.appName.toLowerCase();
    if (app.includes('instagram')) { igReels += s.reelsCount; igSeconds += s.secondsSpent; }
    else if (app.includes('youtube'))  { ytReels += s.reelsCount; ytSeconds += s.secondsSpent; }
    else if (app.includes('facebook')) { fbReels += s.reelsCount; fbSeconds += s.secondsSpent; }
  });

  const totalReelsInRange = igReels + ytReels + fbReels;
  const totalSecondsInRange = igSeconds + ytSeconds + fbSeconds;
  const avgReelsPerDay = rangeStats.length > 0
    ? Math.round(totalReelsInRange / (new Set(rangeStats.map(s => s.date)).size || 1))
    : 0;

  // Sort by most used
  const appBreakdown = [
    {
      name: 'Instagram',
      icon: 'instagramFavicon' as const,
      color: colors.igPink,
      bgTint: `${colors.igPink}14`,
      reels: igReels,
      seconds: igSeconds,
      percent: totalReelsInRange > 0 ? Math.round((igReels / totalReelsInRange) * 100) : 0,
    },
    {
      name: 'YouTube',
      icon: 'youtubeFavicon' as const,
      color: colors.ytRed,
      bgTint: `${colors.ytRed}14`,
      reels: ytReels,
      seconds: ytSeconds,
      percent: totalReelsInRange > 0 ? Math.round((ytReels / totalReelsInRange) * 100) : 0,
    },
    {
      name: 'Facebook',
      icon: 'facebookFavicon' as const,
      color: colors.fbBlue,
      bgTint: `${colors.fbBlue}14`,
      reels: fbReels,
      seconds: fbSeconds,
      percent: totalReelsInRange > 0 ? Math.round((fbReels / totalReelsInRange) * 100) : 0,
    },
  ].sort((a, b) => b.reels - a.reels);

  // Most used for insights
  const mostUsed = appBreakdown[0];

  // Ring progress
  const daysInRange = selectedRange === 'day' ? 1 : selectedRange === 'week' ? 7 : 30;
  const rangeGoal = dailyGoal * daysInRange;
  const ringProgress = rangeGoal > 0 ? Math.min(totalReelsInRange / rangeGoal, 1) : 0;
  const ringSize = 100;
  const ringStroke = 7;
  const ringRadius = (ringSize - ringStroke) / 2;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringOffset = ringCircumference * (1 - ringProgress);

  // Ring color based on usage
  const ringColor = ringProgress < 0.5
    ? colors.success
    : ringProgress < 0.8
    ? colors.warning
    : colors.c1;

  return (
    <AppBackground>
      <SafeAreaView style={s.safeArea}>
        <ScrollView contentContainerStyle={s.container} showsVerticalScrollIndicator={false}>

          {/* ── Header ───────────────────────────────────── */}
          <View style={s.header}>
            <Text style={[s.title, { color: colors.textPrimary }]}>Usage Analytics</Text>
            <Text style={[s.subtitle, { color: colors.textSecondary }]}>
              Detailed view of your scrolling habits
            </Text>
          </View>

          {/* ── Range Selector ────────────────────────────── */}
          <View
            style={[
              s.rangeSelector,
              {
                backgroundColor: isDark ? 'rgba(255,255,255,0.08)' : '#F5F3EF',
                borderColor: isDark ? 'rgba(255,255,255,0.14)' : '#E8E5DF',
              },
            ]}
          >
            {(['day', 'week', 'month'] as RangeOption[]).map((r) => (
              <TouchableOpacity
                key={r}
                style={[
                  s.rangeTab,
                  selectedRange === r && [
                    s.rangeTabActive,
                    { backgroundColor: isDark ? colors.c1 : '#FFFFFF' },
                  ],
                ]}
                onPress={() => setSelectedRange(r)}
              >
                <Text
                  style={[
                    s.rangeTabText,
                    {
                      color:
                        selectedRange === r
                          ? isDark ? '#FFFFFF' : colors.c1
                          : colors.textSecondary,
                    },
                  ]}
                >
                  {r === 'day' ? 'Today' : r === 'week' ? 'Past 7 Days' : 'Past 30 Days'}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {isLoading ? (
            <View style={s.loadingContainer}>
              <ActivityIndicator size="large" color={colors.primary} />
            </View>
          ) : (
            <>
              {/* ═══════════════════════════════════════════ */}
              {/* SECTION 1: Summary Hero Card               */}
              {/* ═══════════════════════════════════════════ */}
              <View
                style={[
                  s.summaryCard,
                  {
                    backgroundColor: colors.card,
                    borderColor: colors.borderCard,
                  },
                ]}
              >
                <View style={s.summaryRow}>
                  {/* Circular Progress Ring */}
                  <View style={s.ringWrapper}>
                    <Svg width={ringSize} height={ringSize}>
                      {/* Track */}
                      <Circle
                        cx={ringSize / 2}
                        cy={ringSize / 2}
                        r={ringRadius}
                        stroke={isDark ? 'rgba(255,255,255,0.08)' : '#F0ECE4'}
                        strokeWidth={ringStroke}
                        fill="none"
                      />
                      {/* Fill */}
                      <Circle
                        cx={ringSize / 2}
                        cy={ringSize / 2}
                        r={ringRadius}
                        stroke={ringColor}
                        strokeWidth={ringStroke}
                        fill="none"
                        strokeDasharray={`${ringCircumference}`}
                        strokeDashoffset={ringOffset}
                        strokeLinecap="round"
                        rotation="-90"
                        origin={`${ringSize / 2}, ${ringSize / 2}`}
                      />
                    </Svg>
                    {/* Inner Label */}
                    <View style={s.ringInner}>
                      <Text style={[s.ringNumber, { color: colors.textPrimary }]}>
                        {totalReelsInRange}
                      </Text>
                      <Text style={[s.ringLabel, { color: colors.textSecondary }]}>reels</Text>
                    </View>
                  </View>

                  {/* Quick Stats Column */}
                  <View style={s.summaryStatsCol}>
                    <View style={s.summaryStatRow}>
                      <View
                        style={[
                          s.summaryStatIcon,
                          { backgroundColor: isDark ? 'rgba(255,255,255,0.08)' : '#FFF4EC' },
                        ]}
                      >
                        <Text style={{ fontSize: 14 }}>⏱</Text>
                      </View>
                      <View style={s.summaryStatText}>
                        <Text style={[s.summaryStatValue, { color: colors.textPrimary }]}>
                          {formatDuration(totalSecondsInRange)}
                        </Text>
                        <Text style={[s.summaryStatLabel, { color: colors.textSecondary }]}>
                          total time
                        </Text>
                      </View>
                    </View>

                    <View style={s.summaryStatRow}>
                      <View
                        style={[
                          s.summaryStatIcon,
                          { backgroundColor: isDark ? 'rgba(255,255,255,0.08)' : '#EBF5ED' },
                        ]}
                      >
                        <Text style={{ fontSize: 14 }}>📊</Text>
                      </View>
                      <View style={s.summaryStatText}>
                        <Text style={[s.summaryStatValue, { color: colors.textPrimary }]}>
                          {avgReelsPerDay}
                        </Text>
                        <Text style={[s.summaryStatLabel, { color: colors.textSecondary }]}>
                          reels/day avg
                        </Text>
                      </View>
                    </View>

                    <View style={s.summaryStatRow}>
                      <View
                        style={[
                          s.summaryStatIcon,
                          { backgroundColor: isDark ? 'rgba(255,255,255,0.08)' : '#FBEBE6' },
                        ]}
                      >
                        <Text style={{ fontSize: 14 }}>🔥</Text>
                      </View>
                      <View style={s.summaryStatText}>
                        <Text style={[s.summaryStatValue, { color: colors.textPrimary }]}>
                          {streaks?.currentStreak || 0}d
                        </Text>
                        <Text style={[s.summaryStatLabel, { color: colors.textSecondary }]}>
                          active streak
                        </Text>
                      </View>
                    </View>
                  </View>
                </View>

                {/* Goal Progress Label */}
                <View
                  style={[
                    s.goalRow,
                    {
                      backgroundColor: isDark ? 'rgba(255,255,255,0.05)' : '#FAF8F5',
                      borderColor: isDark ? 'rgba(255,255,255,0.08)' : '#F0ECE4',
                    },
                  ]}
                >
                  <Text style={[s.goalText, { color: colors.textSecondary }]}>
                    {Math.round(ringProgress * 100)}% of{' '}
                    {selectedRange === 'day' ? 'daily' : selectedRange === 'week' ? 'weekly' : 'monthly'}{' '}
                    goal ({rangeGoal} reels)
                  </Text>
                </View>
              </View>

              {/* ═══════════════════════════════════════════ */}
              {/* SECTION 2: Per-App Breakdown               */}
              {/* ═══════════════════════════════════════════ */}
              <View style={s.sectionHeader}>
                <Icon name="chart" size={16} color={colors.c1} strokeWidth={2.4} />
                <Text style={[s.sectionTitle, { color: colors.textPrimary }]}>App Breakdown</Text>
              </View>

              {appBreakdown.map((app) => (
                <View
                  key={app.name}
                  style={[
                    s.appCard,
                    {
                      backgroundColor: colors.card,
                      borderColor: colors.borderCard,
                      borderLeftColor: app.color,
                    },
                  ]}
                >
                  {/* Header: Icon + Name | Reels Count */}
                  <View style={s.appCardTop}>
                    <View style={s.appCardLeft}>
                      <View style={[s.appIconBox, { backgroundColor: app.bgTint }]}>
                        <Icon name={app.icon} size={22} />
                      </View>
                      <Text style={[s.appCardName, { color: colors.textPrimary }]}>
                        {app.name}
                      </Text>
                    </View>
                    <View style={s.appCardRight}>
                      <Text style={[s.appCardCount, { color: colors.textPrimary }]}>
                        {app.reels}
                      </Text>
                      <Text style={[s.appCardCountUnit, { color: colors.textSecondary }]}>
                        reels
                      </Text>
                    </View>
                  </View>

                  {/* Meta Row: Time + Percentage */}
                  <View style={s.appCardMeta}>
                    <Text style={[s.appCardMetaText, { color: colors.textSecondary }]}>
                      {formatTimeCompact(app.seconds)} spent
                    </Text>
                    <View style={[s.dotSeparator, { backgroundColor: colors.textMuted }]} />
                    <Text style={[s.appCardPercentText, { color: app.color }]}>
                      {app.percent}% of total
                    </Text>
                  </View>

                  {/* Progress Bar */}
                  <View
                    style={[
                      s.progressTrack,
                      { backgroundColor: isDark ? 'rgba(255,255,255,0.06)' : '#F5F3EF' },
                    ]}
                  >
                    <View
                      style={[
                        s.progressFill,
                        {
                          width: `${Math.max(app.percent, 2)}%`,
                          backgroundColor: app.color,
                        },
                      ]}
                    />
                  </View>
                </View>
              ))}

              {/* ═══════════════════════════════════════════ */}
              {/* SECTION 3: Streaks & Stats                 */}
              {/* ═══════════════════════════════════════════ */}
              <View style={s.sectionHeader}>
                <Icon name="flame" size={16} color={colors.c2} strokeWidth={2.4} />
                <Text style={[s.sectionTitle, { color: colors.textPrimary }]}>
                  Streaks & Highlights
                </Text>
              </View>

              <View style={s.statsGrid}>
                {/* Row 1 */}
                <View style={s.statsRow}>
                  <View
                    style={[
                      s.statMiniCard,
                      {
                        backgroundColor: colors.card,
                        borderColor: colors.borderCard,
                      },
                    ]}
                  >
                    <View style={[s.statMiniIconBox, { backgroundColor: `${colors.c2}18` }]}>
                      <Icon name="flame" size={18} color={colors.c2} strokeWidth={2.2} />
                    </View>
                    <Text style={[s.statMiniValue, { color: colors.textPrimary }]}>
                      {streaks?.currentStreak || 0}d
                    </Text>
                    <Text style={[s.statMiniLabel, { color: colors.textSecondary }]}>
                      Current Streak
                    </Text>
                  </View>

                  <View
                    style={[
                      s.statMiniCard,
                      {
                        backgroundColor: colors.card,
                        borderColor: colors.borderCard,
                      },
                    ]}
                  >
                    <View style={[s.statMiniIconBox, { backgroundColor: `${colors.c4}18` }]}>
                      <Icon name="trophy" size={18} color={colors.c4} strokeWidth={2.2} />
                    </View>
                    <Text style={[s.statMiniValue, { color: colors.textPrimary }]}>
                      {streaks?.longestStreak || 0}d
                    </Text>
                    <Text style={[s.statMiniLabel, { color: colors.textSecondary }]}>
                      Best Streak
                    </Text>
                  </View>
                </View>

                {/* Row 2 */}
                <View style={s.statsRow}>
                  <View
                    style={[
                      s.statMiniCard,
                      {
                        backgroundColor: colors.card,
                        borderColor: colors.borderCard,
                      },
                    ]}
                  >
                    <View style={[s.statMiniIconBox, { backgroundColor: `${colors.c3}18` }]}>
                      <Icon name="chart" size={18} color={colors.c3} strokeWidth={2.2} />
                    </View>
                    <Text style={[s.statMiniValue, { color: colors.textPrimary }]}>
                      {avgReelsPerDay}
                    </Text>
                    <Text style={[s.statMiniLabel, { color: colors.textSecondary }]}>
                      Avg Reels / Day
                    </Text>
                  </View>

                  <View
                    style={[
                      s.statMiniCard,
                      {
                        backgroundColor: colors.card,
                        borderColor: colors.borderCard,
                      },
                    ]}
                  >
                    <View style={[s.statMiniIconBox, { backgroundColor: `${colors.success}18` }]}>
                      <Icon name="bolt" size={18} color={colors.success} strokeWidth={2.2} />
                    </View>
                    <Text style={[s.statMiniValue, { color: colors.textPrimary }]}>
                      {streaks?.totalActiveDays || 0}
                    </Text>
                    <Text style={[s.statMiniLabel, { color: colors.textSecondary }]}>
                      Active Days
                    </Text>
                  </View>
                </View>
              </View>

              {/* ═══════════════════════════════════════════ */}
              {/* SECTION 4: Trend Charts                    */}
              {/* ═══════════════════════════════════════════ */}
              <View style={s.sectionHeader}>
                <Icon name="chart" size={16} color={colors.c3} strokeWidth={2.4} />
                <Text style={[s.sectionTitle, { color: colors.textPrimary }]}>Trends</Text>
              </View>

              <ChartCard
                title="Reels Watched"
                subtitle={`Total: ${totalReelsInRange} reels in this period`}
                type="bar"
                data={barChartData}
              />
              <ChartCard
                title="Time Spent (Minutes)"
                subtitle={`Total: ${formatDuration(totalSecondsInRange)}`}
                type="line"
                data={lineChartData}
                isSeconds
              />

              {/* ═══════════════════════════════════════════ */}
              {/* SECTION 5: Performance Insights            */}
              {/* ═══════════════════════════════════════════ */}
              <View
                style={[
                  s.insightsCard,
                  {
                    backgroundColor: colors.card,
                    borderColor: colors.borderCard,
                  },
                ]}
              >
                <View style={s.insightsHeader}>
                  <View
                    style={[
                      s.insightsIconBox,
                      { backgroundColor: isDark ? 'rgba(192,80,59,0.15)' : '#FBEBE6' },
                    ]}
                  >
                    <Icon name="bolt" size={14} color={colors.c1} strokeWidth={2.4} />
                  </View>
                  <Text style={[s.insightsTitle, { color: colors.c1 }]}>
                    Performance Insights
                  </Text>
                </View>

                <View style={s.insightsList}>
                  <View style={s.insightItem}>
                    <View style={[s.insightBullet, { backgroundColor: colors.c1 }]} />
                    <Text style={[s.insightText, { color: colors.textSecondary }]}>
                      You average{' '}
                      <Text style={[s.insightBold, { color: colors.textPrimary }]}>
                        {avgReelsPerDay} reels
                      </Text>{' '}
                      per day in this timeframe.
                    </Text>
                  </View>

                  <View style={s.insightItem}>
                    <View style={[s.insightBullet, { backgroundColor: mostUsed.color }]} />
                    <Text style={[s.insightText, { color: colors.textSecondary }]}>
                      <Text style={[s.insightBold, { color: colors.textPrimary }]}>
                        {mostUsed.name}
                      </Text>{' '}
                      accounts for{' '}
                      <Text style={[s.insightBold, { color: mostUsed.color }]}>
                        {mostUsed.percent}%
                      </Text>{' '}
                      of your total video consumption.
                    </Text>
                  </View>

                  <View style={s.insightItem}>
                    <View style={[s.insightBullet, { backgroundColor: colors.success }]} />
                    <Text style={[s.insightText, { color: colors.textSecondary }]}>
                      Active tracking across{' '}
                      <Text style={[s.insightBold, { color: colors.textPrimary }]}>
                        {streaks?.totalActiveDays || 0} days
                      </Text>{' '}
                      recorded on this device.
                    </Text>
                  </View>

                  {totalSecondsInRange > 0 && (
                    <View style={s.insightItem}>
                      <View style={[s.insightBullet, { backgroundColor: colors.warning }]} />
                      <Text style={[s.insightText, { color: colors.textSecondary }]}>
                        You spent{' '}
                        <Text style={[s.insightBold, { color: colors.textPrimary }]}>
                          {formatDuration(totalSecondsInRange)}
                        </Text>{' '}
                        on short-form videos this period.
                      </Text>
                    </View>
                  )}
                </View>
              </View>
            </>
          )}
        </ScrollView>
      </SafeAreaView>
    </AppBackground>
  );
};

// ═══════════════════════════════════════════════════════════════════
//  STYLES
// ═══════════════════════════════════════════════════════════════════
const s = StyleSheet.create({
  safeArea: { flex: 1 },
  container: { padding: spacing.md, paddingBottom: spacing.xxl + 20 },

  // ── Header ────────────────────────────────────────────────────
  header: { marginVertical: spacing.sm },
  title: {
    fontSize: fontSize.xxl,
    fontWeight: fontWeight.bold,
    textShadowColor: 'rgba(0,0,0,0.08)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  subtitle: {
    fontSize: fontSize.sm,
    marginTop: 2,
    fontWeight: fontWeight.medium,
  },

  // ── Range Selector ────────────────────────────────────────────
  rangeSelector: {
    flexDirection: 'row',
    borderRadius: borderRadius.md,
    padding: 4,
    marginVertical: spacing.md,
    borderWidth: 1,
  },
  rangeTab: {
    flex: 1,
    paddingVertical: spacing.sm,
    alignItems: 'center',
    borderRadius: borderRadius.sm,
  },
  rangeTabActive: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
  },
  rangeTabText: {
    fontSize: fontSize.xs,
    fontWeight: fontWeight.bold,
  },

  // ── Loading ───────────────────────────────────────────────────
  loadingContainer: { height: 300, justifyContent: 'center', alignItems: 'center' },

  // ── Summary Hero Card ─────────────────────────────────────────
  summaryCard: {
    borderRadius: 20,
    padding: spacing.md,
    borderWidth: 1,
    marginBottom: spacing.md,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 10,
    elevation: 3,
  },
  summaryRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  ringWrapper: {
    width: 100,
    height: 100,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
  },
  ringInner: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
  },
  ringNumber: {
    fontSize: 26,
    fontWeight: '900',
    lineHeight: 30,
  },
  ringLabel: {
    fontSize: 10,
    fontWeight: '600',
    marginTop: -2,
  },

  summaryStatsCol: {
    flex: 1,
    gap: 10,
  },
  summaryStatRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  summaryStatIcon: {
    width: 32,
    height: 32,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  summaryStatText: {},
  summaryStatValue: {
    fontSize: 14,
    fontWeight: '800',
  },
  summaryStatLabel: {
    fontSize: 10,
    fontWeight: '500',
    marginTop: -1,
  },

  goalRow: {
    marginTop: 14,
    borderRadius: 10,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderWidth: 1,
    alignItems: 'center',
  },
  goalText: {
    fontSize: 11,
    fontWeight: '600',
  },

  // ── Section Headers ───────────────────────────────────────────
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    marginTop: spacing.md,
    marginBottom: spacing.sm,
  },
  sectionTitle: {
    fontSize: fontSize.md,
    fontWeight: fontWeight.bold,
    letterSpacing: 0.2,
  },

  // ── App Breakdown Cards ───────────────────────────────────────
  appCard: {
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderLeftWidth: 4,
    marginBottom: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 2,
  },
  appCardTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  appCardLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  appIconBox: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  appCardName: {
    fontSize: 15,
    fontWeight: '700',
  },
  appCardRight: {
    alignItems: 'flex-end',
  },
  appCardCount: {
    fontSize: 24,
    fontWeight: '900',
    lineHeight: 28,
  },
  appCardCountUnit: {
    fontSize: 10,
    fontWeight: '600',
    marginTop: -2,
  },
  appCardMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 10,
  },
  appCardMetaText: {
    fontSize: 12,
    fontWeight: '500',
  },
  dotSeparator: {
    width: 3,
    height: 3,
    borderRadius: 1.5,
  },
  appCardPercentText: {
    fontSize: 12,
    fontWeight: '700',
  },
  progressTrack: {
    height: 5,
    borderRadius: 3,
    overflow: 'hidden',
  },
  progressFill: {
    height: 5,
    borderRadius: 3,
  },

  // ── Stats Grid ────────────────────────────────────────────────
  statsGrid: {
    gap: 10,
    marginBottom: spacing.xs,
  },
  statsRow: {
    flexDirection: 'row',
    gap: 10,
  },
  statMiniCard: {
    flex: 1,
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 2,
  },
  statMiniIconBox: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  statMiniValue: {
    fontSize: 22,
    fontWeight: '900',
    marginBottom: 2,
  },
  statMiniLabel: {
    fontSize: 11,
    fontWeight: '600',
    textAlign: 'center',
  },

  // ── Insights Card ─────────────────────────────────────────────
  insightsCard: {
    borderRadius: 18,
    padding: spacing.md,
    borderWidth: 1,
    marginTop: spacing.xs,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 2,
  },
  insightsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 14,
  },
  insightsIconBox: {
    width: 28,
    height: 28,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  insightsTitle: {
    fontSize: fontSize.sm,
    fontWeight: fontWeight.bold,
    letterSpacing: 0.2,
  },
  insightsList: {
    gap: 12,
  },
  insightItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
  },
  insightBullet: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginTop: 6,
  },
  insightText: {
    flex: 1,
    fontSize: 12.5,
    lineHeight: 18,
  },
  insightBold: {
    fontWeight: '700',
  },
});
