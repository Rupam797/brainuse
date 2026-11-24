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
import Svg, { Path, Circle } from 'react-native-svg';
import { AppBackground } from '../components/AppBackground';
import { useStatsStore } from '../store/useStatsStore';
import { useSettingsStore } from '../store/useSettingsStore';
import { useAuthStore } from '../store/useAuthStore';
import ScrollCounterModule from '../native/ScrollCounterModule';
import { colors as staticColors, spacing, borderRadius, fontSize, fontWeight, useTheme } from '../theme/theme';
import { Icon } from '../components/Icon';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../types';
import { BrainLogoIcon } from '../components/BrandHeader';

// ── Inline SVG icons ─────────────────────────────────────────────────
const LifebuoyHelpIcon: React.FC<{ size?: number; color?: string }> = ({
  size = 15,
  color = '#1E2022',
}) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Circle cx={12} cy={12} r="10" stroke={color} strokeWidth={2} />
    <Circle cx={12} cy={12} r="4" stroke={color} strokeWidth={2} />
    <Path
      d="M4.93 4.93l4.24 4.24M14.83 14.83l4.24 4.24M14.83 9.17l4.24-4.24M4.93 19.07l4.24-4.24"
      stroke={color}
      strokeWidth={2}
      strokeLinecap="round"
    />
  </Svg>
);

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

  // Countdown timer for PRO banner
  const [timeLeft, setTimeLeft] = useState(10703);

  // Animations
  const floatAnim = useRef(new Animated.Value(0)).current;
  const breathAnim = useRef(new Animated.Value(1)).current;
  const tapScale = useRef(new Animated.Value(1)).current;
  const tapRotate = useRef(new Animated.Value(0)).current;
  const counterScale = useRef(new Animated.Value(1)).current;

  // Greeting notification banner (auto-dismisses 3 seconds after redirect/login to home)
  const [greetingVisible, setGreetingVisible] = useState(true);
  const greetingAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    fetchTodayStats();
    fetchStreaks();
    checkPermissions();

    const unsubscribe = ScrollCounterModule.onReelCountChanged((event) => {
      updateLiveReelCount(event.appName, event.reelCount, event.sessionSeconds);
      Animated.sequence([
        Animated.timing(counterScale, { toValue: 1.15, duration: 150, useNativeDriver: true }),
        Animated.spring(counterScale, { toValue: 1, friction: 4, tension: 120, useNativeDriver: true }),
      ]).start();
    });

    const floatLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(floatAnim, { toValue: -12, duration: 1800, useNativeDriver: true }),
        Animated.timing(floatAnim, { toValue: 0, duration: 1800, useNativeDriver: true }),
      ])
    );
    const breathLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(breathAnim, { toValue: 1.03, duration: 1800, useNativeDriver: true }),
        Animated.timing(breathAnim, { toValue: 1, duration: 1800, useNativeDriver: true }),
      ])
    );
    floatLoop.start();
    breathLoop.start();

    const interval = setInterval(() => {
      setTimeLeft((prev) => (prev > 0 ? prev - 1 : 10800));
    }, 1000);

    // Auto-dismiss the greeting notification banner after 3 seconds
    const greetingTimer = setTimeout(() => {
      Animated.timing(greetingAnim, {
        toValue: 0,
        duration: 450,
        useNativeDriver: true,
      }).start(() => {
        setGreetingVisible(false);
      });
    }, 3000);

    return () => {
      unsubscribe();
      clearInterval(interval);
      clearTimeout(greetingTimer);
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
    Animated.sequence([
      Animated.parallel([
        Animated.timing(tapScale, { toValue: 0.88, duration: 90, useNativeDriver: true }),
        Animated.timing(tapRotate, { toValue: -1, duration: 90, useNativeDriver: true }),
      ]),
      Animated.parallel([
        Animated.spring(tapScale, { toValue: 1.14, friction: 3, tension: 200, useNativeDriver: true }),
        Animated.timing(tapRotate, { toValue: 1, duration: 120, useNativeDriver: true }),
      ]),
      Animated.parallel([
        Animated.spring(tapScale, { toValue: 1, friction: 4, tension: 140, useNativeDriver: true }),
        Animated.timing(tapRotate, { toValue: 0, duration: 100, useNativeDriver: true }),
      ]),
    ]).start();
  };

  const formatTimer = (totalSeconds: number) => {
    const h = Math.floor(totalSeconds / 3600);
    const m = Math.floor((totalSeconds % 3600) / 60);
    const s = totalSeconds % 60;
    return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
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

  // ── Theme-aware dynamic colors (Pure Full Black in Dark Mode) ───
  const textPrimary = isDark ? '#FFFFFF' : '#1E2022';
  const textSecondary = isDark ? '#9E9E9E' : '#6B7280';
  const cardBg = isDark ? '#121212' : '#FFFFFF';
  const cardBorder = isDark ? 'rgba(255,255,255,0.10)' : '#F0ECE4';
  const overlayBg = isDark ? 'rgba(0,0,0,0.80)' : 'rgba(0,0,0,0.5)';
  const modalCardBg = isDark ? '#121212' : '#FFFFFF';
  const modalCardBorder = isDark ? 'rgba(255,255,255,0.12)' : '#F0ECE4';

  return (
    <AppBackground style={styles.screenContainer}>
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.mainContainer}>

          {/* ── TOP BAR ─────────────────────────────────────── */}
          <View style={styles.topBar}>
            <View style={styles.brandGroup}>
              <View style={[
                styles.brandEmblemWrapper,
                {
                  backgroundColor: isDark ? 'rgba(255,255,255,0.1)' : '#F9ECE7',
                  borderColor: isDark ? 'rgba(255,255,255,0.2)' : 'rgba(192,80,59,0.2)',
                },
              ]}>
                <BrainLogoIcon size={20} color="#C0503B" />
              </View>
              <Text style={[styles.brandTitle, { color: isDark ? '#FFFFFF' : '#1E2022' }]}>
                BRAINUSE
              </Text>
            </View>

            <View style={styles.topRightActions}>
              {/* Help Pill */}
              <TouchableOpacity
                style={[
                  styles.helpPill,
                  {
                    backgroundColor: isDark ? 'rgba(255,255,255,0.08)' : '#FFFFFF',
                    borderColor: isDark ? 'rgba(255,255,255,0.18)' : '#E8E5DF',
                  },
                ]}
                onPress={() => setHelpModalVisible(true)}
                activeOpacity={0.8}
              >
                <LifebuoyHelpIcon size={14} color={isDark ? '#FFFFFF' : '#1E2022'} />
                <Text style={[styles.helpPillText, { color: isDark ? '#FFFFFF' : '#1E2022' }]}>
                  Help
                </Text>
              </TouchableOpacity>

              {/* Profile Avatar */}
              <TouchableOpacity
                style={[
                  styles.profileAvatarBtn,
                  {
                    backgroundColor: isDark ? 'rgba(192,80,59,0.22)' : '#FBEBE6',
                    borderColor: '#C0503B',
                  },
                ]}
                onPress={() => setProfileModalVisible(true)}
                activeOpacity={0.8}
              >
                <Text style={[styles.profileAvatarText, { color: '#C0503B' }]}>
                  {isAuthenticated && user?.name ? user.name.charAt(0).toUpperCase() : 'U'}
                </Text>
              </TouchableOpacity>
            </View>
          </View>

          <ScrollView
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
            refreshControl={
              <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#C0503B" />
            }
          >
            {/* ── GREETING ROW (Auto-dismisses after 3s on redirect/login) ── */}
            {greetingVisible && (
              <Animated.View
                style={{
                  opacity: greetingAnim,
                  transform: [
                    {
                      translateY: greetingAnim.interpolate({
                        inputRange: [0, 1],
                        outputRange: [-16, 0],
                      }),
                    },
                  ],
                }}
              >
                <TouchableOpacity
                  style={[
                    styles.userGreetingRow,
                    { backgroundColor: cardBg, borderColor: cardBorder },
                  ]}
                  onPress={() => setProfileModalVisible(true)}
                  activeOpacity={0.85}
                >
                  <View style={styles.greetingLeft}>
                    <View style={[styles.greetingAvatarMini, { backgroundColor: '#C0503B' }]}>
                      <Text style={styles.greetingAvatarMiniText}>
                        {isAuthenticated && user?.name ? user.name.charAt(0).toUpperCase() : 'U'}
                      </Text>
                    </View>
                    <View>
                      <Text style={[styles.greetingSubtext, { color: textSecondary }]}>
                        Welcome back,
                      </Text>
                      <Text style={[styles.greetingName, { color: textPrimary }]}>
                        {isAuthenticated && user?.name ? user.name : 'Mindful Scroller'}
                      </Text>
                    </View>
                  </View>

                  <View style={[
                    styles.streakBadge,
                    { backgroundColor: isDark ? 'rgba(255,107,0,0.12)' : '#FFF4EC' },
                  ]}>
                    <Icon name="flame" size={13} color="#C0503B" />
                    <Text style={styles.streakBadgeText}>
                      {streaks?.currentStreak || 1}d Streak
                    </Text>
                    <Icon name="chevronRight" size={13} color="#C0503B" strokeWidth={2.4} />
                  </View>
                </TouchableOpacity>
              </Animated.View>
            )}

            {/* ── HERO SECTION ──────────────────────────────── */}
            <View style={styles.heroCenter}>
              {/* Animated Brain Mascot */}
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

              {/* Counter Number */}
              <Animated.Text
                style={[
                  styles.heroCounterNumber,
                  {
                    color: textPrimary,
                    transform: [{ scale: counterScale }],
                  },
                ]}
              >
                {totalReels}
              </Animated.Text>

              {/* Subtitle */}
              <Text style={[styles.heroSubtitle, { color: textSecondary }]}>
                Reels Scrolled Today
              </Text>

              {/* App Pills */}
              <View style={styles.appPillsRow}>
                <View style={[
                  styles.appPill,
                  {
                    backgroundColor: isDark ? 'rgba(255,255,255,0.08)' : '#FFFFFF',
                    borderColor: isDark ? 'rgba(255,255,255,0.18)' : '#F0ECE4',
                  },
                ]}>
                  <Icon name="instagramFavicon" size={22} />
                  <Text style={[styles.appPillCount, { color: textPrimary }]}>
                    {instagramCount > 0 ? instagramCount : totalReels}
                  </Text>
                </View>

                {youtubeCount > 0 && (
                  <View style={[
                    styles.appPill,
                    {
                      backgroundColor: isDark ? 'rgba(255,255,255,0.08)' : '#FFFFFF',
                      borderColor: isDark ? 'rgba(255,255,255,0.18)' : '#F0ECE4',
                    },
                  ]}>
                    <Icon name="youtubeFavicon" size={22} />
                    <Text style={[styles.appPillCount, { color: textPrimary }]}>{youtubeCount}</Text>
                  </View>
                )}

                {facebookCount > 0 && (
                  <View style={[
                    styles.appPill,
                    {
                      backgroundColor: isDark ? 'rgba(255,255,255,0.08)' : '#FFFFFF',
                      borderColor: isDark ? 'rgba(255,255,255,0.18)' : '#F0ECE4',
                    },
                  ]}>
                    <Icon name="facebookFavicon" size={22} />
                    <Text style={[styles.appPillCount, { color: textPrimary }]}>{facebookCount}</Text>
                  </View>
                )}
              </View>
            </View>

            {/* ── PRO BANNER ────────────────────────────────── */}
            <TouchableOpacity
              onPress={() => setProModalVisible(true)}
              activeOpacity={0.88}
              style={[
                styles.proBannerCard,
                {
                  backgroundColor: isDark ? '#121212' : '#FFFFFF',
                  borderColor: isDark ? 'rgba(192,80,59,0.4)' : '#F0ECE4',
                },
              ]}
            >
              <View style={[
                styles.proBadgePill,
                { backgroundColor: isDark ? '#C0503B' : '#FBEBE6' },
              ]}>
                <Text style={[styles.proBadgeText, { color: isDark ? '#FFFFFF' : '#C0503B' }]}>
                  PRO
                </Text>
              </View>

              <Text style={[styles.proOfferText, { color: textPrimary }]}>
                Claim 70% Off
              </Text>

              <View style={[
                styles.timerBox,
                {
                  backgroundColor: isDark ? 'rgba(255,255,255,0.08)' : '#FAF0EE',
                  borderColor: isDark ? 'rgba(255,255,255,0.1)' : '#F0ECE4',
                },
              ]}>
                <Text style={[styles.timerText, { color: '#C0503B' }]}>
                  {formatTimer(timeLeft)} ›
                </Text>
              </View>
            </TouchableOpacity>
          </ScrollView>
        </View>

        {/* ═══════════════════════════════════════════════════════════ */}
        {/* MODAL 1: Help & FAQs                                        */}
        {/* ═══════════════════════════════════════════════════════════ */}
        <Modal visible={helpModalVisible} transparent animationType="fade" onRequestClose={() => setHelpModalVisible(false)}>
          <TouchableOpacity style={[styles.modalOverlay, { backgroundColor: overlayBg }]} activeOpacity={1} onPress={() => setHelpModalVisible(false)}>
            <View style={[styles.helpModalCard, { backgroundColor: modalCardBg, borderColor: modalCardBorder }]}>
              <View style={styles.helpModalHeader}>
                <Text style={[styles.helpModalTitle, { color: textPrimary }]}>Need Help?</Text>
                <TouchableOpacity onPress={() => setHelpModalVisible(false)} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
                  <Icon name="close" size={16} color={textSecondary} />
                </TouchableOpacity>
              </View>

              <ScrollView style={{ maxHeight: 320 }} showsVerticalScrollIndicator={false}>
                {[
                  {
                    q: 'How does BRAINUSE count reels?',
                    a: 'Using the Android Accessibility Service, BRAINUSE detects swipe gestures in Instagram, YouTube Shorts, and Facebook. No personal data, passwords, or messages are ever read.',
                  },
                  {
                    q: 'Counter not updating?',
                    a: 'Make sure Accessibility & Overlay permissions are turned on in your phone settings. You can re-enable them anytime from the Settings tab.',
                  },
                  {
                    q: 'How to add the Home Screen Widget?',
                    a: "Touch & hold any empty space on your phone's Home Screen, tap \"Widgets\", and drag BRAINUSE to your screen.",
                  },
                ].map(({ q, a }) => (
                  <View key={q} style={styles.faqItem}>
                    <Text style={[styles.faqQuestion, { color: textPrimary }]}>{q}</Text>
                    <Text style={[styles.faqAnswer, { color: textSecondary }]}>{a}</Text>
                  </View>
                ))}
              </ScrollView>

              <TouchableOpacity
                style={[styles.helpActionBtn, { backgroundColor: '#C0503B' }]}
                onPress={() => setHelpModalVisible(false)}
                activeOpacity={0.85}
              >
                <Text style={styles.helpActionBtnText}>Got It</Text>
              </TouchableOpacity>
            </View>
          </TouchableOpacity>
        </Modal>

        {/* ═══════════════════════════════════════════════════════════ */}
        {/* MODAL 2: Pro Upgrade                                        */}
        {/* ═══════════════════════════════════════════════════════════ */}
        <Modal visible={proModalVisible} transparent animationType="fade" onRequestClose={() => setProModalVisible(false)}>
          <TouchableOpacity style={[styles.modalOverlay, { backgroundColor: overlayBg }]} activeOpacity={1} onPress={() => setProModalVisible(false)}>
            <View style={[styles.helpModalCard, { backgroundColor: modalCardBg, borderColor: modalCardBorder }]}>
              <View style={styles.proHeaderRow}>
                <View style={[styles.proBigBadge, { backgroundColor: isDark ? '#C0503B' : '#FBEBE6' }]}>
                  <Text style={[styles.proBigBadgeText, { color: isDark ? '#FFFFFF' : '#C0503B' }]}>PRO</Text>
                </View>
                <Text style={[styles.proHeading, { color: textPrimary }]}>BRAINUSE Premium</Text>
              </View>

              <Text style={[styles.proSpecialPrice, { color: '#C0503B' }]}>
                Special Launch Offer: 70% Off
              </Text>
              <Text style={[styles.proTimerNote, { color: textSecondary }]}>
                Offer expires in: {formatTimer(timeLeft)}
              </Text>

              <View style={styles.proFeatureList}>
                {[
                  'Custom Daily Reel Limits & Alarms',
                  'Unlimited Streak Shield & Recovery',
                  'Exclusive Animated Brain Avatars',
                  'Advanced Weekly & Monthly Analytics',
                ].map((feat) => (
                  <View key={feat} style={styles.proFeatureRow}>
                    <Icon name="check" size={13} color="#3B6B4C" style={{ marginRight: 6 }} />
                    <Text style={[styles.featureText, { color: textPrimary }]}>{feat}</Text>
                  </View>
                ))}
              </View>

              <TouchableOpacity
                style={[styles.claimOfferBtn, { backgroundColor: '#C0503B' }]}
                onPress={() => setProModalVisible(false)}
                activeOpacity={0.88}
              >
                <Text style={styles.claimOfferBtnText}>Claim 70% Off Now</Text>
              </TouchableOpacity>
            </View>
          </TouchableOpacity>
        </Modal>

        {/* ═══════════════════════════════════════════════════════════ */}
        {/* MODAL 3: User Profile                                        */}
        {/* ═══════════════════════════════════════════════════════════ */}
        <Modal visible={profileModalVisible} transparent animationType="fade" onRequestClose={() => setProfileModalVisible(false)}>
          <TouchableOpacity style={[styles.modalOverlay, { backgroundColor: overlayBg }]} activeOpacity={1} onPress={() => setProfileModalVisible(false)}>
            <View style={[styles.profileModalCard, { backgroundColor: modalCardBg, borderColor: modalCardBorder }]}>
              {/* Header */}
              <View style={styles.profileModalHeader}>
                <Text style={[styles.profileModalTitle, { color: textPrimary }]}>My Profile</Text>
                <TouchableOpacity onPress={() => setProfileModalVisible(false)} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
                  <Icon name="close" size={16} color={textSecondary} />
                </TouchableOpacity>
              </View>

              {/* Avatar Banner */}
              <View style={styles.profileUserBanner}>
                <View style={[
                  styles.profileLargeAvatar,
                  { backgroundColor: '#FBEBE6', borderColor: '#C0503B' },
                ]}>
                  {isAuthenticated && user?.name ? (
                    <Text style={[styles.profileLargeAvatarText, { color: '#C0503B' }]}>
                      {user.name.charAt(0).toUpperCase()}
                    </Text>
                  ) : (
                    <Icon name="user" size={32} color="#C0503B" />
                  )}
                </View>

                <Text style={[styles.profileDisplayName, { color: textPrimary }]}>
                  {isAuthenticated && user?.name ? user.name : 'Guest User'}
                </Text>
                <Text style={[styles.profileDisplayEmail, { color: textSecondary }]}>
                  {isAuthenticated && user?.email ? user.email : 'Local Session Only'}
                </Text>

                <View style={[
                  styles.profileStatusBadge,
                  { backgroundColor: isAuthenticated ? 'rgba(74,222,128,0.14)' : 'rgba(192,80,59,0.1)' },
                ]}>
                  <View style={[styles.statusDotMini, { backgroundColor: isAuthenticated ? '#4ADE80' : '#C0503B' }]} />
                  <Text style={[styles.profileStatusBadgeText, { color: isAuthenticated ? '#4ADE80' : '#C0503B' }]}>
                    {isAuthenticated ? 'Cloud Synced' : 'Guest Mode'}
                  </Text>
                </View>
              </View>

              {/* Quick Stats */}
              <View style={[
                styles.profileStatsRow,
                { backgroundColor: isDark ? 'rgba(0,0,0,0.3)' : '#FAF8F5', borderColor: cardBorder },
              ]}>
                <View style={styles.profileStatItem}>
                  <Text style={[styles.profileStatNumber, { color: textPrimary }]}>{totalReels}</Text>
                  <Text style={[styles.profileStatLabel, { color: textSecondary }]}>Today</Text>
                </View>
                <View style={[styles.profileStatDivider, { backgroundColor: cardBorder }]} />
                <View style={styles.profileStatItem}>
                  <Text style={[styles.profileStatNumber, { color: '#C0503B' }]}>{streaks?.currentStreak || 1}</Text>
                  <Text style={[styles.profileStatLabel, { color: textSecondary }]}>Streak Days</Text>
                </View>
                <View style={[styles.profileStatDivider, { backgroundColor: cardBorder }]} />
                <View style={styles.profileStatItem}>
                  <Text style={[styles.profileStatNumber, { color: '#3B6B4C' }]}>{dailyLimit}</Text>
                  <Text style={[styles.profileStatLabel, { color: textSecondary }]}>Limit Goal</Text>
                </View>
              </View>

              {/* Actions */}
              <View style={styles.profileActionsList}>
                {/* Settings */}
                <TouchableOpacity
                  style={[
                    styles.profileActionItem,
                    { backgroundColor: isDark ? 'rgba(255,255,255,0.05)' : '#FAF8F5', borderColor: cardBorder },
                  ]}
                  onPress={() => { setProfileModalVisible(false); (navigation as any).navigate('Settings'); }}
                  activeOpacity={0.75}
                >
                  <View style={styles.profileActionLeft}>
                    <View style={[styles.profileActionIconBox, { backgroundColor: 'rgba(124,58,237,0.12)' }]}>
                      <Icon name="settings" size={17} color="#A78BFA" />
                    </View>
                    <View>
                      <Text style={[styles.profileActionTitle, { color: textPrimary }]}>Settings & Preferences</Text>
                      <Text style={[styles.profileActionSubtitle, { color: textSecondary }]}>App limits, overlay & tracking</Text>
                    </View>
                  </View>
                  <Icon name="chevronRight" size={15} color={textSecondary} />
                </TouchableOpacity>

                {/* Theme toggle */}
                <View style={[
                  styles.profileActionItem,
                  { backgroundColor: isDark ? 'rgba(255,255,255,0.05)' : '#FAF8F5', borderColor: cardBorder },
                ]}>
                  <View style={styles.profileActionLeft}>
                    <View style={[styles.profileActionIconBox, { backgroundColor: isDark ? 'rgba(255,180,95,0.18)' : 'rgba(192,80,59,0.1)' }]}>
                      <Icon name={isDark ? 'moon' : 'sun'} size={17} color={isDark ? '#FFB45F' : '#C0503B'} />
                    </View>
                    <View>
                      <Text style={[styles.profileActionTitle, { color: textPrimary }]}>
                        {isDark ? 'Dark Theme' : 'Light Theme'}
                      </Text>
                      <Text style={[styles.profileActionSubtitle, { color: textSecondary }]}>Tap switch to change appearance</Text>
                    </View>
                  </View>
                  <Switch
                    value={isDark}
                    onValueChange={toggleTheme}
                    trackColor={{ false: '#E8E5DF', true: '#C0503B' }}
                    thumbColor="#FFFFFF"
                  />
                </View>

                {/* Sign in/out */}
                {isAuthenticated ? (
                  <TouchableOpacity
                    style={[styles.profileSignOutBtn, { borderColor: 'rgba(239,68,68,0.4)' }]}
                    onPress={() => {
                      setProfileModalVisible(false);
                      Alert.alert('Sign Out', 'Are you sure you want to sign out?', [
                        { text: 'Cancel', style: 'cancel' },
                        { text: 'Sign Out', style: 'destructive', onPress: async () => { await logout(); (navigation as any).replace('Auth'); } },
                      ]);
                    }}
                    activeOpacity={0.8}
                  >
                    <Icon name="logout" size={16} color="#EF4444" />
                    <Text style={styles.profileSignOutText}>Sign Out</Text>
                  </TouchableOpacity>
                ) : (
                  <TouchableOpacity
                    style={[styles.profileSignInBtn, { backgroundColor: '#C0503B' }]}
                    onPress={() => { setProfileModalVisible(false); (navigation as any).navigate('Login'); }}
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

// ── Static StyleSheet (layout only — colors applied inline above) ────
const styles = StyleSheet.create({
  screenContainer: { flex: 1 },
  safeArea: { flex: 1 },
  mainContainer: { flex: 1 },
  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 4,
    paddingBottom: 24,
    gap: 14,
  },

  // ── Top Bar ───────────────────────────────────────────────────
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 10,
  },
  brandGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  brandEmblemWrapper: {
    width: 36,
    height: 36,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1.2,
  },
  brandTitle: {
    fontSize: 20,
    fontWeight: '900',
    letterSpacing: 0.8,
  },
  topRightActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  helpPill: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 20,
    paddingVertical: 6,
    paddingHorizontal: 12,
    gap: 5,
    borderWidth: 1,
  },
  helpPillText: {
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
  },
  profileAvatarText: {
    fontSize: 15,
    fontWeight: '800',
  },

  // ── Greeting Row ──────────────────────────────────────────────
  userGreetingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderRadius: 16,
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderWidth: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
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
    color: '#FFFFFF',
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
  streakBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingVertical: 5,
    paddingHorizontal: 10,
    borderRadius: 12,
  },
  streakIcon: {
    fontSize: 13,
    color: '#C0503B',
  },
  streakBadgeText: {
    color: '#C0503B',
    fontSize: 12,
    fontWeight: '800',
  },

  // ── Hero Center ───────────────────────────────────────────────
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
    fontSize: 76,
    fontWeight: '900',
    lineHeight: 82,
    textAlign: 'center',
  },
  heroSubtitle: {
    fontSize: 16,
    fontWeight: '600',
    marginTop: 4,
    marginBottom: 18,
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
    borderRadius: 24,
    paddingVertical: 8,
    paddingHorizontal: 16,
    gap: 8,
    borderWidth: 1,
  },
  appPillCount: {
    fontSize: 16,
    fontWeight: '800',
  },

  // ── PRO Banner ────────────────────────────────────────────────
  proBannerCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderRadius: 20,
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderWidth: 1.2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 6,
    elevation: 2,
  },
  proBadgePill: {
    borderRadius: 14,
    paddingVertical: 5,
    paddingHorizontal: 10,
  },
  proBadgeText: {
    fontSize: 12,
    fontWeight: '900',
  },
  proOfferText: {
    fontSize: 15,
    fontWeight: '800',
    flex: 1,
    marginLeft: 10,
  },
  timerBox: {
    borderRadius: 10,
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderWidth: 1,
  },
  timerText: {
    fontSize: 13,
    fontWeight: '800',
    fontFamily: 'monospace',
    letterSpacing: 0.5,
  },

  // ── Modals ────────────────────────────────────────────────────
  modalOverlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.md,
  },
  helpModalCard: {
    width: width * 0.9,
    borderRadius: 24,
    padding: spacing.lg,
    borderWidth: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.15,
    shadowRadius: 16,
    elevation: 8,
  },
  helpModalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  helpModalTitle: {
    fontSize: 18,
    fontWeight: fontWeight.bold,
  },
  closeModalText: {
    fontSize: 18,
  },
  faqItem: {
    marginBottom: spacing.md,
  },
  faqQuestion: {
    fontSize: 14,
    fontWeight: fontWeight.bold,
    marginBottom: 4,
  },
  faqAnswer: {
    fontSize: 12.5,
    lineHeight: 18,
  },
  helpActionBtn: {
    borderRadius: borderRadius.full,
    paddingVertical: 13,
    alignItems: 'center',
    marginTop: spacing.sm,
  },
  helpActionBtnText: {
    color: '#FFFFFF',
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
    borderRadius: 8,
    paddingVertical: 4,
    paddingHorizontal: 8,
  },
  proBigBadgeText: {
    fontSize: 12,
    fontWeight: fontWeight.bold,
  },
  proHeading: {
    fontSize: 18,
    fontWeight: fontWeight.bold,
  },
  proSpecialPrice: {
    fontSize: 14,
    fontWeight: fontWeight.bold,
    marginTop: 6,
  },
  proTimerNote: {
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
    color: '#3B6B4C',
    fontSize: 15,
    fontWeight: fontWeight.bold,
  },
  featureText: {
    fontSize: 13,
    flex: 1,
  },
  claimOfferBtn: {
    borderRadius: borderRadius.full,
    paddingVertical: 14,
    alignItems: 'center',
  },
  claimOfferBtnText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: fontWeight.bold,
  },

  // ── Profile Modal ─────────────────────────────────────────────
  profileModalCard: {
    width: width * 0.9,
    borderRadius: 24,
    padding: spacing.lg,
    borderWidth: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.12,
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
  statusDotMini: { width: 6, height: 6, borderRadius: 3 },
  profileStatusBadgeText: { fontSize: 11, fontWeight: '700' },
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
  profileStatItem: { alignItems: 'center', flex: 1 },
  profileStatNumber: { fontSize: 18, fontWeight: '900', marginBottom: 2 },
  profileStatLabel: { fontSize: 11, fontWeight: '600' },
  profileStatDivider: { width: 1, height: 24 },
  profileActionsList: { gap: 10 },
  profileActionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderRadius: 14,
    paddingVertical: 12,
    paddingHorizontal: 12,
    borderWidth: 1,
  },
  profileActionLeft: { flexDirection: 'row', alignItems: 'center', gap: 10, flex: 1 },
  profileActionIconBox: {
    width: 32,
    height: 32,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  profileActionTitle: { fontSize: 13, fontWeight: '700', marginBottom: 1 },
  profileActionSubtitle: { fontSize: 11, fontWeight: '500' },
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
  profileSignOutText: { color: '#EF4444', fontSize: 13, fontWeight: '700' },
  profileSignInBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderRadius: borderRadius.full,
    paddingVertical: 13,
    marginTop: 6,
  },
  profileSignInText: { color: '#FFFFFF', fontSize: 14, fontWeight: '700' },
});
