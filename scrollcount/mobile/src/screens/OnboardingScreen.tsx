import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Modal,
  SafeAreaView,
  AppState,
  Image,
  Dimensions,
  Animated,
  ScrollView,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../types';
import { AppBackground } from '../components/AppBackground';
import ScrollCounterModule from '../native/ScrollCounterModule';
import { useSettingsStore } from '../store/useSettingsStore';
import { useAuthStore } from '../store/useAuthStore';
import { colors, spacing, borderRadius, fontSize, fontWeight } from '../theme/theme';
import { Icon } from '../components/Icon';

const { width } = Dimensions.get('window');

interface GuideStep {
  num: number;
  text: string;
}

interface PermissionConfig {
  id: 'overlay' | 'accessibility' | 'usage';
  title: string;
  subtitle: string;
  guideHeader: string;
  guideSubheader?: string;
  guideToggleTitle: string;
  guideToggleDesc: string;
  steps: GuideStep[];
  whyTitle: string;
  whyExplanation: string;
}

const PERMISSIONS: PermissionConfig[] = [
  {
    id: 'overlay',
    title: 'Display over other apps',
    subtitle: 'To show reels count',
    guideHeader: 'Display over other apps',
    guideToggleTitle: 'Display over other apps',
    guideToggleDesc:
      'This permission allows BRAINUSE to appear on top of other apps. This is needed to show the live reels counter bubble while browsing.',
    steps: [
      { num: 1, text: 'Tap on "BRAINUSE"' },
      { num: 2, text: 'Turn on the "Allow display over other apps" toggle' },
    ],
    whyTitle: 'Why Display Over Other Apps?',
    whyExplanation:
      'BRAINUSE displays a small, non-intrusive floating counter on top of Instagram, YouTube Shorts, or Facebook so you can monitor your scroll count in real-time. Without this permission, the floating widget cannot be shown.',
  },
  {
    id: 'accessibility',
    title: 'Accessibility service',
    subtitle: 'To detect scrolling reels & shorts',
    guideHeader: 'Accessibility',
    guideSubheader: 'Downloaded apps',
    guideToggleTitle: 'Use BRAINUSE',
    guideToggleDesc:
      'Detect vertical scrolling gestures inside Instagram, Facebook, and YouTube Shorts. Zero personal messages or data are ever collected.',
    steps: [
      { num: 1, text: 'Tap on "Downloaded apps"' },
      { num: 2, text: 'Tap on "BRAINUSE"' },
      { num: 3, text: 'Turn on the toggle' },
      { num: 4, text: 'Select "Allow"' },
    ],
    whyTitle: 'Why Accessibility Service?',
    whyExplanation:
      'The Accessibility Service is strictly used to detect swipe gestures when you move to the next reel or short video. We NEVER observe or record personal messages, passwords, keystrokes, screen pixels, or personal data. All processing occurs 100% locally on your phone.',
  },
  {
    id: 'usage',
    title: 'Usage access',
    subtitle: 'To track daily scrolling time',
    guideHeader: 'Usage access',
    guideToggleTitle: 'Permit usage access',
    guideToggleDesc:
      'Allows BRAINUSE to monitor screen time spent inside supported video platforms for your analytics and streak calculations.',
    steps: [
      { num: 1, text: 'Tap on "BRAINUSE" in the list' },
      { num: 2, text: 'Turn on the "Permit usage access" toggle' },
    ],
    whyTitle: 'Why Usage Access?',
    whyExplanation:
      'Usage Access allows BRAINUSE to calculate how many minutes and hours you spend scrolling short-form video apps every day, enabling you to set mindful limits and track healthy habits.',
  },
];

export const OnboardingScreen: React.FC = () => {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { permissions, checkPermissions } = useSettingsStore();
  const { isAuthenticated } = useAuthStore();

  const [activeGuideItem, setActiveGuideItem] = useState<PermissionConfig | null>(null);
  const [whyModalVisible, setWhyModalVisible] = useState(false);

  // Fade animation for newly revealed items
  const fadeAnim = useRef(new Animated.Value(1)).current;

  const isGranted = (id: 'overlay' | 'accessibility' | 'usage'): boolean => {
    if (id === 'overlay') return !!permissions.overlay;
    if (id === 'accessibility') return !!permissions.accessibility;
    if (id === 'usage') return !!permissions.usageAccess;
    return false;
  };

  const allGranted =
    permissions.overlay && permissions.accessibility && permissions.usageAccess;

  // Refresh permissions on app resume from Android Settings
  useEffect(() => {
    checkPermissions();

    const subscription = AppState.addEventListener('change', async (nextAppState) => {
      if (nextAppState === 'active') {
        await checkPermissions();
        // Trigger smooth fade animation when returning
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 350,
          useNativeDriver: true,
        }).start();
      }
    });

    return () => subscription.remove();
  }, [checkPermissions, fadeAnim]);

  // Determine which items should be visible "one by one":
  // We show all items that are already granted, PLUS the first item that is NOT yet granted.
  // Items after the first ungranted item stay hidden until the prerequisite is completed.
  const visiblePermissions: PermissionConfig[] = [];
  for (let i = 0; i < PERMISSIONS.length; i++) {
    const item = PERMISSIONS[i];
    visiblePermissions.push(item);
    if (!isGranted(item.id)) {
      // Stop here: only show up to this first ungranted permission
      break;
    }
  }

  const handleOpenGuide = (item: PermissionConfig) => {
    setActiveGuideItem(item);
  };

  const handleProceedToSettings = () => {
    if (!activeGuideItem) return;
    const targetId = activeGuideItem.id;
    setActiveGuideItem(null);

    if (targetId === 'overlay') {
      ScrollCounterModule.openOverlaySettings();
    } else if (targetId === 'accessibility') {
      ScrollCounterModule.openAccessibilitySettings();
    } else if (targetId === 'usage') {
      ScrollCounterModule.openUsageAccessSettings();
    }
  };

  const handleFinish = () => {
    navigation.navigate('WidgetPrompt');
  };

  return (
    <AppBackground>
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.container}>
          {/* Header Title */}
          <View style={styles.headerSection}>
            <Text style={styles.mainTitle}>
              Enable permissions to{'\n'}start counting reels
            </Text>
          </View>

          {/* Progressive Permissions List */}
          <ScrollView
            style={styles.listContainer}
            contentContainerStyle={styles.listContent}
            showsVerticalScrollIndicator={false}
          >
            {visiblePermissions.map((item, index) => {
              const granted = isGranted(item.id);
              return (
                <Animated.View
                  key={item.id}
                  style={[
                    styles.permissionCard,
                    granted && styles.permissionCardGranted,
                    { opacity: fadeAnim },
                  ]}
                >
                  <View style={styles.cardInfo}>
                    <Text
                      style={[
                        styles.permissionTitle,
                        granted && styles.permissionTitleGranted,
                      ]}
                    >
                      {item.title}
                    </Text>
                    <Text
                      style={[
                        styles.permissionSubtitle,
                        granted && styles.permissionSubtitleGranted,
                      ]}
                    >
                      {item.subtitle}
                    </Text>
                  </View>

                  {granted ? (
                    <View style={styles.checkCircleBadge}>
                      <Icon name="check" size={16} color="#FFFFFF" strokeWidth={3} />
                    </View>
                  ) : (
                    <TouchableOpacity
                      style={styles.allowButton}
                      onPress={() => handleOpenGuide(item)}
                      activeOpacity={0.85}
                    >
                      <Text style={styles.allowButtonText}>Allow</Text>
                    </TouchableOpacity>
                  )}
                </Animated.View>
              );
            })}

            {/* When all permissions are granted, show the final continue button */}
            {allGranted && (
              <Animated.View style={styles.completionContainer}>
                <View style={styles.completionBanner}>
                  <Text style={styles.completionEmoji}>🎉</Text>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.completionBannerTitle}>All Set!</Text>
                    <Text style={styles.completionBannerSub}>
                      Permissions enabled. Ready to track your reels!
                    </Text>
                  </View>
                </View>

                <TouchableOpacity
                  style={styles.continueBtn}
                  onPress={handleFinish}
                  activeOpacity={0.88}
                >
                  <Text style={styles.continueBtnText}>Continue to BRAINUSE →</Text>
                </TouchableOpacity>
              </Animated.View>
            )}
          </ScrollView>

          {/* Bottom Info Bar: "Why should I give this permission?" */}
          <View style={styles.bottomSection}>
            <TouchableOpacity
              style={styles.whyButtonPill}
              onPress={() => setWhyModalVisible(true)}
              activeOpacity={0.85}
            >
              <View style={styles.whyIconContainer}>
                <Icon name="bolt" size={14} color={colors.c1} strokeWidth={2.4} />
              </View>
              <Text style={styles.whyButtonText}>Why should I give this permission?</Text>
              <Icon
                name="chevronRight"
                size={14}
                color="rgba(255, 255, 255, 0.8)"
                strokeWidth={2.5}
              />
            </TouchableOpacity>

            {!allGranted && (
              <TouchableOpacity
                style={styles.skipBtn}
                onPress={handleFinish}
                activeOpacity={0.7}
              >
                <Text style={styles.skipText}>Skip for now</Text>
              </TouchableOpacity>
            )}
          </View>
        </View>

        {/* ───────────────────────────────────────────────────────────── */}
        {/* MODAL 1: Visual Settings Guide (Step-by-step instructions)    */}
        {/* ───────────────────────────────────────────────────────────── */}
        <Modal
          visible={!!activeGuideItem}
          transparent
          animationType="fade"
          onRequestClose={() => setActiveGuideItem(null)}
        >
          <View style={styles.modalOverlay}>
            <View style={styles.guideCard}>
              {/* Simulated Settings Mockup */}
              <View style={styles.guidePhoneMockup}>
                {/* Mockup Header Bar */}
                <View style={styles.mockupHeader}>
                  <Icon
                    name="chevronRight"
                    size={16}
                    color={colors.white}
                    strokeWidth={2.4}
                    style={{ transform: [{ rotate: '180deg' }] }}
                  />
                  <Text style={styles.mockupTitle} numberOfLines={1}>
                    {activeGuideItem?.guideHeader}
                  </Text>
                  <View style={{ width: 16 }} />
                </View>

                {/* Subheader path (if applicable, e.g. for Accessibility) */}
                {activeGuideItem?.guideSubheader && (
                  <View style={styles.mockupSubheaderRow}>
                    <Text style={styles.mockupSubheaderText}>
                      General  ›  {activeGuideItem.guideSubheader}
                    </Text>
                  </View>
                )}

                {/* App Identity Banner */}
                <View style={styles.mockupAppSection}>
                  <View style={styles.mockupAppIconWrapper}>
                    <Image
                      source={require('../brain_health/brain_1.png')}
                      style={styles.mockupBrainImg}
                      resizeMode="contain"
                    />
                  </View>
                  <Text style={styles.mockupAppName}>BRAINUSE</Text>
                  <Text style={styles.mockupAppVersion}>v1.0.0</Text>
                </View>

                {/* Simulated Setting Toggle Row */}
                <View style={styles.mockupToggleRow}>
                  <Text style={styles.mockupToggleTitle}>
                    {activeGuideItem?.guideToggleTitle}
                  </Text>
                  <View style={styles.mockupToggleSwitchActive}>
                    <View style={styles.mockupToggleThumbActive} />
                  </View>
                </View>

                {/* Setting Description */}
                <Text style={styles.mockupToggleDesc}>
                  {activeGuideItem?.guideToggleDesc}
                </Text>
              </View>

              {/* Numbered Instruction Steps */}
              <View style={styles.instructionsContainer}>
                {activeGuideItem?.steps.map((st) => (
                  <View key={st.num} style={styles.instructionStep}>
                    <View style={styles.stepNumBadge}>
                      <Text style={styles.stepNumText}>{st.num}</Text>
                    </View>
                    <Text style={styles.instructionText}>{st.text}</Text>
                  </View>
                ))}
              </View>

              {/* Action Button: Got It */}
              <TouchableOpacity
                style={styles.gotItButton}
                onPress={handleProceedToSettings}
                activeOpacity={0.88}
              >
                <Text style={styles.gotItText}>Got It</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>

        {/* ───────────────────────────────────────────────────────────── */}
        {/* MODAL 2: "Why should I give this permission?" Details         */}
        {/* ───────────────────────────────────────────────────────────── */}
        <Modal
          visible={whyModalVisible}
          transparent
          animationType="fade"
          onRequestClose={() => setWhyModalVisible(false)}
        >
          <TouchableOpacity
            style={styles.modalOverlay}
            activeOpacity={1}
            onPress={() => setWhyModalVisible(false)}
          >
            <View style={styles.whyExplanationCard}>
              <View style={styles.whyHeaderRow}>
                <View style={styles.whyBadgeIcon}>
                  <Icon name="bolt" size={18} color={colors.c1} strokeWidth={2.4} />
                </View>
                <Text style={styles.whyHeadingTitle}>Permission Details</Text>
              </View>

              <ScrollView
                style={{ maxHeight: 380 }}
                showsVerticalScrollIndicator={false}
              >
                {PERMISSIONS.map((p) => (
                  <View key={p.id} style={styles.whyItemBox}>
                    <View style={styles.whyItemHeader}>
                      <Text style={styles.whyTargetName}>{p.title}</Text>
                      {isGranted(p.id) && (
                        <View style={styles.grantedMiniPill}>
                          <Text style={styles.grantedMiniText}>✓ Granted</Text>
                        </View>
                      )}
                    </View>
                    <Text style={styles.whyTargetDesc}>{p.whyExplanation}</Text>
                  </View>
                ))}
              </ScrollView>

              <View style={styles.privacyGuaranteeBox}>
                <Icon name="check" size={14} color="#10B981" strokeWidth={2.5} />
                <Text style={styles.privacyGuaranteeText}>
                  100% Privacy Focused: Zero audio, messages, passwords, or personal screens are ever stored or shared. All tracking runs locally on your device.
                </Text>
              </View>

              <TouchableOpacity
                style={styles.whyCloseBtn}
                onPress={() => setWhyModalVisible(false)}
                activeOpacity={0.85}
              >
                <Text style={styles.whyCloseBtnText}>Close</Text>
              </TouchableOpacity>
            </View>
          </TouchableOpacity>
        </Modal>
      </SafeAreaView>
    </AppBackground>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  container: {
    flex: 1,
    paddingHorizontal: spacing.md,
    justifyContent: 'space-between',
    paddingVertical: spacing.md,
  },
  headerSection: {
    paddingTop: spacing.lg,
    paddingBottom: spacing.md,
    alignItems: 'center',
  },
  mainTitle: {
    color: colors.white,
    fontSize: 26,
    fontWeight: fontWeight.bold,
    textAlign: 'center',
    lineHeight: 34,
    letterSpacing: -0.3,
    textShadowColor: 'rgba(0, 0, 0, 0.2)',
    textShadowOffset: { width: 0, height: 1.5 },
    textShadowRadius: 4,
  },

  // ─────────────────────────────────────────────────────────────────
  // PROGRESSIVE PERMISSIONS LIST
  // ─────────────────────────────────────────────────────────────────
  listContainer: {
    flex: 1,
  },
  listContent: {
    paddingVertical: spacing.md,
    gap: spacing.md,
  },
  permissionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    borderRadius: 22,
    paddingVertical: 18,
    paddingHorizontal: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.12,
    shadowRadius: 10,
    elevation: 4,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.6)',
  },
  permissionCardGranted: {
    backgroundColor: 'rgba(255, 255, 255, 0.82)',
    borderColor: 'rgba(255, 255, 255, 0.4)',
  },
  cardInfo: {
    flex: 1,
    paddingRight: spacing.md,
  },
  permissionTitle: {
    color: colors.textPrimary,
    fontSize: 16,
    fontWeight: fontWeight.bold,
    letterSpacing: -0.2,
  },
  permissionTitleGranted: {
    color: 'rgba(30, 27, 38, 0.65)',
  },
  permissionSubtitle: {
    color: colors.textSecondary,
    fontSize: 12.5,
    marginTop: 3,
  },
  permissionSubtitleGranted: {
    color: 'rgba(100, 116, 139, 0.7)',
  },
  allowButton: {
    backgroundColor: colors.c1,
    paddingHorizontal: 24,
    paddingVertical: 10,
    borderRadius: borderRadius.full,
    shadowColor: colors.c1,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.35,
    shadowRadius: 6,
    elevation: 3,
  },
  allowButtonText: {
    color: colors.white,
    fontSize: 14,
    fontWeight: fontWeight.bold,
  },
  checkCircleBadge: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#10B981',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#10B981',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 2,
  },

  // ─────────────────────────────────────────────────────────────────
  // COMPLETION CARD & PROCEED BUTTON
  // ─────────────────────────────────────────────────────────────────
  completionContainer: {
    marginTop: spacing.sm,
    gap: spacing.md,
  },
  completionBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    borderRadius: 20,
    padding: spacing.md,
    gap: spacing.sm,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.6)',
  },
  completionEmoji: {
    fontSize: 26,
  },
  completionBannerTitle: {
    color: colors.textPrimary,
    fontSize: 15,
    fontWeight: fontWeight.bold,
  },
  completionBannerSub: {
    color: colors.textSecondary,
    fontSize: 12,
    marginTop: 2,
  },
  continueBtn: {
    backgroundColor: colors.white,
    paddingVertical: 15,
    borderRadius: borderRadius.full,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.18,
    shadowRadius: 8,
    elevation: 4,
  },
  continueBtnText: {
    color: colors.c1,
    fontSize: 15,
    fontWeight: fontWeight.bold,
  },

  // ─────────────────────────────────────────────────────────────────
  // BOTTOM SECTION
  // ─────────────────────────────────────────────────────────────────
  bottomSection: {
    alignItems: 'center',
    gap: spacing.xs,
    paddingTop: spacing.xs,
  },
  whyButtonPill: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.22)',
    borderRadius: borderRadius.full,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.35)',
  },
  whyIconContainer: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: colors.white,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
  },
  whyButtonText: {
    flex: 1,
    color: colors.white,
    fontSize: 13,
    fontWeight: fontWeight.semibold,
  },
  skipBtn: {
    paddingVertical: 6,
    paddingHorizontal: 12,
  },
  skipText: {
    color: 'rgba(255, 255, 255, 0.8)',
    fontSize: 12,
  },

  // ─────────────────────────────────────────────────────────────────
  // GUIDE MODAL STYLES (MATCHING USER REFERENCE WITH OUR PALETTE)
  // ─────────────────────────────────────────────────────────────────
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.72)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.md,
  },
  guideCard: {
    width: width * 0.9,
    backgroundColor: '#1E1B26',
    borderRadius: 28,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.15)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.35,
    shadowRadius: 20,
    elevation: 10,
  },
  guidePhoneMockup: {
    backgroundColor: '#13111A',
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
    marginBottom: spacing.md,
  },
  mockupHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.sm,
  },
  mockupTitle: {
    color: colors.white,
    fontSize: 14,
    fontWeight: fontWeight.bold,
  },
  mockupSubheaderRow: {
    marginBottom: spacing.xs,
  },
  mockupSubheaderText: {
    color: 'rgba(255, 255, 255, 0.5)',
    fontSize: 10,
  },
  mockupAppSection: {
    alignItems: 'center',
    marginVertical: spacing.sm,
  },
  mockupAppIconWrapper: {
    width: 54,
    height: 54,
    borderRadius: 16,
    backgroundColor: '#FDF2E9',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 6,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 6,
    elevation: 3,
  },
  mockupBrainImg: {
    width: 38,
    height: 38,
  },
  mockupAppName: {
    color: colors.white,
    fontSize: 15,
    fontWeight: fontWeight.bold,
  },
  mockupAppVersion: {
    color: 'rgba(255, 255, 255, 0.5)',
    fontSize: 11,
    marginTop: 2,
  },
  mockupToggleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#262232',
    borderRadius: borderRadius.md,
    paddingVertical: 12,
    paddingHorizontal: 14,
    marginTop: 4,
  },
  mockupToggleTitle: {
    color: colors.white,
    fontSize: 13,
    fontWeight: fontWeight.semibold,
  },
  mockupToggleSwitchActive: {
    width: 44,
    height: 24,
    borderRadius: 12,
    backgroundColor: colors.c1,
    padding: 2,
    justifyContent: 'center',
    alignItems: 'flex-end',
  },
  mockupToggleThumbActive: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: colors.white,
  },
  mockupToggleDesc: {
    color: 'rgba(255, 255, 255, 0.6)',
    fontSize: 10,
    lineHeight: 14,
    marginTop: 8,
    paddingHorizontal: 4,
  },
  instructionsContainer: {
    gap: spacing.sm,
    marginBottom: spacing.lg,
  },
  instructionStep: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  stepNumBadge: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: colors.c3,
    justifyContent: 'center',
    alignItems: 'center',
  },
  stepNumText: {
    color: '#1E1B26',
    fontSize: 12,
    fontWeight: fontWeight.bold,
  },
  instructionText: {
    flex: 1,
    color: colors.white,
    fontSize: 13,
    fontWeight: fontWeight.medium,
  },
  gotItButton: {
    backgroundColor: colors.c4,
    borderRadius: borderRadius.full,
    paddingVertical: 13,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 6,
    elevation: 3,
  },
  gotItText: {
    color: '#1E1B26',
    fontSize: 15,
    fontWeight: fontWeight.bold,
  },

  // ─────────────────────────────────────────────────────────────────
  // WHY EXPLANATION MODAL STYLES
  // ─────────────────────────────────────────────────────────────────
  whyExplanationCard: {
    width: width * 0.9,
    backgroundColor: colors.white,
    borderRadius: 24,
    padding: spacing.lg,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.25,
    shadowRadius: 16,
    elevation: 8,
  },
  whyHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: spacing.sm,
  },
  whyBadgeIcon: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: 'rgba(244, 63, 111, 0.12)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  whyHeadingTitle: {
    color: colors.textPrimary,
    fontSize: 17,
    fontWeight: fontWeight.bold,
  },
  whyItemBox: {
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
    paddingVertical: 10,
  },
  whyItemHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  whyTargetName: {
    color: colors.c1,
    fontSize: 13,
    fontWeight: fontWeight.bold,
  },
  grantedMiniPill: {
    backgroundColor: 'rgba(16, 185, 129, 0.12)',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: borderRadius.full,
  },
  grantedMiniText: {
    color: '#10B981',
    fontSize: 10,
    fontWeight: fontWeight.bold,
  },
  whyTargetDesc: {
    color: colors.textSecondary,
    fontSize: 12,
    lineHeight: 17,
  },
  privacyGuaranteeBox: {
    flexDirection: 'row',
    backgroundColor: 'rgba(16, 185, 129, 0.1)',
    borderRadius: borderRadius.md,
    padding: 10,
    gap: 8,
    alignItems: 'flex-start',
    marginVertical: spacing.md,
  },
  privacyGuaranteeText: {
    flex: 1,
    color: '#065F46',
    fontSize: 11,
    lineHeight: 15,
    fontWeight: fontWeight.medium,
  },
  whyCloseBtn: {
    backgroundColor: colors.c1,
    borderRadius: borderRadius.full,
    paddingVertical: 12,
    alignItems: 'center',
  },
  whyCloseBtnText: {
    color: colors.white,
    fontSize: 13,
    fontWeight: fontWeight.bold,
  },
});

