import React from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { AppBackground } from '../components/AppBackground';
import { colors, spacing, borderRadius, fontSize, fontWeight } from '../theme/theme';

export const PrivacyPolicyScreen: React.FC = () => {
  const navigation = useNavigation();

  return (
    <AppBackground>
      <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.container}>
        {/* Top Header */}
        <View style={styles.header}>
          <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
            <Text style={styles.backBtnText}>← Back</Text>
          </TouchableOpacity>
          <Text style={styles.title}>Privacy Policy</Text>
          <Text style={styles.updatedDate}>Last updated: October 2024</Text>
        </View>

        {/* Section 1 */}
        <View style={styles.card}>
          <Text style={styles.sectionHeading}>1. Our Commitment to Your Privacy</Text>
          <Text style={styles.bodyText}>
            ScrollCount was designed from the ground up with a privacy-first mindset.
            We believe that tracking your digital habits should never come at the expense of your
            personal data. We do not read, log, intercept, or sell any content you view or interact
            with across any app on your phone.
          </Text>
        </View>

        {/* Section 2: Accessibility API Usage */}
        <View style={styles.card}>
          <Text style={styles.sectionHeading}>2. Use of Android AccessibilityService API</Text>
          <Text style={styles.bodyText}>
            ScrollCount strictly uses the Android AccessibilityService API solely for the following
            purpose:{'\n\n'}
            • <Text style={styles.bold}>Swipe Gesture Detection:</Text> Detecting when a vertical scroll
            occurs within the video/reel playback interfaces of supported apps (Instagram and Facebook).{'\n\n'}
            • <Text style={styles.bold}>What is NOT observed:</Text> We do NOT read text, comments,
            captions, usernames, search queries, direct messages, photos, or passwords.{'\n\n'}
            • <Text style={styles.bold}>No Content Transmission:</Text> Zero screen pixels or interface
            hierarchies are sent to our servers or third parties.
          </Text>
        </View>

        {/* Section 3: Data We Collect */}
        <View style={styles.card}>
          <Text style={styles.sectionHeading}>3. What Information We Store</Text>
          <Text style={styles.bodyText}>
            • <Text style={styles.bold}>Local Counts:</Text> The total count of reels scrolled per day,
            stored securely in an on-device Room SQLite database.{'\n'}
            • <Text style={styles.bold}>Local Time:</Text> Time in seconds spent with target apps in the
            foreground, calculated using Android's UsageStatsManager.{'\n'}
            • <Text style={styles.bold}>Cloud Synced Stats (Optional):</Text> If you create an account,
            we store daily aggregates only (date, app name, reels count, seconds spent). No per-reel
            event logs or timestamps exist on our servers.
          </Text>
        </View>

        {/* Section 4: Data Deletion */}
        <View style={styles.card}>
          <Text style={styles.sectionHeading}>4. Right to Delete Your Data</Text>
          <Text style={styles.bodyText}>
            You have full ownership of your data at all times:{'\n\n'}
            • You can delete your account and all associated server-side statistics instantly from the
            Settings screen using the "Delete Account & Data" option.{'\n'}
            • Local data can be wiped by clearing app data or uninstalling ScrollCount.
          </Text>
        </View>
      </ScrollView>
      </SafeAreaView>
    </AppBackground>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: 'transparent',
  },
  container: {
    padding: spacing.md,
    paddingBottom: spacing.xxl,
  },
  header: {
    marginVertical: spacing.md,
  },
  backBtn: {
    alignSelf: 'flex-start',
    marginBottom: spacing.sm,
    paddingVertical: spacing.xs,
  },
  backBtnText: {
    color: colors.white,
    fontSize: fontSize.sm,
    fontWeight: fontWeight.bold,
  },
  title: {
    color: colors.white,
    fontSize: fontSize.xxl,
    fontWeight: fontWeight.bold,
    textShadowColor: 'rgba(0, 0, 0, 0.15)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
  },
  updatedDate: {
    color: 'rgba(255, 255, 255, 0.9)',
    fontSize: fontSize.xs,
    marginTop: 2,
  },
  card: {
    backgroundColor: 'rgba(255, 255, 255, 0.92)',
    borderRadius: borderRadius.lg,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.85)',
    marginBottom: spacing.md,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 2,
  },
  sectionHeading: {
    color: colors.c1,
    fontSize: fontSize.md,
    fontWeight: fontWeight.bold,
    marginBottom: spacing.xs,
  },
  bodyText: {
    color: colors.textSecondary,
    fontSize: fontSize.sm,
    lineHeight: 22,
  },
  bold: {
    color: colors.textPrimary,
    fontWeight: fontWeight.bold,
  },
});
