import React, { useRef, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { captureRef } from 'react-native-view-shot';
import Share from 'react-native-share';
import { useStatsStore } from '../store/useStatsStore';
import { useAuthStore } from '../store/useAuthStore';
import { ShareCard } from '../components/ShareCard';
import { colors, spacing, borderRadius, fontSize, fontWeight } from '../theme/theme';
import { generateShareText } from '../utils/format';
import { Icon } from '../components/Icon';

export const ShareScreen: React.FC = () => {
  const { todayStats } = useStatsStore();
  const { user } = useAuthStore();
  const cardRef = useRef<View>(null);
  const [isSharing, setIsSharing] = useState(false);

  const totalReels = todayStats.total.reels;
  const totalSeconds = todayStats.total.seconds;
  const dateFormatted = new Date().toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

  const handleShareImage = async () => {
    if (!cardRef.current) return;
    setIsSharing(true);

    try {
      const uri = await captureRef(cardRef, {
        format: 'png',
        quality: 1.0,
        result: 'tmpfile',
      });

      const message = generateShareText(totalReels, totalSeconds);

      await Share.open({
        title: 'My Daily ScrollCount Summary',
        message: `${message}\n\nGet ScrollCount on Android to track your reels!`,
        url: uri,
        type: 'image/png',
      });
    } catch (err: any) {
      if (err?.message !== 'User did not share') {
        Alert.alert('Share Failed', 'Could not generate or share the image card.');
      }
    } finally {
      setIsSharing(false);
    }
  };

  const handleShareTextOnly = async () => {
    try {
      const message = generateShareText(totalReels, totalSeconds);
      await Share.open({
        title: 'My Daily Reel Count',
        message: `${message}\n\nTrack your screen time with ScrollCount for Android.`,
      });
    } catch (err: any) {
      // User cancelled
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>Share Your Stats</Text>
          <Text style={styles.subtitle}>
            Export a high-res summary card to share on Instagram Stories, WhatsApp, or Twitter
          </Text>
        </View>

        {/* Live Preview of the Share Card */}
        <View style={styles.previewContainer}>
          <ShareCard
            ref={cardRef}
            reelsCount={totalReels}
            secondsSpent={totalSeconds}
            userName={user?.name || 'Alex'}
            dateStr={dateFormatted}
            instagramCount={todayStats.instagram.reels}
            facebookCount={todayStats.facebook.reels}
            youtubeCount={todayStats.youtube.reels}
          />
        </View>

        {/* Action Buttons */}
        <View style={styles.actions}>
          <TouchableOpacity
            style={styles.shareButton}
            onPress={handleShareImage}
            disabled={isSharing}
            activeOpacity={0.8}
          >
            {isSharing ? (
              <ActivityIndicator color={colors.textPrimary} />
            ) : (
              <View style={styles.btnContent}>
                <Icon name="image" size={18} color={colors.textPrimary} strokeWidth={2} />
                <Text style={styles.shareButtonText}>Share Image Card</Text>
              </View>
            )}
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.textOnlyButton}
            onPress={handleShareTextOnly}
            activeOpacity={0.8}
          >
            <View style={styles.btnContent}>
              <Icon name="message" size={17} color={colors.textSecondary} strokeWidth={2} />
              <Text style={styles.textOnlyButtonText}>Share as Text Message</Text>
            </View>
          </TouchableOpacity>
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
    marginVertical: spacing.sm,
  },
  title: {
    color: colors.textPrimary,
    fontSize: fontSize.xxl,
    fontWeight: fontWeight.bold,
  },
  subtitle: {
    color: colors.textSecondary,
    fontSize: fontSize.sm,
    marginTop: 2,
    lineHeight: 20,
  },
  previewContainer: {
    marginVertical: spacing.md,
  },
  actions: {
    marginTop: spacing.sm,
    gap: spacing.sm,
  },
  btnContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  shareButton: {
    backgroundColor: colors.primary,
    borderRadius: borderRadius.md,
    paddingVertical: spacing.md,
    alignItems: 'center',
  },
  shareButtonText: {
    color: colors.textPrimary,
    fontSize: fontSize.md,
    fontWeight: fontWeight.bold,
  },
  textOnlyButton: {
    backgroundColor: colors.bgCard,
    borderRadius: borderRadius.md,
    paddingVertical: spacing.md,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
  },
  textOnlyButtonText: {
    color: colors.textSecondary,
    fontSize: fontSize.sm,
    fontWeight: fontWeight.semibold,
  },
});
