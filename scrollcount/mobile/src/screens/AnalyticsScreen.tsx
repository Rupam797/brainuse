import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  ActivityIndicator,
} from 'react-native';
import { useStatsStore } from '../store/useStatsStore';
import { ChartCard } from '../components/ChartCard';
import { StatCard } from '../components/StatCard';
import { AppBackground } from '../components/AppBackground';
import { Icon } from '../components/Icon';
import { colors, useTheme, spacing, borderRadius, fontSize, fontWeight } from '../theme/theme';
import { formatDuration, formatDateShort, daysAgo, getTodayStr } from '../utils/format';

type RangeOption = 'day' | 'week' | 'month';

export const AnalyticsScreen: React.FC = () => {
  const { colors, isDark } = useTheme();
  const { streaks, rangeStats, fetchSummary, fetchStreaks, fetchRangeStats, isLoading } =
    useStatsStore();
  const [selectedRange, setSelectedRange] = useState<RangeOption>('week');

  useEffect(() => {
    fetchSummary(selectedRange);
    fetchStreaks();

    const days = selectedRange === 'day' ? 1 : selectedRange === 'week' ? 7 : 30;
    fetchRangeStats(daysAgo(days - 1), getTodayStr());
  }, [selectedRange]);

  // Prepare chart data from rangeStats
  const barChartData = rangeStats.map((stat) => ({
    value: stat.reelsCount,
    label: formatDateShort(stat.date),
    topLabelComponent: () => (
      <Text style={{ color: colors.textSecondary, fontSize: 9 }}>{stat.reelsCount}</Text>
    ),
  }));

  const lineChartData = rangeStats.map((stat) => ({
    value: Math.round(stat.secondsSpent / 60), // minutes
    dataPointText: `${Math.round(stat.secondsSpent / 60)}m`,
    label: formatDateShort(stat.date),
  }));

  // Calculations
  const totalReelsInRange = rangeStats.reduce((sum, item) => sum + item.reelsCount, 0);
  const totalSecondsInRange = rangeStats.reduce((sum, item) => sum + item.secondsSpent, 0);
  const avgReelsPerDay =
    rangeStats.length > 0 ? Math.round(totalReelsInRange / rangeStats.length) : 0;

  // Determine most-used app
  let igTotal = 0;
  let fbTotal = 0;
  let ytTotal = 0;
  rangeStats.forEach((s) => {
    if (s.appName.toLowerCase().includes('instagram')) igTotal += s.reelsCount;
    else if (s.appName.toLowerCase().includes('facebook')) fbTotal += s.reelsCount;
    else if (s.appName.toLowerCase().includes('youtube')) ytTotal += s.reelsCount;
  });

  let mostUsedApp = 'Instagram';
  let mostUsedCount = igTotal;
  let mostUsedColor = colors.igPink;

  if (fbTotal > mostUsedCount) {
    mostUsedApp = 'Facebook';
    mostUsedCount = fbTotal;
    mostUsedColor = colors.fbBlue;
  }
  if (ytTotal > mostUsedCount) {
    mostUsedApp = 'YouTube';
    mostUsedCount = ytTotal;
    mostUsedColor = colors.ytRed;
  }

  return (
    <AppBackground>
      <SafeAreaView style={styles.safeArea}>
        <ScrollView contentContainerStyle={styles.container}>
          {/* Header */}
          <View style={styles.header}>
            <Text style={[styles.title, { color: colors.textPrimary }]}>Usage Analytics</Text>
            <Text style={[styles.subtitle, { color: colors.textSecondary }]}>Detailed view of your scrolling habits</Text>
          </View>

          {/* Range Selector */}
          <View
            style={[
              styles.rangeSelector,
              {
                backgroundColor: isDark ? 'rgba(255, 255, 255, 0.08)' : '#F5F3EF',
                borderColor: isDark ? 'rgba(255, 255, 255, 0.14)' : '#E8E5DF',
              },
            ]}
          >
            {(['day', 'week', 'month'] as RangeOption[]).map((r) => (
              <TouchableOpacity
                key={r}
                style={[
                  styles.rangeTab,
                  selectedRange === r && [
                    styles.rangeTabActive,
                    { backgroundColor: isDark ? colors.c1 : '#FFFFFF' },
                  ],
                ]}
                onPress={() => setSelectedRange(r)}
              >
                <Text
                  style={[
                    styles.rangeTabText,
                    { color: selectedRange === r ? (isDark ? '#FFFFFF' : colors.c1) : colors.textSecondary },
                  ]}
                >
                  {r === 'day' ? 'Today' : r === 'week' ? 'Past 7 Days' : 'Past 30 Days'}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {isLoading ? (
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="large" color={colors.primary} />
            </View>
          ) : (
            <>
              {/* Streak & Highlights Cards */}
              <View style={styles.statsGrid}>
                <View style={styles.statRow}>
                  <StatCard
                    title="Current Streak"
                    value={`${streaks?.currentStreak || 0}d`}
                    subtitle="Active tracking"
                    accentColor={colors.c2}
                    icon="flame"
                  />
                  <View style={{ width: spacing.md }} />
                  <StatCard
                    title="Longest Streak"
                    value={`${streaks?.longestStreak || 0}d`}
                    subtitle="Best record"
                    accentColor={colors.c4}
                    icon="trophy"
                  />
                </View>

                <View style={styles.statRow}>
                  <StatCard
                    title="Avg Reels / Day"
                    value={avgReelsPerDay}
                    subtitle="Daily average"
                    accentColor={colors.c3}
                    icon="chart"
                  />
                  <View style={{ width: spacing.md }} />
                  <StatCard
                    title="Most Used"
                    value={mostUsedApp}
                    subtitle={`${mostUsedCount} reels`}
                    accentColor={mostUsedColor}
                    icon="phone"
                  />
                </View>
              </View>

              {/* Reels Watched Bar Chart */}
              <ChartCard
                title="Reels Watched"
                subtitle={`Total: ${totalReelsInRange} reels in this period`}
                type="bar"
                data={barChartData}
              />

              {/* Time Spent Line Chart */}
              <ChartCard
                title="Time Spent (Minutes)"
                subtitle={`Total: ${formatDuration(totalSecondsInRange)}`}
                type="line"
                data={lineChartData}
                isSeconds
              />

              {/* Summary Insights */}
              <View
                style={[
                  styles.insightsCard,
                  {
                    backgroundColor: colors.card,
                    borderColor: colors.borderCard,
                  },
                ]}
              >
                <View style={styles.insightsHeader}>
                  <Icon name="bolt" size={16} color={colors.c1} strokeWidth={2.4} />
                  <Text style={styles.insightsTitle}>Performance Insights</Text>
                </View>
                <Text style={[styles.insightsBody, { color: colors.textSecondary }]}>
                  • You average <Text style={[styles.bold, { color: colors.textPrimary }]}>{avgReelsPerDay} reels</Text> every day in
                  this timeframe.{'\n'}
                  • <Text style={[styles.bold, { color: colors.textPrimary }]}>{mostUsedApp}</Text> accounts for{' '}
                  {totalReelsInRange > 0
                    ? Math.round((mostUsedCount / totalReelsInRange) * 100)
                    : 0}
                  % of your total video consumption.{'\n'}
                  • Active tracking across{' '}
                  <Text style={[styles.bold, { color: colors.textPrimary }]}>{streaks?.totalActiveDays || 0} days</Text> recorded on
                  this device.
                </Text>
              </View>
            </>
          )}
        </ScrollView>
      </SafeAreaView>
    </AppBackground>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  container: {
    padding: spacing.md,
    paddingBottom: spacing.xxl,
  },
  header: {
    marginVertical: spacing.sm,
  },
  title: {
    color: colors.white,
    fontSize: fontSize.xxl,
    fontWeight: fontWeight.bold,
    textShadowColor: 'rgba(0, 0, 0, 0.12)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
  },
  subtitle: {
    color: 'rgba(255, 255, 255, 0.88)',
    fontSize: fontSize.sm,
    marginTop: 2,
    fontWeight: fontWeight.medium,
  },
  rangeSelector: {
    flexDirection: 'row',
    backgroundColor: 'rgba(255, 255, 255, 0.28)',
    borderRadius: borderRadius.md,
    padding: 4,
    marginVertical: spacing.md,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.45)',
  },
  rangeTab: {
    flex: 1,
    paddingVertical: spacing.sm,
    alignItems: 'center',
    borderRadius: borderRadius.sm,
  },
  rangeTabActive: {
    backgroundColor: colors.white,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
  },
  rangeTabText: {
    color: colors.white,
    fontSize: fontSize.xs,
    fontWeight: fontWeight.bold,
  },
  rangeTabTextActive: {
    color: colors.c1,
    fontWeight: fontWeight.bold,
  },
  loadingContainer: {
    height: 300,
    justifyContent: 'center',
    alignItems: 'center',
  },
  statsGrid: {
    marginBottom: spacing.xs,
  },
  statRow: {
    flexDirection: 'row',
  },
  insightsCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.92)',
    borderRadius: borderRadius.lg,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.85)',
    marginVertical: spacing.xs,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 2,
  },
  insightsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.xs,
  },
  insightsTitle: {
    color: colors.c1,
    fontSize: fontSize.sm,
    fontWeight: fontWeight.bold,
    marginLeft: 6,
  },
  insightsBody: {
    color: colors.textSecondary,
    fontSize: fontSize.xs,
    lineHeight: 20,
  },
  bold: {
    color: colors.textPrimary,
    fontWeight: fontWeight.bold,
  },
});
