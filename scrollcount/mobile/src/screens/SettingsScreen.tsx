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
  Image,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../types';
import { useSettingsStore } from '../store/useSettingsStore';
import { useAuthStore } from '../store/useAuthStore';
import { statsApi } from '../api/stats';
import { AppBackground } from '../components/AppBackground';
import ScrollCounterModule from '../native/ScrollCounterModule';
import { useTheme, spacing, borderRadius, fontSize, fontWeight } from '../theme/theme';
import type { ThemePreference } from '../types';
import { Icon } from '../components/Icon';
import { SocialLinks } from '../components/SocialLinks';
import { showDialog } from '../components/AppDialog';

export const SettingsScreen: React.FC = () => {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { colors, isDark, themePreference, setThemePreference } = useTheme();
  const { settings, toggleAppTracking, toggleOverlay, setDailyLimit } = useSettingsStore();
  const { user, isAuthenticated, logout } = useAuthStore();
  const [goalInput, setGoalInput] = useState(settings.dailyLimitGoal.toString());

  const cardStyle = [styles.card, { backgroundColor: colors.card, borderColor: colors.borderCard }];
  const sectionHeaderStyle = [styles.sectionHeader, { color: colors.textSecondary }];
  const titleStyle = [styles.rowTitle, { color: colors.textPrimary }];
  const subtitleStyle = [styles.rowSubtitle, { color: colors.textSecondary }];
  const dividerStyle = [styles.divider, { backgroundColor: colors.divider }];
  const permRowTitleStyle = [styles.permRowTitle, { color: colors.textPrimary }];

  const handleSaveGoal = () => {
    const parsed = parseInt(goalInput, 10);
    if (isNaN(parsed) || parsed < 1) {
      showDialog({
        title: 'Invalid Goal',
        message: 'Please enter a valid number of reels (at least 1).',
        icon: 'warning',
        tone: 'warning',
      });
      return;
    }
    setDailyLimit(parsed);
    showDialog({
      title: 'Saved',
      message: `Daily limit set to ${parsed} reels.`,
      icon: 'check',
      tone: 'success',
    });
  };

  const handleLogout = async () => {
    showDialog({
      title: 'Sign Out',
      message: 'Are you sure you want to sign out?',
      icon: 'logout',
      tone: 'destructive',
      buttons: [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Sign Out',
          style: 'destructive',
          onPress: async () => {
            await logout();
            navigation.replace('Auth');
          },
        },
      ],
    });
  };

  const handleDeleteAccount = () => {
    showDialog({
      title: 'Delete Account & Data',
      message:
        'This will permanently delete your account and all synced stats from the server. Local data will remain on this device until you uninstall the app. This action CANNOT be undone.',
      icon: 'trash',
      tone: 'destructive',
      buttons: [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete Permanently',
          style: 'destructive',
          onPress: async () => {
            try {
              await statsApi.deleteAccount();
              await logout();
              showDialog({
                title: 'Account Deleted',
                message: 'All your data has been permanently erased.',
                icon: 'check',
                tone: 'success',
                buttons: [{ text: 'OK', onPress: () => navigation.replace('Auth') }],
              });
            } catch (err: any) {
              showDialog({
                title: 'Error',
                message: err.message || 'Failed to delete account.',
                icon: 'warning',
                tone: 'destructive',
              });
            }
          },
        },
      ],
    });
  };

  return (
    <AppBackground>
      <SafeAreaView style={styles.safeArea}>
        <ScrollView contentContainerStyle={styles.container}>
          {/* Header */}
          <View style={styles.header}>
            <View style={styles.headerTopRow}>
              <TouchableOpacity
                style={[
                  styles.backBtn,
                  {
                    backgroundColor: isDark ? 'rgba(255, 255, 255, 0.08)' : 'rgba(0, 0, 0, 0.06)',
                    borderColor: isDark ? 'rgba(255, 255, 255, 0.15)' : 'rgba(0, 0, 0, 0.08)',
                  },
                ]}
                onPress={() => {
                  if (navigation.canGoBack()) {
                    navigation.goBack();
                  } else {
                    (navigation as any).navigate('Dashboard');
                  }
                }}
                activeOpacity={0.7}
              >
                <Icon name="chevronLeft" size={20} color={colors.textPrimary} strokeWidth={2.4} />
              </TouchableOpacity>
              <Text
                style={[
                  styles.title,
                  {
                    color: colors.textPrimary,
                    textShadowColor: isDark ? 'rgba(0, 0, 0, 0.25)' : 'transparent',
                  },
                ]}
              >
                Settings
              </Text>
            </View>
            <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
              Customize your tracking preferences & goals
            </Text>
          </View>

          {/* User Card */}
          {isAuthenticated && user && (
            <View style={[styles.userCard, { backgroundColor: colors.card, borderColor: colors.borderCard }]}>
              {user.picture ? (
                <Image
                  source={{ uri: user.picture }}
                  style={styles.userAvatarImage}
                  resizeMode="cover"
                />
              ) : (
                <View style={styles.userAvatar}>
                  <Text style={styles.avatarText}>{user.name.charAt(0).toUpperCase()}</Text>
                </View>
              )}
              <View style={styles.userInfo}>
                <Text style={[styles.userName, { color: colors.textPrimary }]}>{user.name}</Text>
                <Text style={[styles.userEmail, { color: colors.textSecondary }]}>{user.email}</Text>
              </View>
            </View>
          )}

          {/* Section: Appearance (System / Light / Dark) */}
          <Text style={sectionHeaderStyle}>APPEARANCE</Text>
          <View style={cardStyle}>
            {/* Descriptive row */}
            <View style={styles.row}>
              <View style={styles.rowLabelGroup}>
                <View
                  style={[
                    styles.rowIconBox,
                    { backgroundColor: (isDark ? colors.accent : colors.c1) + '22' },
                  ]}
                >
                  <Icon
                    name={isDark ? 'moon' : 'sun'}
                    size={17}
                    color={isDark ? colors.accent : colors.c1}
                    strokeWidth={2}
                  />
                </View>
                <View>
                  <Text style={titleStyle}>App Theme</Text>
                  <Text style={subtitleStyle}>
                    {themePreference === 'system'
                      ? 'Following your device theme'
                      : themePreference === 'dark'
                      ? 'Pure black active'
                      : 'Warm ivory daylight active'}
                  </Text>
                </View>
              </View>
            </View>

            {/* 3-option segmented control */}
            <View style={[
              styles.themeSegment,
              { backgroundColor: isDark ? 'rgba(255,255,255,0.06)' : '#F5F3EF', borderColor: isDark ? 'rgba(255,255,255,0.1)' : '#E8E5DF' }
            ]}>
              {(
                [
                  { pref: 'system' as ThemePreference, label: 'System', icon: 'settings' as const },
                  { pref: 'light'  as ThemePreference, label: 'Light',  icon: 'sun' as const },
                  { pref: 'dark'   as ThemePreference, label: 'Dark',   icon: 'moon' as const },
                ]
              ).map(({ pref, label, icon }) => {
                const active = themePreference === pref;
                const iconColor = active ? colors.c1 : colors.textSecondary;
                return (
                  <TouchableOpacity
                    key={pref}
                    style={[
                      styles.themeSegmentBtn,
                      active && {
                        backgroundColor: isDark ? '#121212' : '#FFFFFF',
                        borderColor: active ? colors.c1 : 'transparent',
                        borderWidth: 1.5,
                        shadowColor: '#000',
                        shadowOffset: { width: 0, height: 1 },
                        shadowOpacity: 0.1,
                        shadowRadius: 3,
                        elevation: 2,
                      },
                    ]}
                    onPress={() => setThemePreference(pref)}
                    activeOpacity={0.7}
                  >
                    <Icon name={icon} size={12} color={iconColor} style={{ marginRight: 5 }} />
                    <Text
                      style={[
                        styles.themeSegmentText,
                        {
                          color: active ? colors.c1 : colors.textSecondary,
                          fontWeight: active ? '800' : '500',
                        },
                      ]}
                    >
                      {label}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>

          {/* Section: Tracked Apps */}
          <Text style={sectionHeaderStyle}>TRACKED APPS</Text>
          <View style={cardStyle}>
            <View style={styles.row}>
              <View style={styles.rowLabelGroup}>
                <View style={[styles.rowIconBox, { backgroundColor: colors.igPink + '1A' }]}>
                  <Icon name="instagram" size={17} color={colors.igPink} strokeWidth={2} />
                </View>
                <View>
                  <Text style={titleStyle}>Instagram Reels</Text>
                  <Text style={subtitleStyle}>com.instagram.android</Text>
                </View>
              </View>
              <Switch
                value={settings.trackedApps.instagram}
                onValueChange={() => toggleAppTracking('instagram')}
                trackColor={{ false: isDark ? 'rgba(255,255,255,0.18)' : '#D1D5DB', true: colors.c1 }}
                thumbColor={colors.white}
              />
            </View>

            <View style={dividerStyle} />

            <View style={styles.row}>
              <View style={styles.rowLabelGroup}>
                <View style={[styles.rowIconBox, { backgroundColor: colors.fbBlue + '1A' }]}>
                  <Icon name="facebook" size={17} color={colors.fbBlue} strokeWidth={2} />
                </View>
                <View>
                  <Text style={titleStyle}>Facebook Videos</Text>
                  <Text style={subtitleStyle}>com.facebook.katana</Text>
                </View>
              </View>
              <Switch
                value={settings.trackedApps.facebook}
                onValueChange={() => toggleAppTracking('facebook')}
                trackColor={{ false: isDark ? 'rgba(255,255,255,0.18)' : '#D1D5DB', true: colors.c1 }}
                thumbColor={colors.white}
              />
            </View>

            <View style={dividerStyle} />

            <View style={styles.row}>
              <View style={styles.rowLabelGroup}>
                <View style={[styles.rowIconBox, { backgroundColor: colors.ytRed + '1A' }]}>
                  <Icon name="youtube" size={17} color={colors.ytRed} strokeWidth={2} />
                </View>
                <View>
                  <Text style={titleStyle}>YouTube Shorts</Text>
                  <Text style={subtitleStyle}>com.google.android.youtube</Text>
                </View>
              </View>
              <Switch
                value={settings.trackedApps.youtube}
                onValueChange={() => toggleAppTracking('youtube')}
                trackColor={{ false: isDark ? 'rgba(255,255,255,0.18)' : '#D1D5DB', true: colors.c1 }}
                thumbColor={colors.white}
              />
            </View>
          </View>

          {/* Section: Goal & Limits */}
          <Text style={sectionHeaderStyle}>GOALS & LIMITS</Text>
          <View style={cardStyle}>
            <View style={styles.row}>
              <View style={{ flex: 1 }}>
                <Text style={titleStyle}>Daily Reel Limit</Text>
                <Text style={subtitleStyle}>Alert triggers when you exceed this goal</Text>
              </View>
              <View style={styles.goalInputRow}>
                <TextInput
                  style={[
                    styles.goalInput,
                    {
                      backgroundColor: colors.inputBg,
                      borderColor: colors.inputBorder,
                      color: colors.textPrimary,
                    },
                  ]}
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

            {/* Quick Presets */}
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 12, paddingTop: 12, borderTopWidth: 1, borderTopColor: colors.divider }}>
              {[25, 50, 75, 100, 150, 200, 300].map((val) => {
                const isSelected = settings.dailyLimitGoal === val;
                return (
                  <TouchableOpacity
                    key={val}
                    style={{
                      paddingHorizontal: 12,
                      paddingVertical: 6,
                      borderRadius: 14,
                      backgroundColor: isSelected ? colors.c1 : colors.inputBg,
                      borderWidth: 1,
                      borderColor: isSelected ? colors.c1 : colors.inputBorder,
                    }}
                    onPress={() => {
                      setGoalInput(val.toString());
                      setDailyLimit(val);
                      showDialog({
                        title: 'Saved',
                        message: `Daily limit set to ${val} reels.`,
                        icon: 'check',
                        tone: 'success',
                      });
                    }}
                    activeOpacity={0.7}
                  >
                    <Text
                      style={{
                        color: isSelected ? '#FFFFFF' : colors.textPrimary,
                        fontSize: 12,
                        fontWeight: isSelected ? '700' : '500',
                      }}
                    >
                      {val}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>

          {/* Section: Overlay Display */}
          <Text style={sectionHeaderStyle}>FLOATING COUNTER</Text>
          <View style={cardStyle}>
            <View style={styles.row}>
              <View style={{ flex: 1 }}>
                <Text style={titleStyle}>Show Live Pill Overlay</Text>
                <Text style={subtitleStyle}>
                  Real-time counter pill with dynamic brain status
                </Text>
              </View>
              <Switch
                value={settings.overlayEnabled}
                onValueChange={toggleOverlay}
                trackColor={{ false: isDark ? 'rgba(255,255,255,0.18)' : '#D1D5DB', true: colors.c1 }}
                thumbColor={colors.white}
              />
            </View>
          </View>

          {/* Section: Android Permissions Management */}
          <Text style={sectionHeaderStyle}>PERMISSIONS</Text>
          <View style={cardStyle}>
            <TouchableOpacity
              style={styles.permRow}
              onPress={() => ScrollCounterModule.openAccessibilitySettings()}
            >
              <Text style={permRowTitleStyle}>Accessibility Settings</Text>
              <Icon name="chevronRight" size={15} color={colors.textSecondary} strokeWidth={2.2} />
            </TouchableOpacity>

            <View style={dividerStyle} />

            <TouchableOpacity
              style={styles.permRow}
              onPress={() => ScrollCounterModule.openOverlaySettings()}
            >
              <Text style={permRowTitleStyle}>Overlay (Display over other apps)</Text>
              <Icon name="chevronRight" size={15} color={colors.textSecondary} strokeWidth={2.2} />
            </TouchableOpacity>

            <View style={dividerStyle} />

            <TouchableOpacity
              style={styles.permRow}
              onPress={() => ScrollCounterModule.openUsageAccessSettings()}
            >
              <Text style={permRowTitleStyle}>Usage Access Settings</Text>
              <Icon name="chevronRight" size={15} color={colors.textSecondary} strokeWidth={2.2} />
            </TouchableOpacity>

            <View style={dividerStyle} />

            <TouchableOpacity
              style={styles.permRow}
              onPress={() => ScrollCounterModule.openBatteryOptimizationSettings()}
            >
              <View style={{ flex: 1 }}>
                <Text style={permRowTitleStyle}>Battery Saver Exemption</Text>
                <Text style={subtitleStyle}>Prevent Android from freezing counter overlay</Text>
              </View>
              <Icon name="chevronRight" size={15} color={colors.textSecondary} strokeWidth={2.2} />
            </TouchableOpacity>
          </View>

          {/* Section: Home Screen Widget */}
          <Text style={sectionHeaderStyle}>HOME SCREEN WIDGET</Text>
          <View style={cardStyle}>
            <TouchableOpacity
              style={styles.permRow}
              onPress={() => navigation.navigate('WidgetPrompt')}
            >
              <View style={{ flex: 1 }}>
                <Text style={permRowTitleStyle}>Add Home Screen Widget</Text>
                <Text style={subtitleStyle}>View live reels & streak directly on your phone</Text>
              </View>
              <Icon name="chevronRight" size={15} color={colors.textSecondary} strokeWidth={2.2} />
            </TouchableOpacity>
          </View>

          {/* Section: Privacy & Compliance */}
          <Text style={sectionHeaderStyle}>PRIVACY & COMPLIANCE</Text>
          <View style={cardStyle}>
            <TouchableOpacity
              style={styles.permRow}
              onPress={() => navigation.navigate('PrivacyPolicy')}
            >
              <Text style={permRowTitleStyle}>Privacy Policy</Text>
              <Icon name="chevronRight" size={15} color={colors.textSecondary} strokeWidth={2.2} />
            </TouchableOpacity>
          </View>

          {/* Section: Community & Social Links */}
          <Text style={sectionHeaderStyle}>COMMUNITY & CONNECT</Text>
          <View style={cardStyle}>
            <Text style={[subtitleStyle, { marginBottom: 12 }]}>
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
                <TouchableOpacity
                  style={[
                    styles.logoutBtn,
                    {
                      backgroundColor: isDark ? 'rgba(255, 255, 255, 0.12)' : '#FFFFFF',
                      borderColor: isDark ? 'rgba(255, 255, 255, 0.22)' : '#E8E5DF',
                    },
                  ]}
                  onPress={handleLogout}
                  activeOpacity={0.8}
                >
                  <Text style={[styles.logoutBtnText, { color: colors.textPrimary }]}>Sign Out</Text>
                </TouchableOpacity>

                <TouchableOpacity style={styles.deleteBtn} onPress={handleDeleteAccount} activeOpacity={0.8}>
                  <Text style={styles.deleteBtnText}>Delete Account & Data</Text>
                </TouchableOpacity>
              </>
            ) : (
              <TouchableOpacity
                style={[styles.loginBtn, { backgroundColor: isDark ? '#FFFFFF' : colors.c1 }]}
                onPress={() => navigation.replace('Auth')}
                activeOpacity={0.8}
              >
                <Text style={[styles.loginBtnText, { color: isDark ? '#F43F6F' : '#FFFFFF' }]}>
                  Sign In / Register
                </Text>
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
  headerTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  backBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: {
    color: '#FFFFFF',
    fontSize: fontSize.xxl,
    fontWeight: fontWeight.bold,
    textShadowColor: 'rgba(0, 0, 0, 0.25)',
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
    borderRadius: borderRadius.lg,
    padding: spacing.md,
    marginVertical: spacing.md,
    borderWidth: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 3,
  },
  userAvatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#F43F6F',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.md,
  },
  userAvatarImage: {
    width: 44,
    height: 44,
    borderRadius: 22,
    marginRight: spacing.md,
    backgroundColor: '#1E1E1E',
  },
  avatarText: {
    color: '#FFFFFF',
    fontSize: fontSize.lg,
    fontWeight: fontWeight.bold,
  },
  userInfo: {
    flex: 1,
  },
  userName: {
    fontSize: fontSize.md,
    fontWeight: fontWeight.semibold,
  },
  userEmail: {
    fontSize: fontSize.xs,
  },
  sectionHeader: {
    fontSize: fontSize.xs,
    fontWeight: fontWeight.bold,
    letterSpacing: 1,
    marginTop: spacing.lg,
    marginBottom: spacing.xs,
  },
  card: {
    borderRadius: borderRadius.lg,
    padding: spacing.md,
    borderWidth: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 3,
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
    fontSize: fontSize.sm,
    fontWeight: fontWeight.medium,
  },
  rowSubtitle: {
    fontSize: fontSize.xs,
    marginTop: 2,
  },
  divider: {
    height: 1,
    marginVertical: spacing.sm,
  },
  goalInputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  goalInput: {
    borderRadius: borderRadius.sm,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    width: 60,
    textAlign: 'center',
    borderWidth: 1,
    fontSize: fontSize.sm,
    fontWeight: fontWeight.bold,
  },
  saveGoalBtn: {
    backgroundColor: '#F43F6F',
    borderRadius: borderRadius.sm,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs + 2,
  },
  saveGoalBtnText: {
    color: '#FFFFFF',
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
    fontSize: fontSize.sm,
    fontWeight: fontWeight.medium,
  },
  accountSection: {
    marginTop: spacing.xl,
    gap: spacing.sm,
  },
  logoutBtn: {
    backgroundColor: 'rgba(255, 255, 255, 0.12)',
    borderRadius: borderRadius.full,
    paddingVertical: 14,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.22)',
  },
  logoutBtnText: {
    color: '#FFFFFF',
    fontSize: fontSize.sm,
    fontWeight: fontWeight.semibold,
  },
  deleteBtn: {
    backgroundColor: 'rgba(239, 68, 68, 0.12)',
    borderRadius: borderRadius.full,
    paddingVertical: 14,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(239, 68, 68, 0.35)',
  },
  deleteBtnText: {
    color: '#EF4444',
    fontSize: fontSize.sm,
    fontWeight: fontWeight.semibold,
  },
  loginBtn: {
    backgroundColor: '#FFFFFF',
    borderRadius: borderRadius.full,
    paddingVertical: 14,
    alignItems: 'center',
  },
  loginBtnText: {
    color: '#F43F6F',
    fontSize: fontSize.sm,
    fontWeight: fontWeight.bold,
  },

  // ── Theme Segmented Control ─────────────────────────────────────
  themeSegment: {
    flexDirection: 'row',
    borderRadius: borderRadius.md,
    padding: 4,
    marginTop: 10,
    gap: 4,
    borderWidth: 1,
  },
  themeSegmentBtn: {
    flex: 1,
    flexDirection: 'row',
    paddingVertical: 9,
    borderRadius: borderRadius.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  themeSegmentText: {
    fontSize: fontSize.xs,
    letterSpacing: 0.2,
  },
});
