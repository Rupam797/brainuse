import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Switch,
  TextInput,
  SafeAreaView,
  Alert,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../types';
import { useSettingsStore } from '../store/useSettingsStore';
import { useAuthStore } from '../store/useAuthStore';
import { statsApi } from '../api/stats';
import { AppBackground } from '../components/AppBackground';
import ScrollCounterModule from '../native/ScrollCounterModule';
import { colors, spacing, borderRadius, fontSize, fontWeight } from '../theme/theme';
import { Icon } from '../components/Icon';
import { SocialLinks, type SocialLinkItem } from '../components/SocialLinks';

export const SettingsScreen: React.FC = () => {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { settings, toggleAppTracking, toggleOverlay, setDailyLimit } = useSettingsStore();
  const { user, isAuthenticated, logout } = useAuthStore();
  const [goalInput, setGoalInput] = useState(settings.dailyLimitGoal.toString());

  const handleSaveGoal = () => {
    const parsed = parseInt(goalInput, 10);
    if (isNaN(parsed) || parsed < 1) {
      Alert.alert('Invalid Goal', 'Please enter a valid number of reels (at least 1).');
      return;
    }
    setDailyLimit(parsed);
    Alert.alert('Saved', `Daily limit set to ${parsed} reels.`);
  };

  const handleLogout = async () => {
    Alert.alert('Sign Out', 'Are you sure you want to sign out?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Sign Out',
        style: 'destructive',
        onPress: async () => {
          await logout();
          navigation.replace('Auth');
        },
      },
    ]);
  };

  const handleDeleteAccount = () => {
    Alert.alert(
      'Delete Account & Data',
      'This will permanently delete your account and all synced stats from the server. Local data will remain on this device until you uninstall the app. This action CANNOT be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete Permanently',
          style: 'destructive',
          onPress: async () => {
            try {
              await statsApi.deleteAccount();
              await logout();
              Alert.alert('Account Deleted', 'All your data has been permanently erased.');
              navigation.replace('Auth');
            } catch (err: any) {
              Alert.alert('Error', err.message || 'Failed to delete account.');
            }
          },
        },
      ],
    );
  };

  return (
    <AppBackground>
      <SafeAreaView style={styles.safeArea}>
        <ScrollView contentContainerStyle={styles.container}>
          {/* Header */}
          <View style={styles.header}>
            <Text style={styles.title}>Settings</Text>
            <Text style={styles.subtitle}>Customize your tracking preferences & goals</Text>
          </View>

          {/* User Card */}
          {isAuthenticated && user && (
            <View style={styles.userCard}>
              <View style={styles.userAvatar}>
                <Text style={styles.avatarText}>{user.name.charAt(0).toUpperCase()}</Text>
              </View>
              <View style={styles.userInfo}>
                <Text style={styles.userName}>{user.name}</Text>
                <Text style={styles.userEmail}>{user.email}</Text>
              </View>
            </View>
          )}

          {/* Section: Tracked Apps */}
          <Text style={styles.sectionHeader}>TRACKED APPS</Text>
          <View style={styles.card}>
            <View style={styles.row}>
              <View style={styles.rowLabelGroup}>
                <View style={[styles.rowIconBox, { backgroundColor: colors.igPink + '1A' }]}>
                  <Icon name="instagram" size={17} color={colors.igPink} strokeWidth={2} />
                </View>
                <View>
                  <Text style={styles.rowTitle}>Instagram Reels</Text>
                  <Text style={styles.rowSubtitle}>com.instagram.android</Text>
                </View>
              </View>
              <Switch
                value={settings.trackedApps.instagram}
                onValueChange={() => toggleAppTracking('instagram')}
                trackColor={{ false: 'rgba(0,0,0,0.12)', true: colors.c1 }}
                thumbColor={settings.trackedApps.instagram ? colors.white : '#E2E8F0'}
              />
            </View>

            <View style={styles.divider} />

            <View style={styles.row}>
              <View style={styles.rowLabelGroup}>
                <View style={[styles.rowIconBox, { backgroundColor: colors.fbBlue + '1A' }]}>
                  <Icon name="facebook" size={17} color={colors.fbBlue} strokeWidth={2} />
                </View>
                <View>
                  <Text style={styles.rowTitle}>Facebook Videos</Text>
                  <Text style={styles.rowSubtitle}>com.facebook.katana</Text>
                </View>
              </View>
              <Switch
                value={settings.trackedApps.facebook}
                onValueChange={() => toggleAppTracking('facebook')}
                trackColor={{ false: 'rgba(0,0,0,0.12)', true: colors.c1 }}
                thumbColor={settings.trackedApps.facebook ? colors.white : '#E2E8F0'}
              />
            </View>

            <View style={styles.divider} />

            <View style={styles.row}>
              <View style={styles.rowLabelGroup}>
                <View style={[styles.rowIconBox, { backgroundColor: colors.ytRed + '1A' }]}>
                  <Icon name="youtube" size={17} color={colors.ytRed} strokeWidth={2} />
                </View>
                <View>
                  <Text style={styles.rowTitle}>YouTube Shorts</Text>
                  <Text style={styles.rowSubtitle}>com.google.android.youtube</Text>
                </View>
              </View>
              <Switch
                value={settings.trackedApps.youtube}
                onValueChange={() => toggleAppTracking('youtube')}
                trackColor={{ false: 'rgba(0,0,0,0.12)', true: colors.c1 }}
                thumbColor={settings.trackedApps.youtube ? colors.white : '#E2E8F0'}
              />
            </View>
          </View>

          {/* Section: Goal & Limits */}
          <Text style={styles.sectionHeader}>GOALS & LIMITS</Text>
          <View style={styles.card}>
            <View style={styles.row}>
              <View style={{ flex: 1 }}>
                <Text style={styles.rowTitle}>Daily Reel Limit</Text>
                <Text style={styles.rowSubtitle}>Alert triggers when you exceed this goal</Text>
              </View>
              <View style={styles.goalInputRow}>
                <TextInput
                  style={styles.goalInput}
                  value={goalInput}
                  onChangeText={setGoalInput}
                  keyboardType="numeric"
                  maxLength={4}
                />
                <TouchableOpacity style={styles.saveGoalBtn} onPress={handleSaveGoal} activeOpacity={0.8}>
                  <Text style={styles.saveGoalBtnText}>Set</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>

          {/* Section: Overlay Display */}
          <Text style={styles.sectionHeader}>FLOATING COUNTER</Text>
          <View style={styles.card}>
            <View style={styles.row}>
              <View style={{ flex: 1 }}>
                <Text style={styles.rowTitle}>Show Live Pill Overlay</Text>
                <Text style={styles.rowSubtitle}>
                  Real-time counter pill with dynamic brain status
                </Text>
              </View>
              <Switch
                value={settings.overlayEnabled}
                onValueChange={toggleOverlay}
                trackColor={{ false: 'rgba(0,0,0,0.12)', true: colors.c1 }}
                thumbColor={settings.overlayEnabled ? colors.white : '#E2E8F0'}
              />
            </View>
          </View>

          {/* Section: Android Permissions Management */}
          <Text style={styles.sectionHeader}>PERMISSIONS</Text>
          <View style={styles.card}>
            <TouchableOpacity
              style={styles.permRow}
              onPress={() => ScrollCounterModule.openAccessibilitySettings()}
            >
              <Text style={styles.permRowTitle}>Accessibility Settings</Text>
              <Icon name="chevronRight" size={15} color={colors.textSecondary} strokeWidth={2.2} />
            </TouchableOpacity>

            <View style={styles.divider} />

            <TouchableOpacity
              style={styles.permRow}
              onPress={() => ScrollCounterModule.openOverlaySettings()}
            >
              <Text style={styles.permRowTitle}>Overlay (Display over other apps)</Text>
              <Icon name="chevronRight" size={15} color={colors.textSecondary} strokeWidth={2.2} />
            </TouchableOpacity>

            <View style={styles.divider} />

            <TouchableOpacity
              style={styles.permRow}
              onPress={() => ScrollCounterModule.openUsageAccessSettings()}
            >
              <Text style={styles.permRowTitle}>Usage Access Settings</Text>
              <Icon name="chevronRight" size={15} color={colors.textSecondary} strokeWidth={2.2} />
            </TouchableOpacity>

            <View style={styles.divider} />

            <TouchableOpacity
              style={styles.permRow}
              onPress={() => ScrollCounterModule.openBatteryOptimizationSettings()}
            >
              <View style={{ flex: 1 }}>
                <Text style={styles.permRowTitle}>Battery Saver Exemption</Text>
                <Text style={styles.rowSubtitle}>Prevent Android from freezing counter overlay</Text>
              </View>
              <Icon name="chevronRight" size={15} color={colors.textSecondary} strokeWidth={2.2} />
            </TouchableOpacity>
          </View>

          {/* Section: Home Screen Widget */}
          <Text style={styles.sectionHeader}>HOME SCREEN WIDGET</Text>
          <View style={styles.card}>
            <TouchableOpacity
              style={styles.permRow}
              onPress={() => navigation.navigate('WidgetPrompt')}
            >
              <View style={{ flex: 1 }}>
                <Text style={styles.permRowTitle}>Add Home Screen Widget</Text>
                <Text style={styles.rowSubtitle}>View live reels & streak directly on your phone</Text>
              </View>
              <Icon name="chevronRight" size={15} color={colors.textSecondary} strokeWidth={2.2} />
            </TouchableOpacity>
          </View>

          {/* Section: Privacy & Compliance */}
          <Text style={styles.sectionHeader}>PRIVACY & COMPLIANCE</Text>
          <View style={styles.card}>
            <TouchableOpacity
              style={styles.permRow}
              onPress={() => navigation.navigate('PrivacyPolicy')}
            >
              <Text style={styles.permRowTitle}>Privacy Policy</Text>
              <Icon name="chevronRight" size={15} color={colors.textSecondary} strokeWidth={2.2} />
            </TouchableOpacity>
          </View>

          {/* Section: Community & Social Links */}
          <Text style={styles.sectionHeader}>COMMUNITY & CONNECT</Text>
          <View style={styles.card}>
            <Text style={[styles.rowSubtitle, { marginBottom: 12 }]}>
              Join the Brainuse community and follow our latest updates
            </Text>
            <SocialLinks
              links={[
                { name: 'youtube', href: 'https://youtube.com', label: 'YouTube' },
                { name: 'instagram', href: 'https://instagram.com', label: 'Instagram' },
                { name: 'twitter', href: 'https://x.com', label: 'X' },
                { name: 'github', href: 'https://github.com', label: 'GitHub' },
                { name: 'discord', href: 'https://discord.com', label: 'Discord' },
              ]}
              variant="pills"
              showLabels
            />
          </View>

          {/* Account Actions */}
          <View style={styles.accountSection}>
            {isAuthenticated ? (
              <>
                <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout} activeOpacity={0.8}>
                  <Text style={styles.logoutBtnText}>Sign Out</Text>
                </TouchableOpacity>

                <TouchableOpacity style={styles.deleteBtn} onPress={handleDeleteAccount} activeOpacity={0.8}>
                  <Text style={styles.deleteBtnText}>Delete Account & Data</Text>
                </TouchableOpacity>
              </>
            ) : (
              <TouchableOpacity
                style={styles.loginBtn}
                onPress={() => navigation.replace('Auth')}
                activeOpacity={0.8}
              >
                <Text style={styles.loginBtnText}>Sign In / Register</Text>
              </TouchableOpacity>
            )}
          </View>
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
  userCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.92)',
    borderRadius: borderRadius.lg,
    padding: spacing.md,
    marginVertical: spacing.md,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.85)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 2,
  },
  userAvatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.c1,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.md,
  },
  avatarText: {
    color: colors.white,
    fontSize: fontSize.lg,
    fontWeight: fontWeight.bold,
  },
  userInfo: {
    flex: 1,
  },
  userName: {
    color: colors.textPrimary,
    fontSize: fontSize.md,
    fontWeight: fontWeight.semibold,
  },
  userEmail: {
    color: colors.textSecondary,
    fontSize: fontSize.xs,
  },
  sectionHeader: {
    color: colors.textPrimary,
    fontSize: fontSize.xs,
    fontWeight: fontWeight.bold,
    letterSpacing: 1,
    marginTop: spacing.lg,
    marginBottom: spacing.xs,
  },
  card: {
    backgroundColor: 'rgba(255, 255, 255, 0.92)',
    borderRadius: borderRadius.lg,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.85)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 2,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: spacing.xs,
  },
  rowLabelGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  rowIconBox: {
    width: 32,
    height: 32,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.sm + 4,
  },
  rowTitle: {
    color: colors.textPrimary,
    fontSize: fontSize.sm,
    fontWeight: fontWeight.medium,
  },
  rowSubtitle: {
    color: colors.textSecondary,
    fontSize: fontSize.xs,
    marginTop: 2,
  },
  divider: {
    height: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.06)',
    marginVertical: spacing.sm,
  },
  goalInputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  goalInput: {
    backgroundColor: '#F8FAFC',
    borderRadius: borderRadius.sm,
    color: colors.textPrimary,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    width: 60,
    textAlign: 'center',
    borderWidth: 1,
    borderColor: 'rgba(0, 0, 0, 0.12)',
    fontSize: fontSize.sm,
    fontWeight: fontWeight.bold,
  },
  saveGoalBtn: {
    backgroundColor: colors.c1,
    borderRadius: borderRadius.sm,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs + 2,
  },
  saveGoalBtnText: {
    color: colors.white,
    fontSize: fontSize.xs,
    fontWeight: fontWeight.bold,
  },
  permRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: spacing.xs,
  },
  permRowTitle: {
    color: colors.textPrimary,
    fontSize: fontSize.sm,
  },
  accountSection: {
    marginTop: spacing.xl,
    gap: spacing.sm,
  },
  loginBtn: {
    backgroundColor: colors.c1,
    borderRadius: borderRadius.md,
    paddingVertical: spacing.md,
    alignItems: 'center',
    shadowColor: colors.c1,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 3,
  },
  loginBtnText: {
    color: colors.white,
    fontSize: fontSize.sm,
    fontWeight: fontWeight.bold,
  },
  logoutBtn: {
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    borderRadius: borderRadius.md,
    paddingVertical: spacing.md,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.85)',
  },
  logoutBtnText: {
    color: colors.textSecondary,
    fontSize: fontSize.sm,
    fontWeight: fontWeight.semibold,
  },
  deleteBtn: {
    borderRadius: borderRadius.md,
    paddingVertical: spacing.md,
    alignItems: 'center',
  },
  deleteBtnText: {
    color: colors.error,
    fontSize: fontSize.xs,
    fontWeight: fontWeight.medium,
  },
});
