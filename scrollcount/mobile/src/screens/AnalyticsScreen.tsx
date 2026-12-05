import React, { useEffect, useState, useMemo } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  ActivityIndicator,
  Dimensions,
  Platform,
  StatusBar,
} from 'react-native';
import Svg, { Circle, Path, Rect } from 'react-native-svg';
import { useStatsStore } from '../store/useStatsStore';
import { useSettingsStore } from '../store/useSettingsStore';
import { AppBackground } from '../components/AppBackground';
import { Icon } from '../components/Icon';
import { formatDuration, daysAgo, getTodayStr } from '../utils/format';
import ScrollCounterModule from '../native/ScrollCounterModule';
import { useTheme } from '../theme/theme';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

// ── SVG Icons ────────────────────────────────────────────────────────
const ChevronDownSvg: React.FC<{ size?: number; color?: string }> = ({
  size = 12,
  color = '#8E8E93',
}) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path
      d="M6 9l6 6 6-6"
      stroke={color}
      strokeWidth={2.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

const BackArrowSvg: React.FC<{ size?: number; color?: string }> = ({
  size = 22,
  color = '#FFFFFF',
}) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path
      d="M19 12H5M12 19l-7-7 7-7"
      stroke={color}
      strokeWidth={2.2}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

const ChartBarsSvg: React.FC<{ size?: number; color?: string }> = ({
  size = 18,
  color = '#FA8572',
}) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path d="M4 20h16" stroke={color} strokeWidth={2} strokeLinecap="round" />
    <Path d="M7 16v-4M12 16V8M17 16v-7" stroke={color} strokeWidth={2.5} strokeLinecap="round" />
  </Svg>
);

const ClockSvg: React.FC<{ size?: number; color?: string }> = ({
  size = 18,
  color = '#FA8572',
}) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Circle cx={12} cy={12} r={9} stroke={color} strokeWidth={1.8} />
    <Path d="M12 7v5l3 3" stroke={color} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" />
  </Svg>
);

const FlameSvg: React.FC<{ size?: number; color?: string }> = ({
  size = 18,
  color = '#FA8572',
}) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path
      d="M8.5 14.5A3.5 3.5 0 0 0 12 18a3.5 3.5 0 0 0 3.5-3.5C15.5 11 12 8 12 8s-3.5 3-3.5 6.5z"
      stroke={color}
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

type RangeOption = 'day' | 'week' | 'month';
type SortMetric = 'reels' | 'time';

export const AnalyticsScreen: React.FC<{ navigation?: any }> = ({ navigation }) => {
  const { isDark, colors } = useTheme();
  const {
    todayStats,
    streaks,
    rangeStats,
    fetchTodayStats,
    fetchSummary,
    fetchStreaks,
    fetchRangeStats,
    updateLiveReelCount,
    isLoading,
  } = useStatsStore();
  const { settings } = useSettingsStore();

  const bgColor = colors.bgSolid;
  const textColor = colors.textPrimary;
  const subTextColor = colors.textSecondary;
  const cardBg = isDark ? '#101010' : '#FFFFFF';
  const cardBorder = isDark ? '#1C1C1C' : '#F0ECE4';
  const segmentBg = isDark ? '#121212' : '#EFECE6';
  const segmentBorder = isDark ? '#1E1E1E' : '#E5E0D8';
  const iconSquareBg = isDark ? '#181818' : '#FAF8F5';
  const iconSquareBorder = isDark ? '#242424' : '#E8E5DF';
  const innerRowBg = isDark ? '#161616' : '#FAF8F5';
  const innerRowBorder = isDark ? '#222222' : '#E8E5DF';
  const trackBg = isDark ? '#1E1E1E' : '#EFECE6';
  const goalTrackBg = isDark ? '#262626' : '#E5E0D8';

  const [selectedRange, setSelectedRange] = useState<RangeOption>('week');
  const [sortMetric, setSortMetric] = useState<SortMetric>('reels');

  const dailyGoal = settings.dailyLimitGoal || 100;
  const todayDateStr = getTodayStr();

  // Load stats on mount & range change
  useEffect(() => {
    fetchTodayStats();
    fetchStreaks();
    fetchSummary(selectedRange);

    const days = selectedRange === 'day' ? 1 : selectedRange === 'week' ? 7 : 30;
    fetchRangeStats(daysAgo(days - 1), todayDateStr);

    const unsubscribe = ScrollCounterModule.onReelCountChanged((event) => {
      updateLiveReelCount(event.appName, event.reelCount, event.sessionSeconds);
      fetchRangeStats(daysAgo(days - 1), todayDateStr);
    });

    return () => {
      unsubscribe();
    };
  }, [selectedRange]);

  // Combine rangeStats with live today stats
  const mergedStats = useMemo(() => {
    const list = [...rangeStats];

    const todayIgReels = todayStats?.instagram?.reels || 0;
    const todayIgSec = todayStats?.instagram?.seconds || 0;
    const todayYtReels = todayStats?.youtube?.reels || 0;
    const todayYtSec = todayStats?.youtube?.seconds || 0;
    const todayFbReels = todayStats?.facebook?.reels || 0;
    const todayFbSec = todayStats?.facebook?.seconds || 0;

    const apps = [
      { name: 'instagram', reels: todayIgReels, seconds: todayIgSec },
      { name: 'youtube', reels: todayYtReels, seconds: todayYtSec },
      { name: 'facebook', reels: todayFbReels, seconds: todayFbSec },
    ];

    for (const app of apps) {
      const idx = list.findIndex(
        (s) => s.appName.toLowerCase().includes(app.name) && s.date === todayDateStr
      );
      if (idx !== -1) {
        if (app.reels > list[idx].reelsCount || app.seconds > list[idx].secondsSpent) {
          list[idx] = {
            ...list[idx],
            reelsCount: Math.max(list[idx].reelsCount, app.reels),
            secondsSpent: Math.max(list[idx].secondsSpent, app.seconds),
          };
        }
      } else if (app.reels > 0 || app.seconds > 0) {
        list.push({
          appName: app.name,
          date: todayDateStr,
          reelsCount: app.reels,
          secondsSpent: app.seconds,
          synced: false,
        });
      }
    }

    return list;
  }, [rangeStats, todayStats, todayDateStr]);

  // Per-app aggregates
  let igReels = 0, igSeconds = 0;
  let ytReels = 0, ytSeconds = 0;
  let fbReels = 0, fbSeconds = 0;

  mergedStats.forEach((s) => {
    const app = s.appName.toLowerCase();
    if (app.includes('instagram')) {
      igReels += s.reelsCount;
      igSeconds += s.secondsSpent;
    } else if (app.includes('youtube')) {
      ytReels += s.reelsCount;
      ytSeconds += s.secondsSpent;
    } else if (app.includes('facebook')) {
      fbReels += s.reelsCount;
      fbSeconds += s.secondsSpent;
    }
  });

  const totalReelsInRange = igReels + ytReels + fbReels;
  const totalSecondsInRange = igSeconds + ytSeconds + fbSeconds;

  const daysCount = selectedRange === 'day' ? 1 : selectedRange === 'week' ? 7 : 30;
  const avgReelsPerDay = Math.round(totalReelsInRange / daysCount);

  // App breakdown sorted
  const rawBreakdown = [
    {
      id: 'instagram',
      name: 'Instagram',
      icon: 'instagramFavicon' as const,
      reels: igReels,
      seconds: igSeconds,
      percent: totalReelsInRange > 0 ? Math.round((igReels / totalReelsInRange) * 100) : (igSeconds > 0 ? 100 : 0),
    },
    {
      id: 'youtube',
      name: 'YouTube',
      icon: 'youtubeFavicon' as const,
      reels: ytReels,
      seconds: ytSeconds,
      percent: totalReelsInRange > 0 ? Math.round((ytReels / totalReelsInRange) * 100) : 0,
    },
    {
      id: 'facebook',
      name: 'Facebook',
      icon: 'facebookFavicon' as const,
      reels: fbReels,
      seconds: fbSeconds,
      percent: totalReelsInRange > 0 ? Math.round((fbReels / totalReelsInRange) * 100) : 0,
    },
  ];

  const appBreakdown = rawBreakdown
    .sort((a, b) => (sortMetric === 'reels' ? b.reels - a.reels : b.seconds - a.seconds));

  // Circular gauge calculations
  const rangeGoal = dailyGoal * daysCount;
  const goalPercent = rangeGoal > 0 ? Math.min(Math.round((totalReelsInRange / rangeGoal) * 100), 100) : 0;

  // Arc Gauge Dimensions (240 degree circular arc)
  const arcSize = 130;
  const strokeWidth = 10;
  const radius = (arcSize - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  // Arc length is ~75% of circle (270 degrees)
  const arcLength = circumference * 0.75;
  const progressOffset = arcLength * (1 - (goalPercent / 100));

  const formatTotalTime = (sec: number): string => {
    const m = Math.floor(sec / 60);
    const h = Math.floor(m / 60);
    const remM = m % 60;
    if (h > 0) return `${h}h ${remM}m`;
    return `${m}m`;
  };

  const streakDays = Math.max(streaks?.currentStreak || 1, 1);

  return (
    <View style={[styles.root, { backgroundColor: bgColor }]}>
      <StatusBar
        barStyle={isDark ? 'light-content' : 'dark-content'}
        backgroundColor={bgColor}
        translucent={Platform.OS === 'android'}
      />
      <SafeAreaView style={[styles.safeArea, { backgroundColor: bgColor }]}>
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {/* ── Top Header ────────────────────────────────────── */}
          <View style={styles.header}>
            {navigation?.canGoBack?.() && (
              <TouchableOpacity
                style={styles.backBtn}
                onPress={() => navigation.goBack()}
                activeOpacity={0.7}
              >
                <BackArrowSvg size={22} color={textColor} />
              </TouchableOpacity>
            )}
            <Text style={[styles.pageTitle, { color: textColor }]}>Usage Analytics</Text>
            <Text style={[styles.pageSubtitle, { color: subTextColor }]}>
              Detailed view of your scrolling habits
            </Text>
          </View>

          {/* ── Range Selector Segment Control ────────────────── */}
          <View style={[styles.rangeSelector, { backgroundColor: segmentBg, borderColor: segmentBorder }]}>
            {(
              [
                { key: 'day', label: 'Today' },
                { key: 'week', label: 'Past 7 Days' },
                { key: 'month', label: 'Past 30 Days' },
              ] as const
            ).map((item) => {
              const active = selectedRange === item.key;
              return (
                <TouchableOpacity
                  key={item.key}
                  style={[styles.rangeTab, active && styles.rangeTabActive]}
                  onPress={() => setSelectedRange(item.key)}
                  activeOpacity={0.8}
                >
                  <Text style={[styles.rangeTabText, { color: subTextColor }, active && styles.rangeTabTextActive]}>
                    {item.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          {/* ── Overview Main Card ────────────────────────────── */}
          <View style={[styles.overviewCard, { backgroundColor: cardBg, borderColor: cardBorder }]}>
            <View style={styles.overviewTopRow}>
              {/* Circular Gauge */}
              <View style={styles.gaugeContainer}>
                <Svg width={arcSize} height={arcSize} style={styles.gaugeSvg}>
                  {/* Background Track Arc */}
                  <Circle
                    cx={arcSize / 2}
                    cy={arcSize / 2}
                    r={radius}
                    stroke={trackBg}
                    strokeWidth={strokeWidth}
                    fill="none"
                    strokeDasharray={`${arcLength} ${circumference}`}
                    strokeLinecap="round"
                    rotation="135"
                    origin={`${arcSize / 2}, ${arcSize / 2}`}
                  />
                  {/* Progress Arc */}
                  <Circle
                    cx={arcSize / 2}
                    cy={arcSize / 2}
                    r={radius}
                    stroke="#FA8572"
                    strokeWidth={strokeWidth}
                    fill="none"
                    strokeDasharray={`${arcLength} ${circumference}`}
                    strokeDashoffset={progressOffset}
                    strokeLinecap="round"
                    rotation="135"
                    origin={`${arcSize / 2}, ${arcSize / 2}`}
                  />
                </Svg>
                <View style={styles.gaugeCenterText}>
                  <Text style={[styles.gaugeNumber, { color: textColor }]}>{totalReelsInRange}</Text>
                  <Text style={[styles.gaugeLabel, { color: subTextColor }]}>reels</Text>
                </View>
              </View>

              {/* Right Side Stats Column */}
              <View style={styles.statsColumn}>
                {/* Total time */}
                <View style={styles.statRow}>
                  <View style={[styles.statIconSquare, { backgroundColor: iconSquareBg, borderColor: iconSquareBorder }]}>
                    <ClockSvg size={16} color="#FA8572" />
                  </View>
                  <View style={styles.statTextWrap}>
                    <Text style={[styles.statValueText, { color: textColor }]}>{formatTotalTime(totalSecondsInRange)}</Text>
                    <Text style={[styles.statLabelText, { color: subTextColor }]}>total time</Text>
                  </View>
                </View>

                {/* Reels/day avg */}
                <View style={styles.statRow}>
                  <View style={[styles.statIconSquare, { backgroundColor: iconSquareBg, borderColor: iconSquareBorder }]}>
                    <ChartBarsSvg size={16} color="#4ADE80" />
                  </View>
                  <View style={styles.statTextWrap}>
                    <Text style={[styles.statValueText, { color: textColor }]}>{avgReelsPerDay}</Text>
                    <Text style={[styles.statLabelText, { color: subTextColor }]}>reels/day avg</Text>
                  </View>
                </View>

                {/* Active streak */}
                <View style={styles.statRow}>
                  <View style={[styles.statIconSquare, { backgroundColor: iconSquareBg, borderColor: iconSquareBorder }]}>
                    <FlameSvg size={16} color="#FA8572" />
                  </View>
                  <View style={styles.statTextWrap}>
                    <Text style={[styles.statValueText, { color: textColor }]}>{streakDays}d</Text>
                    <Text style={[styles.statLabelText, { color: subTextColor }]}>active streak</Text>
                  </View>
                </View>
              </View>
            </View>

            {/* Bottom Goal Bar */}
            <View style={[styles.cardGoalRow, { backgroundColor: innerRowBg, borderColor: innerRowBorder }]}>
              <Text style={[styles.cardGoalText, { color: subTextColor }]}>
                {goalPercent}% of {selectedRange === 'day' ? 'daily' : selectedRange === 'week' ? 'weekly' : 'monthly'} limit ({rangeGoal} reels)
              </Text>
              <View style={[styles.goalTrack, { backgroundColor: goalTrackBg }]}>
                <View style={[styles.goalFill, { width: `${Math.min(goalPercent, 100)}%` }]} />
              </View>
            </View>
          </View>

          {/* ── Section: App Breakdown ────────────────────────── */}
          <View style={styles.sectionHeaderRow}>
            <View style={styles.sectionHeaderLeft}>
              <ChartBarsSvg size={18} color="#FA8572" />
              <Text style={[styles.sectionTitle, { color: textColor }]}>App Breakdown</Text>
            </View>

            <TouchableOpacity
              style={styles.sortPill}
              onPress={() => setSortMetric(sortMetric === 'reels' ? 'time' : 'reels')}
              activeOpacity={0.7}
            >
              <Text style={[styles.sortPillText, { color: subTextColor }]}>
                {sortMetric === 'reels' ? 'By reels' : 'By time'}
              </Text>
              <ChevronDownSvg size={10} color={subTextColor} />
            </TouchableOpacity>
          </View>

          {/* ── App Cards ─────────────────────────────────────── */}
          {appBreakdown.map((app) => (
            <View key={app.id} style={[styles.appCard, { backgroundColor: cardBg, borderColor: cardBorder }]}>
              <View style={styles.appCardTop}>
                {/* App Favicon */}
                <View style={styles.appIconWrap}>
                  <Icon name={app.icon} size={28} />
                </View>

                {/* Name & Time */}
                <View style={styles.appInfoWrap}>
                  <Text style={[styles.appName, { color: textColor }]}>{app.name}</Text>
                  <Text style={[styles.appSubText, { color: subTextColor }]}>
                    {formatTotalTime(app.seconds)} • {app.percent}% of total
                  </Text>
                </View>

                {/* Count & Unit */}
                <View style={styles.appCountWrap}>
                  <Text style={[styles.appCountNumber, { color: textColor }]}>{app.reels}</Text>
                  <Text style={[styles.appCountUnit, { color: subTextColor }]}>reels</Text>
                </View>
              </View>

              {/* Progress Bar */}
              <View style={[styles.appProgressBarTrack, { backgroundColor: trackBg }]}>
                <View style={[styles.appProgressBarFill, { width: `${Math.max(app.percent, app.reels > 0 ? 4 : 0)}%` }]} />
              </View>
            </View>
          ))}
        </ScrollView>
      </SafeAreaView>
    </View>
  );
};

// ── Stylesheet (Dark AMOLED #000000 Matching Screenshot Exactly) ──────
const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#000000',
  },
  safeArea: {
    flex: 1,
    backgroundColor: '#000000',
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: Platform.OS === 'android' ? (StatusBar.currentHeight ? StatusBar.currentHeight + 10 : 36) : 12,
    paddingBottom: 40,
  },

  // ── Header ──
  header: {
    marginBottom: 20,
  },
  backBtn: {
    alignSelf: 'flex-start',
    marginBottom: 12,
    paddingVertical: 4,
    paddingRight: 12,
  },
  pageTitle: {
    color: '#FFFFFF',
    fontSize: 30,
    fontWeight: '800',
    letterSpacing: -0.4,
    marginBottom: 4,
  },
  pageSubtitle: {
    color: '#8E8E93',
    fontSize: 14,
    fontWeight: '400',
  },

  // ── Range Selector ──
  rangeSelector: {
    flexDirection: 'row',
    backgroundColor: '#121212',
    borderRadius: 14,
    padding: 4,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#1E1E1E',
  },
  rangeTab: {
    flex: 1,
    paddingVertical: 10,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 11,
  },
  rangeTabActive: {
    backgroundColor: '#E7705B',
  },
  rangeTabText: {
    color: '#8E8E93',
    fontSize: 13,
    fontWeight: '600',
  },
  rangeTabTextActive: {
    color: '#FFFFFF',
    fontWeight: '700',
  },

  // ── Overview Card ──
  overviewCard: {
    backgroundColor: '#101010',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#1C1C1C',
    padding: 18,
    marginBottom: 24,
  },
  overviewTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  gaugeContainer: {
    position: 'relative',
    width: 130,
    height: 130,
    justifyContent: 'center',
    alignItems: 'center',
  },
  gaugeSvg: {
    position: 'absolute',
  },
  gaugeCenterText: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  gaugeNumber: {
    color: '#FFFFFF',
    fontSize: 32,
    fontWeight: '900',
    letterSpacing: -0.5,
  },
  gaugeLabel: {
    color: '#8E8E93',
    fontSize: 13,
    fontWeight: '500',
    marginTop: -2,
  },
  statsColumn: {
    flex: 1,
    marginLeft: 20,
    gap: 14,
  },
  statRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  statIconSquare: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: '#181818',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#242424',
  },
  statTextWrap: {
    justifyContent: 'center',
  },
  statValueText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '800',
  },
  statLabelText: {
    color: '#8E8E93',
    fontSize: 12,
    fontWeight: '400',
  },

  // Card Bottom Goal Row
  cardGoalRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#161616',
    borderRadius: 12,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: '#222222',
    gap: 10,
  },
  cardGoalText: {
    color: '#8E8E93',
    fontSize: 11.5,
    fontWeight: '500',
    flex: 1,
  },
  goalTrack: {
    width: 100,
    height: 7,
    borderRadius: 4,
    backgroundColor: '#262626',
    overflow: 'hidden',
  },
  goalFill: {
    height: '100%',
    backgroundColor: '#E7705B',
    borderRadius: 4,
  },

  // ── Section Header ──
  sectionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  sectionHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  sectionTitle: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '800',
    letterSpacing: -0.2,
  },
  sortPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  sortPillText: {
    color: '#8E8E93',
    fontSize: 13,
    fontWeight: '500',
  },

  // ── App Card ──
  appCard: {
    backgroundColor: '#101010',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#1C1C1C',
    padding: 16,
    marginBottom: 12,
  },
  appCardTop: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  appIconWrap: {
    marginRight: 12,
  },
  appInfoWrap: {
    flex: 1,
  },
  appName: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 3,
  },
  appSubText: {
    color: '#8E8E93',
    fontSize: 12,
    fontWeight: '400',
  },
  appCountWrap: {
    alignItems: 'flex-end',
  },
  appCountNumber: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '800',
  },
  appCountUnit: {
    color: '#8E8E93',
    fontSize: 11,
    fontWeight: '400',
  },
  appProgressBarTrack: {
    height: 6,
    borderRadius: 3,
    backgroundColor: '#1E1E1E',
    overflow: 'hidden',
  },
  appProgressBarFill: {
    height: '100%',
    backgroundColor: '#E7705B',
    borderRadius: 3,
  },
});
