import React, { forwardRef } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { colors, spacing, borderRadius, fontSize, fontWeight } from '../theme/theme';
import { formatDuration } from '../utils/format';
import { Icon } from './Icon';

interface ShareCardProps {
  reelsCount: number;
  secondsSpent: number;
  userName?: string;
  dateStr?: string;
  instagramCount?: number;
  facebookCount?: number;
  youtubeCount?: number;
}

export const ShareCard = forwardRef<View, ShareCardProps>(
  ({ reelsCount, secondsSpent, userName = 'You', dateStr = 'Today', instagramCount = 0, facebookCount = 0, youtubeCount = 0 }, ref) => {
    return (
      <View ref={ref} collapsable={false} style={styles.cardContainer}>
        <LinearGradient
          colors={[colors.c1, colors.c2, colors.c3]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.gradient}
        >
          {/* Top Bar */}
          <View style={styles.topBar}>
            <View style={styles.logoPill}>
              <Icon name="bolt" size={12} color="#F3E8FF" strokeWidth={2.4} />
              <Text style={styles.logoText}>SCROLLCOUNT</Text>
            </View>
            <Text style={styles.dateText}>{dateStr}</Text>
          </View>

          {/* Headline */}
          <View style={styles.heroSection}>
            <Text style={styles.preTitle}>Summary for {userName}</Text>
            <Text style={styles.heroNumber}>{reelsCount}</Text>
            <Text style={styles.heroLabel}>Shorts / Reels Watched</Text>
          </View>

          {/* Time Stat */}
          <View style={styles.timeSection}>
            <Text style={styles.timeLabel}>Total Time Wasted</Text>
            <Text style={styles.timeValue}>{formatDuration(secondsSpent)}</Text>
          </View>

          {/* Breakdown */}
          <View style={styles.breakdownRow}>
            <View style={styles.appStat}>
              <Icon name="instagram" size={14} color={colors.igPink} strokeWidth={2} style={{ marginBottom: 4 }} />
              <Text style={styles.appLabel}>Instagram</Text>
              <Text style={styles.appValue}>{instagramCount}</Text>
            </View>

            <View style={styles.divider} />

            <View style={styles.appStat}>
              <Icon name="facebook" size={14} color={colors.fbBlue} strokeWidth={2} style={{ marginBottom: 4 }} />
              <Text style={styles.appLabel}>Facebook</Text>
              <Text style={styles.appValue}>{facebookCount}</Text>
            </View>

            <View style={styles.divider} />

            <View style={styles.appStat}>
              <Icon name="youtube" size={14} color={colors.ytRed} strokeWidth={2} style={{ marginBottom: 4 }} />
              <Text style={styles.appLabel}>YouTube</Text>
              <Text style={styles.appValue}>{youtubeCount}</Text>
            </View>
          </View>

          {/* Footer Callout */}
          <View style={styles.footer}>
            <Text style={styles.footerQuote}>
              {reelsCount > 200
                ? "“High screen time detected today. Consider a digital break.”"
                : reelsCount > 50
                ? "“Usage under moderate control, keep an eye on the clock.”"
                : "“Mindful scrolling champion today — well balanced!”"}
            </Text>
            <Text style={styles.footerBrand}>Tracked with ScrollCount for Android</Text>
          </View>
        </LinearGradient>
      </View>
    );
  },
);

const styles = StyleSheet.create({
  cardContainer: {
    borderRadius: borderRadius.xl,
    overflow: 'hidden',
    shadowColor: '#7C3AED',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.4,
    shadowRadius: 16,
    elevation: 12,
  },
  gradient: {
    padding: spacing.lg,
    borderRadius: borderRadius.xl,
  },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.lg,
  },
  logoPill: {
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    paddingHorizontal: spacing.sm + 4,
    paddingVertical: spacing.xs,
    borderRadius: borderRadius.full,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  logoText: {
    color: '#FFFFFF',
    fontSize: fontSize.xs,
    fontWeight: fontWeight.bold,
    letterSpacing: 1,
  },
  dateText: {
    color: 'rgba(255, 255, 255, 0.9)',
    fontSize: fontSize.xs,
    fontWeight: fontWeight.medium,
  },
  heroSection: {
    alignItems: 'center',
    marginVertical: spacing.md,
  },
  preTitle: {
    color: 'rgba(255, 255, 255, 0.95)',
    fontSize: fontSize.sm,
    fontWeight: fontWeight.medium,
    marginBottom: spacing.xs,
  },
  heroNumber: {
    color: '#FFFFFF',
    fontSize: 64,
    fontWeight: fontWeight.bold,
    letterSpacing: -1,
  },
  heroLabel: {
    color: 'rgba(255, 255, 255, 0.95)',
    fontSize: fontSize.md,
    fontWeight: fontWeight.semibold,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  timeSection: {
    backgroundColor: 'rgba(255, 255, 255, 0.16)',
    borderRadius: borderRadius.lg,
    padding: spacing.md,
    alignItems: 'center',
    marginVertical: spacing.md,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.25)',
  },
  timeLabel: {
    color: 'rgba(255, 255, 255, 0.9)',
    fontSize: fontSize.xs,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  timeValue: {
    color: '#FFFFFF',
    fontSize: fontSize.xl,
    fontWeight: fontWeight.bold,
    marginTop: 4,
  },
  breakdownRow: {
    flexDirection: 'row',
    backgroundColor: 'rgba(0, 0, 0, 0.14)',
    borderRadius: borderRadius.md,
    padding: spacing.md,
    marginVertical: spacing.sm,
    alignItems: 'center',
  },
  appStat: {
    flex: 1,
    alignItems: 'center',
  },
  appDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginBottom: 4,
  },
  appLabel: {
    color: 'rgba(255, 255, 255, 0.9)',
    fontSize: fontSize.xs,
  },
  appValue: {
    color: '#FFFFFF',
    fontSize: fontSize.md,
    fontWeight: fontWeight.bold,
    marginTop: 2,
  },
  divider: {
    width: 1,
    height: 30,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
  },
  footer: {
    marginTop: spacing.md,
    alignItems: 'center',
  },
  footerQuote: {
    color: 'rgba(255, 255, 255, 0.95)',
    fontSize: fontSize.xs,
    fontStyle: 'italic',
    textAlign: 'center',
    marginBottom: spacing.xs,
  },
  footerBrand: {
    color: 'rgba(255, 255, 255, 0.6)',
    fontSize: 10,
    letterSpacing: 0.5,
  },
});
