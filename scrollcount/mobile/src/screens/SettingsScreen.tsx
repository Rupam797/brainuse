import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  SafeAreaView,
  Image,
  StatusBar,
  Platform,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { RootStackParamList, ThemePreference } from '../types';
import { useSettingsStore } from '../store/useSettingsStore';
import { useAuthStore } from '../store/useAuthStore';
import { useSubscriptionStore } from '../store/useSubscriptionStore';
import { statsApi } from '../api/stats';
import ScrollCounterModule from '../native/ScrollCounterModule';
import { useTheme, borderRadius } from '../theme/theme';
import { Icon, type IconName } from '../components/Icon';
import { SocialLinks } from '../components/SocialLinks';
import { showDialog } from '../components/AppDialog';
import { ToggleSwitch } from '../components/ToggleSwitch';

export const SettingsScreen: React.FC = () => {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { colors, isDark, themePreference, setThemePreference } = useTheme();
  const { settings, toggleAppTracking, toggleOverlay, toggleAutoBlock, setDailyLimit } =
    useSettingsStore();
  const { user, isAuthenticated, logout } = useAuthStore();
  const { subscription } = useSubscriptionStore();
  const [goalInput, setGoalInput] = useState(settings.dailyLimitGoal.toString());

  // ── Brainuse Unified Palette (Pure Black Dark / Warm Ivory Light) ──
  const bgColor = isDark ? '#000000' : '#FAF8F5';
  const cardBg = isDark ? '#121212' : '#FFFFFF';
  const cardBorder = isDark ? 'rgba(255, 255, 255, 0.09)' : '#ECE6DC';
  const textPrimary = isDark ? '#FFFFFF' : '#1E2022';
  const textSecondary = isDark ? '#9E9E9E' : '#6B7280';
  const dividerColor = isDark ? 'rgba(255, 255, 255, 0.07)' : '#F2EDE5';
  const coralIconBg = isDark ? 'rgba(250, 133, 114, 0.14)' : '#FDEBE7';
  const segmentBg = isDark ? '#141414' : '#F2EDE5';
  const segmentBorder = isDark ? 'rgba(255, 255, 255, 0.07)' : '#E7E0D5';
  const inputBg = isDark ? '#181818' : '#FAF8F5';
  const inputBorder = isDark ? 'rgba(255, 255, 255, 0.12)' : '#E2DBD0';

  const cardStyle = [
    styles.card,
    { backgroundColor: cardBg, borderColor: cardBorder },
  ];
  const sectionHeaderStyle = [styles.sectionHeader, { color: textSecondary }];
  const titleStyle = [styles.rowTitle, { color: textPrimary }];
  const subtitleStyle = [styles.rowSubtitle, { color: textSecondary }];
  const dividerStyle = [styles.divider, { backgroundColor: dividerColor }];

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

  const permissionItems: Array<{
    title: string;
    subtitle?: string;
    icon: IconName;
    onPress: () => void;
  }> = [
    {
      title: 'Accessibility Settings',
      subtitle: 'Required to detect Reels & auto-lock apps',
      icon: 'settings',
      onPress: () => ScrollCounterModule.openAccessibilitySettings(),
    },
    {
      title: 'Overlay Display',
      subtitle: 'Display floating counter over other apps',
      icon: 'eye',
      onPress: () => ScrollCounterModule.openOverlaySettings(),
    },
    {
      title: 'Usage Access',
      subtitle: 'Accurate screen time tracking',
      icon: 'insightsChart',
      onPress: () => ScrollCounterModule.openUsageAccessSettings(),
    },
    {
      title: 'Battery Saver Exemption',
      subtitle: 'Prevent Android from stopping background tracking',
      icon: 'bolt',
      onPress: () => ScrollCounterModule.openBatteryOptimizationSettings(),
    },
  ];

  return (
    <View style={[styles.root, { backgroundColor: bgColor }]}>
      <StatusBar
        barStyle={isDark ? 'light-content' : 'dark-content'}
        backgroundColor={bgColor}
        translucent={Platform.OS === 'android'}
      />
      <SafeAreaView style={[styles.safeArea, { backgroundColor: bgColor }]}>
        <ScrollView
          contentContainerStyle={styles.container}
          showsVerticalScrollIndicator={false}
        >
          {/* ── Header (Matches Battle & Insights) ──────────────── */}
          <View style={styles.header}>
            <View style={styles.headerTopRow}>
              <View style={styles.headerLeft}>
                <View style={[styles.headerIconSquare, { backgroundColor: coralIconBg }]}>
                  <Icon name="settingsGear" size={18} color="#FA8572" strokeWidth={2} />
                </View>
                <Text style={[styles.title, { color: textPrimary }]}>Settings</Text>
              </View>

              <TouchableOpacity
                style={[
                  styles.headerProPill,
                  {
                    backgroundColor: subscription.pro
                      ? 'rgba(74, 222, 128, 0.14)'
                      : coralIconBg,
                    borderColor: subscription.pro
                      ? 'rgba(74, 222, 128, 0.35)'
                      : 'rgba(250, 133, 114, 0.35)',
                  },
                ]}
                onPress={() => navigation.navigate('Subscription')}
                activeOpacity={0.8}
              >
                <Icon
                  name="crown"
                  size={13}
                  color={subscription.pro ? '#4ADE80' : '#FA8572'}
                />
                <Text
                  style={[
                    styles.headerProPillText,
                    { color: subscription.pro ? '#4ADE80' : '#FA8572' },
                  ]}
                >
                  {subscription.pro ? 'PRO' : 'GO PRO'}
                </Text>
              </TouchableOpacity>
            </View>
            <Text style={[styles.subtitle, { color: textSecondary }]}>
              Customize preferences, limits & focus protection
            </Text>
          </View>

          {/* ── User Card ────────────────────────────────────────── */}
          {isAuthenticated && user && (
            <View style={[styles.userCard, { backgroundColor: cardBg, borderColor: cardBorder }]}>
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
                <Text style={[styles.userName, { color: textPrimary }]} numberOfLines={1}>
                  {user.name}
                </Text>
                <Text style={[styles.userEmail, { color: textSecondary }]} numberOfLines={1}>
                  {user.email}
                </Text>
              </View>
              <View
                style={[
                  styles.syncPill,
                  { backgroundColor: 'rgba(74, 222, 128, 0.14)' },
                ]}
              >
                <View style={styles.syncDot} />
                <Text style={styles.syncText}>Synced</Text>
              </View>
            </View>
          )}

          {/* ── Subscription Banner Card ─────────────────────────── */}
          <Text style={sectionHeaderStyle}>SUBSCRIPTION</Text>
          <TouchableOpacity
            style={[
              styles.proCard,
              {
                backgroundColor: isDark ? '#181110' : '#FFF4F1',
                borderColor: isDark ? 'rgba(250, 133, 114, 0.30)' : 'rgba(250, 133, 114, 0.35)',
              },
            ]}
            onPress={() => navigation.navigate('Subscription')}
            activeOpacity={0.85}
          >
            <View style={[styles.proCrownBox, { backgroundColor: coralIconBg }]}>
              <Icon name="crown" size={20} color="#FA8572" />
            </View>
            <View style={{ flex: 1, marginRight: 10 }}>
              <Text style={[styles.rowTitle, { color: textPrimary, fontWeight: '700' }]}>
                {subscription.pro ? 'Brainuse Pro Active' : 'Upgrade to Brainuse Pro'}
              </Text>
              <Text style={subtitleStyle}>
                {subscription.pro
                  ? subscription.planCode === 'pro_trial'
                    ? '7-Day Free Trial • Auto-Lock included'
                    : 'Auto-Lock IG, FB & YT on limit active'
                  : 'Auto-close Facebook, IG & YT when limit hits'}
              </Text>
            </View>
            <View
              style={[
                styles.proActionPill,
                {
                  backgroundColor: subscription.pro
                    ? 'rgba(74, 222, 128, 0.16)'
                    : '#FA8572',
                },
              ]}
            >
              <Text
                style={[
                  styles.proActionPillText,
                  { color: subscription.pro ? '#4ADE80' : '#FFFFFF' },
                ]}
              >
                {subscription.pro ? 'MANAGE' : '70% OFF'}
              </Text>
            </View>
          </TouchableOpacity>

          {/* ── Appearance (System / Light / Dark) ───────────────── */}
          <Text style={sectionHeaderStyle}>APPEARANCE</Text>
          <View style={cardStyle}>
            <View style={styles.row}>
              <View style={styles.rowLabelGroup}>
                <View style={[styles.rowIconBox, { backgroundColor: coralIconBg }]}>
                  <Icon name={isDark ? 'moon' : 'sun'} size={17} color="#FA8572" strokeWidth={2} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={titleStyle}>App Theme</Text>
                  <Text style={subtitleStyle}>
                    {themePreference === 'system'
                      ? 'Following your device theme'
                      : themePreference === 'dark'
                      ? 'Pure AMOLED black active'
                      : 'Warm ivory daylight active'}
                  </Text>
                </View>
              </View>
            </View>

            <View
              style={[
                styles.themeSegment,
                { backgroundColor: segmentBg, borderColor: segmentBorder },
              ]}
            >
              {(
                [
                  { pref: 'system' as ThemePreference, label: 'System', icon: 'settings' as const },
                  { pref: 'light' as ThemePreference, label: 'Light', icon: 'sun' as const },
                  { pref: 'dark' as ThemePreference, label: 'Dark', icon: 'moon' as const },
                ]
              ).map(({ pref, label, icon }) => {
                const active = themePreference === pref;
                return (
                  <TouchableOpacity
                    key={pref}
                    style={[
                      styles.themeSegmentBtn,
                      active && { backgroundColor: '#FA8572' },
                    ]}
                    onPress={() => setThemePreference(pref)}
                    activeOpacity={0.8}
                  >
                    <Icon
                      name={icon}
                      size={13}
                      color={active ? '#FFFFFF' : textSecondary}
                      style={{ marginRight: 5 }}
                    />
                    <Text
                      style={[
                        styles.themeSegmentText,
                        {
                          color: active ? '#FFFFFF' : textSecondary,
                          fontWeight: active ? '700' : '600',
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

          {/* ── Tracked Apps ─────────────────────────────────────── */}
          <Text style={sectionHeaderStyle}>TRACKED APPS</Text>
          <View style={cardStyle}>
            <View style={styles.row}>
              <View style={styles.rowLabelGroup}>
                <View
                  style={[
                    styles.rowIconBox,
                    { backgroundColor: isDark ? 'rgba(225, 48, 108, 0.14)' : '#FDECF2' },
                  ]}
                >
                  <Icon name="instagramFavicon" size={18} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={titleStyle}>Instagram Reels</Text>
                  <Text style={subtitleStyle}>com.instagram.android</Text>
                </View>
              </View>
              <ToggleSwitch
                value={settings.trackedApps.instagram}
                onValueChange={() => toggleAppTracking('instagram')}
              />
            </View>

            <View style={dividerStyle} />

            <View style={styles.row}>
              <View style={styles.rowLabelGroup}>
                <View
                  style={[
                    styles.rowIconBox,
                    { backgroundColor: isDark ? 'rgba(24, 119, 242, 0.14)' : '#EAF2FE' },
                  ]}
                >
                  <Icon name="facebookFavicon" size={18} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={titleStyle}>Facebook Reels</Text>
                  <Text style={subtitleStyle}>com.facebook.katana</Text>
                </View>
              </View>
              <ToggleSwitch
                value={settings.trackedApps.facebook}
                onValueChange={() => toggleAppTracking('facebook')}
              />
            </View>

            <View style={dividerStyle} />

            <View style={styles.row}>
              <View style={styles.rowLabelGroup}>
                <View
                  style={[
                    styles.rowIconBox,
                    { backgroundColor: isDark ? 'rgba(255, 0, 0, 0.14)' : '#FEECEC' },
                  ]}
                >
                  <Icon name="youtubeFavicon" size={18} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={titleStyle}>YouTube Shorts</Text>
                  <Text style={subtitleStyle}>com.google.android.youtube</Text>
                </View>
              </View>
              <ToggleSwitch
                value={settings.trackedApps.youtube}
                onValueChange={() => toggleAppTracking('youtube')}
              />
            </View>
          </View>

          {/* ── Goals & Limits ───────────────────────────────────── */}
          <Text style={sectionHeaderStyle}>GOALS & LIMITS</Text>
          <View style={cardStyle}>
            <View style={styles.row}>
              <View style={styles.rowLabelGroup}>
                <View style={[styles.rowIconBox, { backgroundColor: coralIconBg }]}>
                  <Icon name="goalsTarget" size={17} color="#FA8572" strokeWidth={2} />
                </View>
                <View style={{ flex: 1, paddingRight: 8 }}>
                  <Text style={titleStyle}>Daily Reel Limit</Text>
                  <Text style={subtitleStyle}>Combined goal across all apps</Text>
                </View>
              </View>
              <View style={styles.goalInputRow}>
                <TextInput
                  style={[
                    styles.goalInput,
                    {
                      backgroundColor: inputBg,
                      borderColor: inputBorder,
                      color: textPrimary,
                    },
                  ]}
                  value={goalInput}
                  onChangeText={setGoalInput}
                  keyboardType="numeric"
                  maxLength={4}
                />
                <TouchableOpacity
                  style={styles.saveGoalBtn}
                  onPress={handleSaveGoal}
                  activeOpacity={0.85}
                >
                  <Text style={styles.saveGoalBtnText}>Set</Text>
                </TouchableOpacity>
              </View>
            </View>

            {/* Quick Presets */}
            <View style={[styles.presetsRow, { borderTopColor: dividerColor }]}>
              {[25, 50, 75, 100, 150, 200, 300].map((val) => {
                const isSelected = settings.dailyLimitGoal === val;
                return (
                  <TouchableOpacity
                    key={val}
                    style={[
                      styles.presetChip,
                      {
                        backgroundColor: isSelected ? '#FA8572' : inputBg,
                        borderColor: isSelected ? '#FA8572' : inputBorder,
                      },
                    ]}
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
                    activeOpacity={0.75}
                  >
                    <Text
                      style={{
                        color: isSelected ? '#FFFFFF' : textPrimary,
                        fontSize: 12,
                        fontWeight: isSelected ? '700' : '600',
                      }}
                    >
                      {val}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            <View style={dividerStyle} />

            {/* Pro Auto-Lock Toggle */}
            <View style={styles.row}>
              <View style={styles.rowLabelGroup}>
                <View style={[styles.rowIconBox, { backgroundColor: coralIconBg }]}>
                  <Icon name="lock" size={16} color="#FA8572" />
                </View>
                <View style={{ flex: 1, paddingRight: 10 }}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                    <Text style={titleStyle}>Auto-Lock on Limit</Text>
                    <View style={styles.proTagPill}>
                      <Text style={styles.proTagText}>PRO</Text>
                    </View>
                  </View>
                  <Text style={subtitleStyle}>
                    Close IG, Facebook & YouTube after crossing limit
                  </Text>
                </View>
              </View>
              <ToggleSwitch
                value={subscription.pro && settings.autoBlockOnLimit}
                onValueChange={() => {
                  if (!subscription.pro) {
                    showDialog({
                      title: 'Brainuse Pro Feature',
                      message:
                        'Subscribe or start your 7-day free trial to automatically close Instagram, Facebook & YouTube once your daily limit is crossed.',
                      icon: 'crown',
                      tone: 'default',
                      buttons: [
                        { text: 'Not Now', style: 'cancel' },
                        {
                          text: 'View Pro Plans',
                          onPress: () => navigation.navigate('Subscription'),
                        },
                      ],
                    });
                    return;
                  }
                  toggleAutoBlock();
                }}
              />
            </View>
          </View>

          {/* ── Floating Counter ─────────────────────────────────── */}
          <Text style={sectionHeaderStyle}>FLOATING COUNTER</Text>
          <View style={cardStyle}>
            <View style={styles.row}>
              <View style={styles.rowLabelGroup}>
                <View style={[styles.rowIconBox, { backgroundColor: coralIconBg }]}>
                  <Icon name="bolt" size={17} color="#FA8572" />
                </View>
                <View style={{ flex: 1, paddingRight: 10 }}>
                  <Text style={titleStyle}>Show Live Pill Overlay</Text>
                  <Text style={subtitleStyle}>
                    Real-time counter pill with brain mascot status
                  </Text>
                </View>
              </View>
              <ToggleSwitch
                value={settings.overlayEnabled}
                onValueChange={toggleOverlay}
              />
            </View>
          </View>

          {/* ── Permissions ──────────────────────────────────────── */}
          <Text style={sectionHeaderStyle}>PERMISSIONS</Text>
          <View style={cardStyle}>
            {permissionItems.map((item, idx) => (
              <React.Fragment key={item.title}>
                <TouchableOpacity
                  style={styles.navRow}
                  onPress={item.onPress}
                  activeOpacity={0.75}
                >
                  <View style={styles.rowLabelGroup}>
                    <View style={[styles.rowIconBox, { backgroundColor: coralIconBg }]}>
                      <Icon name={item.icon} size={16} color="#FA8572" />
                    </View>
                    <View style={{ flex: 1, paddingRight: 8 }}>
                      <Text style={titleStyle}>{item.title}</Text>
                      {item.subtitle ? (
                        <Text style={subtitleStyle}>{item.subtitle}</Text>
                      ) : null}
                    </View>
                  </View>
                  <Icon name="chevronRight" size={15} color={textSecondary} strokeWidth={2.2} />
                </TouchableOpacity>
                {idx < permissionItems.length - 1 && <View style={dividerStyle} />}
              </React.Fragment>
            ))}
          </View>

          {/* ── Widget & Privacy ─────────────────────────────────── */}
          <Text style={sectionHeaderStyle}>WIDGET & PRIVACY</Text>
          <View style={cardStyle}>
            <TouchableOpacity
              style={styles.navRow}
              onPress={() => navigation.navigate('WidgetPrompt')}
              activeOpacity={0.75}
            >
              <View style={styles.rowLabelGroup}>
                <View style={[styles.rowIconBox, { backgroundColor: coralIconBg }]}>
                  <Icon name="sparkles" size={16} color="#FA8572" />
                </View>
                <View style={{ flex: 1, paddingRight: 8 }}>
                  <Text style={titleStyle}>Home Screen Widget</Text>
                  <Text style={subtitleStyle}>Pin live reels & streak widget</Text>
                </View>
              </View>
              <Icon name="chevronRight" size={15} color={textSecondary} strokeWidth={2.2} />
            </TouchableOpacity>

            <View style={dividerStyle} />

            <TouchableOpacity
              style={styles.navRow}
              onPress={() => navigation.navigate('PrivacyPolicy')}
              activeOpacity={0.75}
            >
              <View style={styles.rowLabelGroup}>
                <View style={[styles.rowIconBox, { backgroundColor: coralIconBg }]}>
                  <Icon name="info" size={16} color="#FA8572" />
                </View>
                <View style={{ flex: 1, paddingRight: 8 }}>
                  <Text style={titleStyle}>Privacy Policy</Text>
                  <Text style={subtitleStyle}>Accessibility & local data commitments</Text>
                </View>
              </View>
              <Icon name="chevronRight" size={15} color={textSecondary} strokeWidth={2.2} />
            </TouchableOpacity>
          </View>

          {/* ── Community & Connect ──────────────────────────────── */}
          <Text style={sectionHeaderStyle}>COMMUNITY & CONNECT</Text>
          <View style={cardStyle}>
            <Text style={[subtitleStyle, { marginTop: 0, marginBottom: 12 }]}>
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

          {/* ── Account Actions ──────────────────────────────────── */}
          <View style={styles.accountSection}>
            {isAuthenticated ? (
              <>
                <TouchableOpacity
                  style={[
                    styles.logoutBtn,
                    { backgroundColor: cardBg, borderColor: cardBorder },
                  ]}
                  onPress={handleLogout}
                  activeOpacity={0.8}
                >
                  <Icon name="logout" size={15} color={textPrimary} style={{ marginRight: 8 }} />
                  <Text style={[styles.logoutBtnText, { color: textPrimary }]}>Sign Out</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.deleteBtn}
                  onPress={handleDeleteAccount}
                  activeOpacity={0.8}
                >
                  <Icon name="trash" size={15} color="#EF4444" style={{ marginRight: 8 }} />
                  <Text style={styles.deleteBtnText}>Delete Account & Data</Text>
                </TouchableOpacity>
              </>
            ) : (
              <TouchableOpacity
                style={styles.loginBtn}
                onPress={() => navigation.replace('Auth')}
                activeOpacity={0.85}
              >
                <Text style={styles.loginBtnText}>Sign In / Register</Text>
              </TouchableOpacity>
            )}
          </View>
        </ScrollView>
      </SafeAreaView>
    </View>
  );
};

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
  },
  container: {
    paddingHorizontal: 18,
    paddingTop: Platform.OS === 'android' ? 40 : 12,
    paddingBottom: 40,
  },
  header: {
    marginBottom: 18,
  },
  headerTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  headerIconSquare: {
    width: 34,
    height: 34,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: {
    fontSize: 26,
    fontWeight: '800',
    letterSpacing: -0.4,
  },
  subtitle: {
    fontSize: 13.5,
    marginTop: 5,
    fontWeight: '400',
  },
  headerProPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: borderRadius.full,
    borderWidth: 1,
  },
  headerProPillText: {
    fontSize: 11.5,
    fontWeight: '800',
    letterSpacing: 0.4,
  },
  userCard: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 20,
    padding: 15,
    marginBottom: 8,
    borderWidth: 1,
  },
  userAvatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#FA8572',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  userAvatarImage: {
    width: 44,
    height: 44,
    borderRadius: 22,
    marginRight: 12,
    backgroundColor: '#1E1E1E',
  },
  avatarText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '800',
  },
  userInfo: {
    flex: 1,
    marginRight: 8,
  },
  userName: {
    fontSize: 15,
    fontWeight: '700',
  },
  userEmail: {
    fontSize: 12,
    marginTop: 2,
  },
  syncPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: borderRadius.full,
  },
  syncDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#4ADE80',
  },
  syncText: {
    color: '#4ADE80',
    fontSize: 11,
    fontWeight: '700',
  },
  sectionHeader: {
    fontSize: 11.5,
    fontWeight: '700',
    letterSpacing: 0.9,
    marginTop: 18,
    marginBottom: 8,
    marginLeft: 4,
  },
  card: {
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
  },
  proCard: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 20,
    padding: 15,
    borderWidth: 1,
  },
  proCrownBox: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  proActionPill: {
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: borderRadius.full,
  },
  proActionPillText: {
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.3,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 2,
  },
  navRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 4,
  },
  rowLabelGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  rowIconBox: {
    width: 36,
    height: 36,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  rowTitle: {
    fontSize: 14.5,
    fontWeight: '600',
  },
  rowSubtitle: {
    fontSize: 12,
    marginTop: 2,
  },
  divider: {
    height: 1,
    marginVertical: 12,
  },
  goalInputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  goalInput: {
    borderRadius: 12,
    paddingHorizontal: 10,
    height: 38,
    width: 64,
    textAlign: 'center',
    borderWidth: 1,
    fontSize: 14,
    fontWeight: '700',
  },
  saveGoalBtn: {
    backgroundColor: '#FA8572',
    borderRadius: 12,
    paddingHorizontal: 15,
    height: 38,
    justifyContent: 'center',
    alignItems: 'center',
  },
  saveGoalBtnText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
  },
  presetsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 14,
    paddingTop: 14,
    borderTopWidth: 1,
  },
  presetChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: borderRadius.full,
    borderWidth: 1,
  },
  proTagPill: {
    backgroundColor: 'rgba(250, 133, 114, 0.16)',
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: borderRadius.full,
  },
  proTagText: {
    color: '#FA8572',
    fontSize: 10,
    fontWeight: '800',
  },
  themeSegment: {
    flexDirection: 'row',
    borderRadius: 14,
    padding: 4,
    marginTop: 12,
    gap: 4,
    borderWidth: 1,
  },
  themeSegmentBtn: {
    flex: 1,
    flexDirection: 'row',
    paddingVertical: 9,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  themeSegmentText: {
    fontSize: 12.5,
    letterSpacing: 0.2,
  },
  accountSection: {
    marginTop: 22,
    gap: 10,
  },
  logoutBtn: {
    flexDirection: 'row',
    borderRadius: 16,
    paddingVertical: 14,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  logoutBtnText: {
    fontSize: 14.5,
    fontWeight: '700',
  },
  deleteBtn: {
    flexDirection: 'row',
    backgroundColor: 'rgba(239, 68, 68, 0.10)',
    borderRadius: 16,
    paddingVertical: 14,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(239, 68, 68, 0.28)',
  },
  deleteBtnText: {
    color: '#EF4444',
    fontSize: 14.5,
    fontWeight: '700',
  },
  loginBtn: {
    backgroundColor: '#FA8572',
    borderRadius: 16,
    paddingVertical: 15,
    alignItems: 'center',
  },
  loginBtnText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '800',
  },
});
