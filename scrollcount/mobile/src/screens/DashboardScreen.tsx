import React, { useEffect, useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  RefreshControl,
  Image,
  Dimensions,
  Modal,
  ScrollView,
  Animated,
  StatusBar,
  Pressable,
  Switch,
  Alert,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { AppBackground } from '../components/AppBackground';
import { useStatsStore } from '../store/useStatsStore';
import { useSettingsStore } from '../store/useSettingsStore';
import { useAuthStore } from '../store/useAuthStore';
import ScrollCounterModule from '../native/ScrollCounterModule';
import { colors, spacing, borderRadius, fontSize, fontWeight, useTheme } from '../theme/theme';
import { Icon } from '../components/Icon';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../types';

const { width } = Dimensions.get('window');

const getBrainHealthAsset = (reels: number, limit: number) => {
  const effectiveLimit = limit > 0 ? limit : 100;
  const ratio = reels / effectiveLimit;
  if (ratio < 0.20) return { img: require('../brain_health/brain_1.png'), label: 'Healthy & Focused' };
  if (ratio < 0.40) return { img: require('../brain_health/brain_2.png'), label: 'Mild Fatigue' };
  if (ratio < 0.60) return { img: require('../brain_health/brain_3.png'), label: 'Overstimulated' };
  if (ratio < 0.80) return { img: require('../brain_health/brain_4.png'), label: 'Dopamine Strain' };
  if (ratio < 1.00) return { img: require('../brain_health/brain_5.png'), label: 'High Strain' };
  return { img: require('../brain_health/brain_6.png'), label: 'Burnout Zone' };
};

export const DashboardScreen: React.FC = () => {
  const { isDark, colors: themeColors, toggleTheme } = useTheme();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { todayStats, fetchTodayStats, updateLiveReelCount, syncWithBackend, streaks, fetchStreaks } =
    useStatsStore();
  const { settings, checkPermissions, permissions } = useSettingsStore();
  const { user, isAuthenticated, logout } = useAuthStore();

  const [refreshing, setRefreshing] = useState(false);
  const [helpModalVisible, setHelpModalVisible] = useState(false);
  const [proModalVisible, setProModalVisible] = useState(false);
  const [profileModalVisible, setProfileModalVisible] = useState(false);

  // Countdown timer state for the PRO banner (02:58:23)
  const [timeLeft, setTimeLeft] = useState(10703); // seconds (~2h 58m 23s)

  // Smooth floating animation (translateY and subtle breathing scale)
  const floatAnim = useRef(new Animated.Value(0)).current;
  const breathAnim = useRef(new Animated.Value(1)).current;
  // Mascot interactive tap bounce & wiggle
  const tapScale = useRef(new Animated.Value(1)).current;
  const tapRotate = useRef(new Animated.Value(0)).current;

  // Counter number pop animation
  const counterScale = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    fetchTodayStats();
    fetchStreaks();
    checkPermissions();

    // Listen to real-time reel updates from native accessibility service
    const unsubscribe = ScrollCounterModule.onReelCountChanged((event) => {
      updateLiveReelCount(event.appName, event.reelCount, event.sessionSeconds);
      // Trigger a smooth pop on the counter when reels increase
      Animated.sequence([
        Animated.timing(counterScale, {
          toValue: 1.15,
          duration: 150,
          useNativeDriver: true,
        }),
        Animated.spring(counterScale, {
          toValue: 1,
          friction: 4,
          tension: 120,
          useNativeDriver: true,
        }),
      ]).start();
    });

    // Start gentle floating & breathing animation
    const floatLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(floatAnim, {
          toValue: -12,
          duration: 1800,
          useNativeDriver: true,
        }),
        Animated.timing(floatAnim, {
          toValue: 0,
          duration: 1800,
          useNativeDriver: true,
        }),
      ])
    );

    const breathLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(breathAnim, {
          toValue: 1.03,
          duration: 1800,
          useNativeDriver: true,
        }),
        Animated.timing(breathAnim, {
          toValue: 1,
          duration: 1800,
          useNativeDriver: true,
        }),
      ])
    );

    floatLoop.start();
    breathLoop.start();

    // Countdown tick
    const interval = setInterval(() => {
      setTimeLeft((prev) => (prev > 0 ? prev - 1 : 10800));
    }, 1000);

    return () => {
      unsubscribe();
      clearInterval(interval);
      floatLoop.stop();
      breathLoop.stop();
    };
  }, [breathAnim, checkPermissions, counterScale, fetchTodayStats, floatAnim, updateLiveReelCount]);

  const onRefresh = async () => {
    setRefreshing(true);
    await Promise.all([fetchTodayStats(), fetchStreaks(), checkPermissions(), syncWithBackend()]);
    setRefreshing(false);
  };

  const handleMascotTap = () => {
    // Cheerful tap response
    Animated.sequence([
      Animated.parallel([
        Animated.timing(tapScale, {
          toValue: 0.88,
          duration: 90,
          useNativeDriver: true,
        }),
        Animated.timing(tapRotate, {
          toValue: -1,
          duration: 90,
          useNativeDriver: true,
        }),
      ]),
      Animated.parallel([
        Animated.spring(tapScale, {
          toValue: 1.14,
          friction: 3,
          tension: 200,
          useNativeDriver: true,
        }),
        Animated.timing(tapRotate, {
          toValue: 1,
          duration: 120,
          useNativeDriver: true,
        }),
      ]),
      Animated.parallel([
        Animated.spring(tapScale, {
          toValue: 1,
          friction: 4,
          tension: 140,
          useNativeDriver: true,
        }),
        Animated.timing(tapRotate, {
          toValue: 0,
          duration: 100,
          useNativeDriver: true,
        }),
      ]),
    ]).start();
  };

  const formatTimer = (totalSeconds: number) => {
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const secs = totalSeconds % 60;
    return `${hours.toString().padStart(2, '0')}:${minutes
      .toString()
      .padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const totalReels = todayStats.total.reels;
  const dailyLimit = settings.dailyLimitGoal || 100;
  const brainHealth = getBrainHealthAsset(totalReels, dailyLimit);

  const instagramCount = todayStats.instagram.reels;
  const youtubeCount = todayStats.youtube.reels;
  const facebookCount = todayStats.facebook.reels;

  const rotateInterpolation = tapRotate.interpolate({
    inputRange: [-1, 0, 1],
    outputRange: ['-6deg', '0deg', '6deg'],
  });

  return (
    <AppBackground style={styles.screenContainer}>
      <StatusBar barStyle="light-content" backgroundColor={colors.c1} />
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.mainContainer}>
          <ScrollView
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
            refreshControl={
              <RefreshControl
                refreshing={refreshing}
                onRefresh={onRefresh}
                tintColor={colors.white}
              />
            }
          >
            {/* Top Bar: Brand Logo Emblem & Profile + Help Actions */}
            <View style={styles.topBar}>
              <View style={styles.brandGroup}>
                <View
                  style={[
                    styles.brandEmblemWrapper,
                    {
                      backgroundColor: isDark ? 'rgba(255, 255, 255, 0.15)' : 'rgba(0, 0, 0, 0.06)',
                      borderColor: isDark ? 'rgba(255, 255, 255, 0.35)' : 'rgba(0, 0, 0, 0.12)',
                    },
                  ]}
                >
                  <Image
                    source={brainHealth.img}
                    style={{ width: 26, height: 26 }}
                    resizeMode="contain"
                  />
                </View>
                <Text style={[styles.brandTitle, { color: themeColors.textPrimary }]}>BRAINUSE</Text>
              </View>

              <View style={styles.topRightActions}>
                {/* Help Pill */}
                <TouchableOpacity
                  style={[
                    styles.helpPill,
                    {
                      backgroundColor: isDark ? 'rgba(0, 0, 0, 0.22)' : 'rgba(0, 0, 0, 0.06)',
                      borderColor: isDark ? 'rgba(255, 255, 255, 0.35)' : 'rgba(0, 0, 0, 0.12)',
                    },
                  ]}
                  onPress={() => setHelpModalVisible(true)}
                  activeOpacity={0.8}
                >
                  <Icon name="message" size={14} color={themeColors.textPrimary} />
                  <Text style={[styles.helpPillText, { color: themeColors.textPrimary }]}>Help</Text>
                </TouchableOpacity>

                {/* Profile Avatar Button */}
                <TouchableOpacity
                  style={[
                    styles.profileAvatarBtn,
                    {
                      borderColor: isDark ? '#FFB45F' : colors.c1,
                      backgroundColor: isDark ? 'rgba(255, 180, 95, 0.18)' : 'rgba(244, 63, 111, 0.12)',
                    },
                  ]}
                  onPress={() => setProfileModalVisible(true)}
                  activeOpacity={0.8}
                >
                  {isAuthenticated && user?.name ? (
                    <Text style={[styles.profileAvatarText, { color: isDark ? '#FFB45F' : colors.c1 }]}>
                      {user.name.charAt(0).toUpperCase()}
                    </Text>
                  ) : (
                    <Icon name="user" size={17} color={isDark ? '#FFB45F' : colors.c1} />
                  )}
                  <View style={styles.onlineBadge} />
                </TouchableOpacity>
              </View>
            </View>

            {/* User Greeting Bar with Quick Profile Tap */}
            <TouchableOpacity
              style={[
                styles.userGreetingRow,
                {
                  backgroundColor: isDark ? 'rgba(28, 21, 38, 0.72)' : 'rgba(255, 255, 255, 0.75)',
                  borderColor: isDark ? 'rgba(255, 255, 255, 0.10)' : 'rgba(0, 0, 0, 0.06)',
                },
              ]}
              onPress={() => setProfileModalVisible(true)}
              activeOpacity={0.85}
            >
              <View style={styles.greetingLeft}>
                <View
                  style={[
                    styles.greetingAvatarMini,
                    { backgroundColor: isDark ? '#FFB45F' : colors.c1 },
                  ]}
                >
                  <Text style={styles.greetingAvatarMiniText}>
                    {isAuthenticated && user?.name ? user.name.charAt(0).toUpperCase() : 'U'}
                  </Text>
                </View>
                <View>
                  <Text style={[styles.greetingSubtext, { color: themeColors.textSecondary }]}>
                    Welcome back,
                  </Text>
                  <Text style={[styles.greetingName, { color: themeColors.textPrimary }]}>
                    {isAuthenticated && user?.name ? user.name : 'Mindful Scroller'}
                  </Text>
                </View>
              </View>

              <View style={styles.greetingRight}>
                <View
                  style={[
                    styles.streakBadge,
                    { backgroundColor: isDark ? 'rgba(255, 107, 0, 0.18)' : 'rgba(255, 107, 0, 0.12)' },
                  ]}
                >
                  <Icon name="flame" size={14} color="#FF6B00" />
                  <Text style={styles.streakBadgeText}>
                    {streaks?.currentStreak || 1}d Streak
                  </Text>
                </View>
                <Icon name="chevronRight" size={15} color={themeColors.textSecondary} />
              </View>
            </TouchableOpacity>

            {/* Center Section: Hero Mascot, Bold Counter & App Pills */}
            <View style={styles.heroCenter}>
              {/* Animated Floating Brain Mascot with Tap Interaction */}
              <Pressable onPress={handleMascotTap} style={styles.mascotPressable}>
                <Animated.View
                  style={[
                    styles.mascotWrapper,
                    {
                      transform: [
                        { translateY: floatAnim },
                        { scale: Animated.multiply(breathAnim, tapScale) },
                        { rotate: rotateInterpolation },
                      ],
                    },
                  ]}
                >
                  <Image
                    source={brainHealth.img}
                    style={styles.mascotImg}
                    resizeMode="contain"
                  />
                </Animated.View>
              </Pressable>

              {/* Huge Bold Clean Counter Number */}
              <Animated.Text
                style={[
                  styles.heroCounterNumber,
                  {
                    color: themeColors.textPrimary,
                    transform: [{ scale: counterScale }],
                  },
                ]}
              >
                {totalReels}
              </Animated.Text>

              {/* Subtitle */}
              <Text style={[styles.heroSubtitle, { color: themeColors.textSecondary }]}>
                Reels Scrolled Today
              </Text>

              {/* App Pills Row with Branded Favicons */}
              <View style={styles.appPillsRow}>
                {/* Instagram Favicon Pill (shows by default or with count) */}
                <View
                  style={[
                    styles.appPill,
                    {
                      backgroundColor: isDark ? 'rgba(0, 0, 0, 0.28)' : 'rgba(0, 0, 0, 0.06)',
                      borderColor: isDark ? 'rgba(255, 255, 255, 0.35)' : 'rgba(0, 0, 0, 0.12)',
                    },
                  ]}
                >
                  <Icon name="instagramFavicon" size={22} />
                  <Text style={[styles.appPillCount, { color: themeColors.textPrimary }]}>
                    {instagramCount > 0 ? instagramCount : totalReels}
                  </Text>
                </View>

                {/* YouTube Shorts Favicon Pill (if active) */}
                {youtubeCount > 0 && (
                  <View
                    style={[
                      styles.appPill,
                      {
                        backgroundColor: isDark ? 'rgba(0, 0, 0, 0.28)' : 'rgba(0, 0, 0, 0.06)',
                        borderColor: isDark ? 'rgba(255, 255, 255, 0.35)' : 'rgba(0, 0, 0, 0.12)',
                      },
                    ]}
                  >
                    <Icon name="youtubeFavicon" size={22} />
                    <Text style={[styles.appPillCount, { color: themeColors.textPrimary }]}>
                      {youtubeCount}
                    </Text>
                  </View>
                )}

                {/* Facebook Favicon Pill (if active) */}
                {facebookCount > 0 && (
                  <View
                    style={[
                      styles.appPill,
                      {
                        backgroundColor: isDark ? 'rgba(0, 0, 0, 0.28)' : 'rgba(0, 0, 0, 0.06)',
                        borderColor: isDark ? 'rgba(255, 255, 255, 0.35)' : 'rgba(0, 0, 0, 0.12)',
                      },
                    ]}
                  >
                    <Icon name="facebookFavicon" size={22} />
                    <Text style={[styles.appPillCount, { color: themeColors.textPrimary }]}>
                      {facebookCount}
                    </Text>
                  </View>
                )}
              </View>
            </View>

            {/* Pro Offer Banner above Bottom Tabs */}
            <TouchableOpacity
              onPress={() => setProModalVisible(true)}
              activeOpacity={0.88}
              style={styles.proBannerWrapper}
            >
              <LinearGradient
                colors={['#804E12', '#4B2804']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.proBannerCard}
              >
                <View style={styles.proBadgePill}>
                  <Text style={styles.proBadgeText}>PRO</Text>
                </View>

                <Text style={styles.proOfferText}>Claim 70% Off</Text>

                <View style={styles.timerBox}>
                  <Text style={styles.timerText}>{formatTimer(timeLeft)}</Text>
                  <Icon
                    name="chevronRight"
                    size={14}
                    color="rgba(255, 255, 255, 0.7)"
                    strokeWidth={2.5}
                  />
                </View>
              </LinearGradient>
            </TouchableOpacity>
          </ScrollView>
        </View>

        {/* ───────────────────────────────────────────────────────────── */}
        {/* MODAL 1: Help & FAQs Sheet                                    */}
        {/* ───────────────────────────────────────────────────────────── */}
        <Modal
          visible={helpModalVisible}
          transparent
          animationType="fade"
          onRequestClose={() => setHelpModalVisible(false)}
        >
          <TouchableOpacity
            style={styles.modalOverlay}
            activeOpacity={1}
            onPress={() => setHelpModalVisible(false)}
          >
            <View
              style={[
                styles.helpModalCard,
                {
                  backgroundColor: isDark ? '#1C1526' : '#FFFFFF',
                  borderColor: isDark ? 'rgba(255, 255, 255, 0.15)' : 'rgba(0, 0, 0, 0.12)',
                },
              ]}
            >
              <View style={styles.helpModalHeader}>
                <Text style={[styles.helpModalTitle, { color: themeColors.textPrimary }]}>Need Help?</Text>
                <TouchableOpacity onPress={() => setHelpModalVisible(false)}>
                  <Text style={[styles.closeModalText, { color: themeColors.textSecondary }]}>✕</Text>
                </TouchableOpacity>
              </View>

              <ScrollView style={{ maxHeight: 320 }} showsVerticalScrollIndicator={false}>
                <View style={styles.faqItem}>
                  <Text style={[styles.faqQuestion, { color: themeColors.textPrimary }]}>
                    How does BRAINUSE count reels?
                  </Text>
                  <Text style={[styles.faqAnswer, { color: themeColors.textSecondary }]}>
                    Using the Android Accessibility Service, BRAINUSE detects swipe gestures in Instagram, YouTube Shorts, and Facebook. No personal data, passwords, or messages are ever read.
                  </Text>
                </View>

                <View style={styles.faqItem}>
                  <Text style={[styles.faqQuestion, { color: themeColors.textPrimary }]}>
                    Counter not updating?
                  </Text>
                  <Text style={[styles.faqAnswer, { color: themeColors.textSecondary }]}>
                    Make sure Accessibility & Overlay permissions are turned on in your phone settings. You can re-enable them anytime from the Settings tab.
                  </Text>
                </View>

                <View style={styles.faqItem}>
                  <Text style={[styles.faqQuestion, { color: themeColors.textPrimary }]}>
                    How to add the Home Screen Widget?
                  </Text>
                  <Text style={[styles.faqAnswer, { color: themeColors.textSecondary }]}>
                    Touch & hold any empty space on your phone's Home Screen, tap "Widgets", and drag BRAINUSE to your screen.
                  </Text>
                </View>
              </ScrollView>

              <TouchableOpacity
                style={[styles.helpActionBtn, { backgroundColor: themeColors.primary }]}
                onPress={() => setHelpModalVisible(false)}
                activeOpacity={0.85}
              >
                <Text style={styles.helpActionBtnText}>Got It</Text>
              </TouchableOpacity>
            </View>
          </TouchableOpacity>
        </Modal>

        {/* ───────────────────────────────────────────────────────────── */}
        {/* MODAL 2: Pro Upgrade Details                                  */}
        {/* ───────────────────────────────────────────────────────────── */}
        <Modal
          visible={proModalVisible}
          transparent
          animationType="fade"
          onRequestClose={() => setProModalVisible(false)}
        >
          <TouchableOpacity
            style={styles.modalOverlay}
            activeOpacity={1}
            onPress={() => setProModalVisible(false)}
          >
            <View
              style={[
                styles.helpModalCard,
                {
                  backgroundColor: isDark ? '#1C1526' : '#FFFFFF',
                  borderColor: isDark ? 'rgba(255, 255, 255, 0.15)' : 'rgba(0, 0, 0, 0.12)',
                },
              ]}
            >
              <View style={styles.proHeaderRow}>
                <View style={styles.proBigBadge}>
                  <Text style={styles.proBigBadgeText}>PRO</Text>
                </View>
                <Text style={[styles.proHeading, { color: themeColors.textPrimary }]}>BRAINUSE Premium</Text>
              </View>

              <Text style={styles.proSpecialPrice}>
                Special Launch Offer: 70% Off
              </Text>
              <Text style={[styles.proTimerNote, { color: themeColors.textSecondary }]}>
                Offer expires in: {formatTimer(timeLeft)}
              </Text>

              <View style={styles.proFeatureList}>
                <View style={styles.proFeatureRow}>
                  <Text style={styles.featureCheck}>✓</Text>
                  <Text style={[styles.featureText, { color: themeColors.textPrimary }]}>
                    Custom Daily Reel Limits & Alarms
                  </Text>
                </View>
                <View style={styles.proFeatureRow}>
                  <Text style={styles.featureCheck}>✓</Text>
                  <Text style={[styles.featureText, { color: themeColors.textPrimary }]}>
                    Unlimited Streak Shield & Recovery
                  </Text>
                </View>
                <View style={styles.proFeatureRow}>
                  <Text style={styles.featureCheck}>✓</Text>
                  <Text style={[styles.featureText, { color: themeColors.textPrimary }]}>
                    Exclusive Animated Brain Avatars
                  </Text>
                </View>
                <View style={styles.proFeatureRow}>
                  <Text style={styles.featureCheck}>✓</Text>
                  <Text style={[styles.featureText, { color: themeColors.textPrimary }]}>
                    Advanced Weekly & Monthly Analytics
                  </Text>
                </View>
              </View>

              <TouchableOpacity
                style={styles.claimOfferBtn}
                onPress={() => setProModalVisible(false)}
                activeOpacity={0.88}
              >
                <Text style={styles.claimOfferBtnText}>Claim 70% Off Now</Text>
              </TouchableOpacity>
            </View>
          </TouchableOpacity>
        </Modal>

        {/* ───────────────────────────────────────────────────────────── */}
        {/* MODAL 3: User Profile & Account Modal                         */}
        {/* ───────────────────────────────────────────────────────────── */}
        <Modal
          visible={profileModalVisible}
          transparent
          animationType="fade"
          onRequestClose={() => setProfileModalVisible(false)}
        >
          <TouchableOpacity
            style={styles.modalOverlay}
            activeOpacity={1}
            onPress={() => setProfileModalVisible(false)}
          >
            <View
              style={[
                styles.profileModalCard,
                {
                  backgroundColor: isDark ? '#1C1526' : '#FFFFFF',
                  borderColor: isDark ? 'rgba(255, 255, 255, 0.15)' : 'rgba(0, 0, 0, 0.12)',
                },
              ]}
            >
              {/* Profile Header */}
              <View style={styles.profileModalHeader}>
                <Text style={[styles.profileModalTitle, { color: themeColors.textPrimary }]}>
                  My Profile
                </Text>
                <TouchableOpacity
                  onPress={() => setProfileModalVisible(false)}
                  hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                >
                  <Text style={[styles.closeModalText, { color: themeColors.textSecondary }]}>✕</Text>
                </TouchableOpacity>
              </View>

              {/* User Info Avatar Banner */}
              <View style={styles.profileUserBanner}>
                <View
                  style={[
                    styles.profileLargeAvatar,
                    {
                      backgroundColor: isDark ? 'rgba(255, 180, 95, 0.22)' : 'rgba(244, 63, 111, 0.15)',
                      borderColor: isDark ? '#FFB45F' : colors.c1,
                    },
                  ]}
                >
                  {isAuthenticated && user?.name ? (
                    <Text style={[styles.profileLargeAvatarText, { color: isDark ? '#FFB45F' : colors.c1 }]}>
                      {user.name.charAt(0).toUpperCase()}
                    </Text>
                  ) : (
                    <Icon name="user" size={32} color={isDark ? '#FFB45F' : colors.c1} />
                  )}
                </View>

                <Text style={[styles.profileDisplayName, { color: themeColors.textPrimary }]}>
                  {isAuthenticated && user?.name ? user.name : 'Guest User'}
                </Text>
                <Text style={[styles.profileDisplayEmail, { color: themeColors.textSecondary }]}>
                  {isAuthenticated && user?.email ? user.email : 'Local Session Only'}
                </Text>

                <View
                  style={[
                    styles.profileStatusBadge,
                    {
                      backgroundColor: isAuthenticated
                        ? 'rgba(74, 222, 128, 0.16)'
                        : 'rgba(255, 180, 95, 0.16)',
                    },
                  ]}
                >
                  <View
                    style={[
                      styles.statusDotMini,
                      { backgroundColor: isAuthenticated ? '#4ADE80' : '#FFB45F' },
                    ]}
                  />
                  <Text
                    style={[
                      styles.profileStatusBadgeText,
                      { color: isAuthenticated ? '#4ADE80' : '#FFB45F' },
                    ]}
                  >
                    {isAuthenticated ? 'Cloud Synced' : 'Guest Mode'}
                  </Text>
                </View>
              </View>

              {/* Profile Quick Stats Row */}
              <View
                style={[
                  styles.profileStatsRow,
                  {
                    backgroundColor: isDark ? 'rgba(0, 0, 0, 0.32)' : 'rgba(0, 0, 0, 0.04)',
                    borderColor: isDark ? 'rgba(255, 255, 255, 0.08)' : 'rgba(0, 0, 0, 0.06)',
                  },
                ]}
              >
                <View style={styles.profileStatItem}>
                  <Text style={[styles.profileStatNumber, { color: themeColors.textPrimary }]}>
                    {totalReels}
                  </Text>
                  <Text style={[styles.profileStatLabel, { color: themeColors.textSecondary }]}>
                    Today
                  </Text>
                </View>
                <View
                  style={[
                    styles.profileStatDivider,
                    { backgroundColor: isDark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.1)' },
                  ]}
                />
                <View style={styles.profileStatItem}>
                  <Text style={[styles.profileStatNumber, { color: '#FF6B00' }]}>
                    {streaks?.currentStreak || 1}
                  </Text>
                  <Text style={[styles.profileStatLabel, { color: themeColors.textSecondary }]}>
                    Streak Days
                  </Text>
                </View>
                <View
                  style={[
                    styles.profileStatDivider,
                    { backgroundColor: isDark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.1)' },
                  ]}
                />
                <View style={styles.profileStatItem}>
                  <Text style={[styles.profileStatNumber, { color: '#4ADE80' }]}>
                    {dailyLimit}
                  </Text>
                  <Text style={[styles.profileStatLabel, { color: themeColors.textSecondary }]}>
                    Limit Goal
                  </Text>
                </View>
              </View>

              {/* Profile Action List */}
              <View style={styles.profileActionsList}>
                {/* Go to Settings */}
                <TouchableOpacity
                  style={[
                    styles.profileActionItem,
                    {
                      backgroundColor: isDark ? 'rgba(255, 255, 255, 0.05)' : 'rgba(0, 0, 0, 0.03)',
                      borderColor: isDark ? 'rgba(255, 255, 255, 0.08)' : 'rgba(0, 0, 0, 0.06)',
                    },
                  ]}
                  onPress={() => {
                    setProfileModalVisible(false);
                    (navigation as any).navigate('Settings');
                  }}
                  activeOpacity={0.75}
                >
                  <View style={styles.profileActionLeft}>
                    <View style={[styles.profileActionIconBox, { backgroundColor: 'rgba(124, 58, 237, 0.18)' }]}>
                      <Icon name="settings" size={17} color="#A78BFA" />
                    </View>
                    <View>
                      <Text style={[styles.profileActionTitle, { color: themeColors.textPrimary }]}>
                        Settings & Preferences
                      </Text>
                      <Text style={[styles.profileActionSubtitle, { color: themeColors.textSecondary }]}>
                        App limits, overlay & tracking
                      </Text>
                    </View>
                  </View>
                  <Icon name="chevronRight" size={15} color={themeColors.textSecondary} />
                </TouchableOpacity>

                {/* Theme Toggle Quick Action */}
                <View
                  style={[
                    styles.profileActionItem,
                    {
                      backgroundColor: isDark ? 'rgba(255, 255, 255, 0.05)' : 'rgba(0, 0, 0, 0.03)',
                      borderColor: isDark ? 'rgba(255, 255, 255, 0.08)' : 'rgba(0, 0, 0, 0.06)',
                    },
                  ]}
                >
                  <View style={styles.profileActionLeft}>
                    <View
                      style={[
                        styles.profileActionIconBox,
                        { backgroundColor: 'rgba(255, 180, 95, 0.18)' },
                      ]}
                    >
                      <Icon name={isDark ? 'moon' : 'sun'} size={17} color={isDark ? '#FFB45F' : colors.c1} />
                    </View>
                    <View>
                      <Text style={[styles.profileActionTitle, { color: themeColors.textPrimary }]}>
                        {isDark ? 'Dark Theme' : 'Light Theme'}
                      </Text>
                      <Text style={[styles.profileActionSubtitle, { color: themeColors.textSecondary }]}>
                        Tap switch to change appearance
                      </Text>
                    </View>
                  </View>
                  <Switch
                    value={isDark}
                    onValueChange={toggleTheme}
                    trackColor={{ false: 'rgba(255,255,255,0.18)', true: colors.c1 }}
                    thumbColor="#FFFFFF"
                  />
                </View>

                {/* Sign In or Sign Out Button */}
                {isAuthenticated ? (
                  <TouchableOpacity
                    style={[styles.profileSignOutBtn, { borderColor: 'rgba(239, 68, 68, 0.4)' }]}
                    onPress={() => {
                      setProfileModalVisible(false);
                      Alert.alert('Sign Out', 'Are you sure you want to sign out?', [
                        { text: 'Cancel', style: 'cancel' },
                        {
                          text: 'Sign Out',
                          style: 'destructive',
                          onPress: async () => {
                            await logout();
                            (navigation as any).replace('Auth');
                          },
                        },
                      ]);
                    }}
                    activeOpacity={0.8}
                  >
                    <Icon name="logout" size={16} color="#EF4444" />
                    <Text style={styles.profileSignOutText}>Sign Out</Text>
                  </TouchableOpacity>
                ) : (
                  <TouchableOpacity
                    style={[styles.profileSignInBtn, { backgroundColor: themeColors.primary }]}
                    onPress={() => {
                      setProfileModalVisible(false);
                      (navigation as any).navigate('Login');
                    }}
                    activeOpacity={0.85}
                  >
                    <Icon name="user" size={16} color="#FFFFFF" />
                    <Text style={styles.profileSignInText}>Sign In / Register</Text>
                  </TouchableOpacity>
                )}
              </View>
            </View>
          </TouchableOpacity>
        </Modal>
      </SafeAreaView>
    </AppBackground>
  );
};

const styles = StyleSheet.create({
  screenContainer: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
  },
  mainContainer: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 16,
    justifyContent: 'space-between',
  },

  // ─────────────────────────────────────────────────────────────────
  // TOP BAR
  // ─────────────────────────────────────────────────────────────────
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 4,
    paddingBottom: 8,
  },
  brandGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  brandEmblemWrapper: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: 'rgba(255, 255, 255, 0.25)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1.2,
    borderColor: 'rgba(255, 255, 255, 0.5)',
  },
  brandTitle: {
    color: colors.white,
    fontSize: 22,
    fontWeight: '900',
    letterSpacing: 0.8,
    textShadowColor: 'rgba(0, 0, 0, 0.15)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
  },
  topRightActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  helpPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.22)',
    borderRadius: 20,
    paddingVertical: 6,
    paddingHorizontal: 12,
    gap: 5,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.35)',
  },
  helpPillText: {
    color: colors.white,
    fontSize: 13,
    fontWeight: '700',
  },
  profileAvatarBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: 1.5,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  profileAvatarText: {
    fontSize: 15,
    fontWeight: '800',
  },
  onlineBadge: {
    position: 'absolute',
    bottom: -1,
    right: -1,
    width: 9,
    height: 9,
    borderRadius: 4.5,
    backgroundColor: '#4ADE80',
    borderWidth: 1.5,
    borderColor: '#110714',
  },

  // ─────────────────────────────────────────────────────────────────
  // USER GREETING ROW
  // ─────────────────────────────────────────────────────────────────
  userGreetingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderRadius: 16,
    paddingVertical: 10,
    paddingHorizontal: 14,
    marginTop: 6,
    marginBottom: 4,
    borderWidth: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.12,
    shadowRadius: 6,
    elevation: 2,
  },
  greetingLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  greetingAvatarMini: {
    width: 34,
    height: 34,
    borderRadius: 17,
    justifyContent: 'center',
    alignItems: 'center',
  },
  greetingAvatarMiniText: {
    color: colors.white,
    fontSize: 14,
    fontWeight: '800',
  },
  greetingSubtext: {
    fontSize: 11,
    fontWeight: '500',
  },
  greetingName: {
    fontSize: 14,
    fontWeight: '800',
    letterSpacing: 0.2,
  },
  greetingRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  streakBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 12,
  },
  streakBadgeText: {
    color: '#FF6B00',
    fontSize: 12,
    fontWeight: '800',
  },

  // ─────────────────────────────────────────────────────────────────
  // CENTER SECTION: MASCOT, COUNTER, APP PILLS
  // ─────────────────────────────────────────────────────────────────
  heroCenter: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 20,
  },
  mascotPressable: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  mascotWrapper: {
    width: 180,
    height: 180,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 14,
  },
  mascotImg: {
    width: 175,
    height: 175,
  },
  heroCounterNumber: {
    color: '#FFFFFF',
    fontSize: 76,
    fontWeight: '900',
    lineHeight: 82,
    textAlign: 'center',
    textShadowColor: 'rgba(0, 0, 0, 0.2)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 6,
  },
  heroSubtitle: {
    color: 'rgba(255, 255, 255, 0.95)',
    fontSize: 16,
    fontWeight: '700',
    marginTop: 4,
    marginBottom: 18,
    textShadowColor: 'rgba(0, 0, 0, 0.15)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
  },
  appPillsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  appPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.28)',
    borderRadius: 24,
    paddingVertical: 8,
    paddingHorizontal: 16,
    gap: 8,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.35)',
  },
  appPillCount: {
    color: colors.white,
    fontSize: 16,
    fontWeight: '800',
  },

  // ─────────────────────────────────────────────────────────────────
  // PRO BANNER CARD
  // ─────────────────────────────────────────────────────────────────
  proBannerWrapper: {
    width: '100%',
    marginTop: 12,
  },
  proBannerCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderRadius: 20,
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderWidth: 1.2,
    borderColor: 'rgba(255, 185, 75, 0.45)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35,
    shadowRadius: 8,
    elevation: 4,
  },
  proBadgePill: {
    backgroundColor: '#FFD796',
    borderRadius: 14,
    paddingVertical: 6,
    paddingHorizontal: 12,
  },
  proBadgeText: {
    color: '#1B1105',
    fontSize: 12,
    fontWeight: '900',
  },
  proOfferText: {
    color: colors.white,
    fontSize: 15,
    fontWeight: '800',
  },
  timerBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.42)',
    borderRadius: 10,
    paddingVertical: 6,
    paddingHorizontal: 10,
    gap: 5,
  },
  timerText: {
    color: colors.white,
    fontSize: 13,
    fontWeight: '800',
    fontFamily: 'monospace',
    letterSpacing: 0.5,
  },

  // ─────────────────────────────────────────────────────────────────
  // MODALS
  // ─────────────────────────────────────────────────────────────────
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.75)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.md,
  },
  helpModalCard: {
    width: width * 0.9,
    backgroundColor: '#1E1B26',
    borderRadius: 24,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.15)',
  },
  helpModalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  helpModalTitle: {
    color: colors.white,
    fontSize: 18,
    fontWeight: fontWeight.bold,
  },
  closeModalText: {
    color: 'rgba(255, 255, 255, 0.7)',
    fontSize: 18,
  },
  faqItem: {
    marginBottom: spacing.md,
  },
  faqQuestion: {
    color: colors.white,
    fontSize: 14,
    fontWeight: fontWeight.bold,
    marginBottom: 4,
  },
  faqAnswer: {
    color: 'rgba(255, 255, 255, 0.7)',
    fontSize: 12.5,
    lineHeight: 18,
  },
  helpActionBtn: {
    backgroundColor: colors.c1,
    borderRadius: borderRadius.full,
    paddingVertical: 13,
    alignItems: 'center',
    marginTop: spacing.sm,
  },
  helpActionBtnText: {
    color: colors.white,
    fontSize: 14,
    fontWeight: fontWeight.bold,
  },
  proHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: spacing.xs,
  },
  proBigBadge: {
    backgroundColor: '#FFD796',
    borderRadius: 8,
    paddingVertical: 4,
    paddingHorizontal: 8,
  },
  proBigBadgeText: {
    color: '#1E1B26',
    fontSize: 12,
    fontWeight: fontWeight.bold,
  },
  proHeading: {
    color: colors.white,
    fontSize: 18,
    fontWeight: fontWeight.bold,
  },
  proSpecialPrice: {
    color: '#FFD796',
    fontSize: 14,
    fontWeight: fontWeight.bold,
    marginTop: 6,
  },
  proTimerNote: {
    color: 'rgba(255, 255, 255, 0.6)',
    fontSize: 12,
    marginTop: 2,
    marginBottom: spacing.md,
  },
  proFeatureList: {
    gap: 10,
    marginBottom: spacing.lg,
  },
  proFeatureRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  featureCheck: {
    color: '#4ADE80',
    fontSize: 15,
    fontWeight: fontWeight.bold,
  },
  featureText: {
    color: colors.white,
    fontSize: 13,
  },
  claimOfferBtn: {
    backgroundColor: '#FFD796',
    borderRadius: borderRadius.full,
    paddingVertical: 14,
    alignItems: 'center',
  },
  claimOfferBtnText: {
    color: '#1E1B26',
    fontSize: 15,
    fontWeight: fontWeight.bold,
  },

  // ─────────────────────────────────────────────────────────────────
  // USER PROFILE MODAL
  // ─────────────────────────────────────────────────────────────────
  profileModalCard: {
    width: width * 0.9,
    borderRadius: 24,
    padding: spacing.lg,
    borderWidth: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.35,
    shadowRadius: 16,
    elevation: 8,
  },
  profileModalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  profileModalTitle: {
    fontSize: 18,
    fontWeight: fontWeight.bold,
  },
  profileUserBanner: {
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  profileLargeAvatar: {
    width: 68,
    height: 68,
    borderRadius: 34,
    borderWidth: 2,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 10,
  },
  profileLargeAvatarText: {
    fontSize: 28,
    fontWeight: '900',
  },
  profileDisplayName: {
    fontSize: 18,
    fontWeight: '800',
    marginBottom: 2,
  },
  profileDisplayEmail: {
    fontSize: 13,
    fontWeight: '500',
    marginBottom: 8,
  },
  profileStatusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 12,
  },
  statusDotMini: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  profileStatusBadgeText: {
    fontSize: 11,
    fontWeight: '700',
  },
  profileStatsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    borderRadius: 16,
    paddingVertical: 12,
    paddingHorizontal: 8,
    borderWidth: 1,
    marginBottom: spacing.md,
  },
  profileStatItem: {
    alignItems: 'center',
    flex: 1,
  },
  profileStatNumber: {
    fontSize: 18,
    fontWeight: '900',
    marginBottom: 2,
  },
  profileStatLabel: {
    fontSize: 11,
    fontWeight: '600',
  },
  profileStatDivider: {
    width: 1,
    height: 24,
  },
  profileActionsList: {
    gap: 10,
  },
  profileActionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderRadius: 14,
    paddingVertical: 12,
    paddingHorizontal: 12,
    borderWidth: 1,
  },
  profileActionLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
  },
  profileActionIconBox: {
    width: 32,
    height: 32,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  profileActionTitle: {
    fontSize: 13,
    fontWeight: '700',
    marginBottom: 1,
  },
  profileActionSubtitle: {
    fontSize: 11,
    fontWeight: '500',
  },
  profileSignOutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderWidth: 1.2,
    borderRadius: borderRadius.full,
    paddingVertical: 12,
    marginTop: 6,
  },
  profileSignOutText: {
    color: '#EF4444',
    fontSize: 13,
    fontWeight: '700',
  },
  profileSignInBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderRadius: borderRadius.full,
    paddingVertical: 13,
    marginTop: 6,
  },
  profileSignInText: {
    color: colors.white,
    fontSize: 14,
    fontWeight: '700',
  },
});
