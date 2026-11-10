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
  StatusBar,
  Platform,
} from 'react-native';
import Svg, { Path, Circle, Rect } from 'react-native-svg';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../types';
import { BrandHeader } from '../components/BrandHeader';
import ScrollCounterModule from '../native/ScrollCounterModule';
import { useSettingsStore } from '../store/useSettingsStore';
import { Icon } from '../components/Icon';

const { width } = Dimensions.get('window');

// ──────────────────────────────────────────────
// Custom SVG Icons
// ──────────────────────────────────────────────

const WindowLayoutIcon = ({ size = 20, color = '#C0503B' }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Rect x="3" y="3" width="18" height="18" rx="3.5" stroke={color} strokeWidth={2} />
    <Path d="M3 9h18M10 9v12" stroke={color} strokeWidth={2} strokeLinecap="round" />
  </Svg>
);

const AccessibilityIcon = ({ size = 20, color = '#C0503B' }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Circle cx="12" cy="4.5" r="2" stroke={color} strokeWidth={2} />
    <Path
      d="M5 8.5h14M12 8.5v6.5M9 20l3-5 3 5"
      stroke={color}
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

const QuestionCircleIcon = ({ size = 18, color = '#C0503B' }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Circle cx="12" cy="12" r="10" stroke={color} strokeWidth={2} />
    <Path
      d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3M12 17h.01"
      stroke={color}
      strokeWidth={2}
      strokeLinecap="round"
    />
  </Svg>
);

const ChevronDownIcon = ({ size = 14, color = '#6B7280' }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path
      d="M6 9l6 6 6-6"
      stroke={color}
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

interface GuideStep {
  num: number;
  text: string;
}

interface PermissionConfig {
  id: 'overlay' | 'accessibility';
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
    subtitle: 'To show your reel count over other apps',
    guideHeader: 'Display over other apps',
    guideToggleTitle: 'Display over other apps',
    guideToggleDesc:
      'Allows BRAINUSE to show the subtle reels counter badge on top of Instagram, Shorts, and Facebook.',
    steps: [
      { num: 1, text: 'Tap on "BRAINUSE"' },
      { num: 2, text: 'Turn on the "Allow display over other apps" toggle' },
    ],
    whyTitle: 'Why Display Over Other Apps?',
    whyExplanation:
      'BRAINUSE displays a small, non-intrusive floating counter while browsing reels so you can monitor your scroll count in real-time.',
  },
  {
    id: 'accessibility',
    title: 'Accessibility service',
    subtitle: 'To detect scrolling reels & shorts',
    guideHeader: 'Accessibility',
    guideSubheader: 'Downloaded apps',
    guideToggleTitle: 'Use BRAINUSE',
    guideToggleDesc:
      'Detects vertical scrolling gestures inside Instagram, Facebook, and YouTube Shorts. Zero personal messages or data are ever collected.',
    steps: [
      { num: 1, text: 'Tap on "Downloaded apps" (or Installed apps)' },
      { num: 2, text: 'Tap on "BRAINUSE"' },
      { num: 3, text: 'Turn on the toggle' },
      { num: 4, text: 'Select "Allow"' },
    ],
    whyTitle: 'Why Accessibility Service?',
    whyExplanation:
      'Strictly used to detect swipe gestures when you move to the next reel or short video. We NEVER observe or record personal messages, passwords, screen pixels, or personal data.',
  },
];

export const OnboardingScreen: React.FC = () => {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { checkPermissions, permissions } = useSettingsStore();

  const [overlayGranted, setOverlayGranted] = useState(false);
  const [accessibilityGranted, setAccessibilityGranted] = useState(false);
  const [activeGuideItem, setActiveGuideItem] = useState<PermissionConfig | null>(null);
  const [whyModalVisible, setWhyModalVisible] = useState(false);

  // AppState listener for auto-refreshing permission status
  useEffect(() => {
    const refreshAll = async () => {
      try {
        const [overlay, a11y] = await Promise.all([
          ScrollCounterModule.isOverlayPermissionGranted().catch(() => false),
          ScrollCounterModule.isAccessibilityEnabled().catch(() => false),
        ]);
        setOverlayGranted(overlay);
        setAccessibilityGranted(a11y);
        await checkPermissions();
      } catch {
        // graceful fallback
      }
    };

    refreshAll();

    const sub = AppState.addEventListener('change', (nextState) => {
      if (nextState === 'active') {
        refreshAll();
      }
    });

    return () => sub.remove();
  }, [checkPermissions]);

  const isGranted = (id: 'overlay' | 'accessibility') => {
    if (id === 'overlay') return overlayGranted || permissions.overlay;
    if (id === 'accessibility') return accessibilityGranted || permissions.accessibility;
    return false;
  };

  const allGranted = isGranted('overlay') && isGranted('accessibility');

  const handleOpenGuide = (perm: PermissionConfig) => {
    setActiveGuideItem(perm);
  };

  const handleAllowClick = (item: PermissionConfig) => {
    try {
      if (item.id === 'overlay') {
        ScrollCounterModule.openOverlaySettings();
      } else if (item.id === 'accessibility') {
        ScrollCounterModule.openAccessibilitySettings();
      }
    } catch (err) {
      console.warn('Failed to open settings:', err);
    }
  };

  const handleProceedToSettings = () => {
    if (!activeGuideItem) return;
    const target = activeGuideItem.id;
    setActiveGuideItem(null);

    try {
      if (target === 'overlay') {
        ScrollCounterModule.openOverlaySettings();
      } else if (target === 'accessibility') {
        ScrollCounterModule.openAccessibilitySettings();
      }
    } catch (err) {
      console.warn('Failed to open settings:', err);
    }
  };

  const handleFinish = () => {
    // Navigate to Widget Prompt screen (Image 3)
    navigation.replace('WidgetPrompt');
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar
        barStyle="dark-content"
        backgroundColor="#FAF8F5"
        translucent={Platform.OS === 'android'}
      />
      <View style={styles.container}>
        {/* Brand Header */}
        <BrandHeader />

        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          bounces={false}
        >
          {/* Awareness Overline */}
          <Text style={styles.overline}>SCROLL WITH AWARENESS</Text>

          {/* Dual-Tone Title */}
          <View style={styles.titleRow}>
            <Text style={styles.titleDark}>Enable </Text>
            <Text style={styles.titleAccent}>permissions</Text>
          </View>

          {/* Subtitle */}
          <Text style={styles.subtitle}>
            Allow these permissions to track your reels and screen time in real time.
          </Text>

          {/* Permission Cards */}
          <View style={styles.cardsContainer}>
            {PERMISSIONS.map((item) => {
              const granted = isGranted(item.id);
              return (
                <View key={item.id} style={styles.permCard}>
                  {/* Top Header Row with Icon and Title */}
                  <View style={styles.cardHeaderRow}>
                    <View style={styles.cardIconBox}>
                      {item.id === 'overlay' ? (
                        <WindowLayoutIcon size={20} color="#C0503B" />
                      ) : (
                        <AccessibilityIcon size={20} color="#C0503B" />
                      )}
                    </View>
                    <Text style={styles.cardTitle}>{item.title}</Text>
                  </View>

                  {/* Bottom Row: Description on Left, Action on Right */}
                  <View style={styles.cardBottomRow}>
                    <Text style={styles.cardSubtitle}>{item.subtitle}</Text>

                    {granted ? (
                      <View style={styles.grantedPill}>
                        <Text style={styles.grantedText}>✓ Granted</Text>
                      </View>
                    ) : (
                      <TouchableOpacity
                        style={styles.allowBtn}
                        onPress={() => handleAllowClick(item)}
                        activeOpacity={0.85}
                      >
                        <Text style={styles.allowBtnText}>Allow</Text>
                      </TouchableOpacity>
                    )}
                  </View>
                </View>
              );
            })}
          </View>

          {/* "Why do we need these permissions?" Accordion Pill */}
          <TouchableOpacity
            style={styles.whyPill}
            onPress={() => setWhyModalVisible(true)}
            activeOpacity={0.85}
          >
            <View style={styles.whyLeftGroup}>
              <QuestionCircleIcon size={18} color="#C0503B" />
              <Text style={styles.whyPillText}>Why do we need these permissions?</Text>
            </View>
            <ChevronDownIcon size={14} color="#6B7280" />
          </TouchableOpacity>

          {/* If all granted, show large Next CTA */}
          {allGranted && (
            <TouchableOpacity
              style={styles.continueBtn}
              onPress={handleFinish}
              activeOpacity={0.88}
            >
              <Text style={styles.continueBtnText}>Continue to Widget Setup →</Text>
            </TouchableOpacity>
          )}

          {/* Skip Option */}
          <TouchableOpacity
            style={styles.skipBtn}
            onPress={handleFinish}
            activeOpacity={0.7}
          >
            <Text style={styles.skipText}>Skip for now</Text>
          </TouchableOpacity>
        </ScrollView>
      </View>

      {/* Guide Modal: Visual Step-by-Step Instructions */}
      <Modal
        visible={!!activeGuideItem}
        transparent
        animationType="fade"
        onRequestClose={() => setActiveGuideItem(null)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.guideCard}>
            <View style={styles.guidePhoneMockup}>
              <View style={styles.mockupHeader}>
                <Text style={styles.mockupTitle}>
                  {activeGuideItem?.guideHeader}
                </Text>
              </View>

              <View style={styles.mockupAppSection}>
                <Image
                  source={require('../brain_health/brain_1.png')}
                  style={{ width: 36, height: 36 }}
                  resizeMode="contain"
                />
                <Text style={styles.mockupAppName}>BRAINUSE</Text>
              </View>

              <View style={styles.mockupToggleRow}>
                <Text style={styles.mockupToggleTitle}>
                  {activeGuideItem?.guideToggleTitle}
                </Text>
                <View style={styles.mockupToggleActive}>
                  <View style={styles.mockupToggleThumb} />
                </View>
              </View>

              <Text style={styles.mockupToggleDesc}>
                {activeGuideItem?.guideToggleDesc}
              </Text>
            </View>

            {/* Instruction Steps */}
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

            <TouchableOpacity
              style={styles.gotItBtn}
              onPress={handleProceedToSettings}
              activeOpacity={0.88}
            >
              <Text style={styles.gotItText}>Open Settings</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Why Permissions Modal */}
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
          <View style={styles.whyCard}>
            <Text style={styles.whyHeading}>Why we need these permissions</Text>
            <ScrollView style={{ maxHeight: 340 }}>
              {PERMISSIONS.map((p) => (
                <View key={p.id} style={styles.whyBox}>
                  <Text style={styles.whyBoxTitle}>{p.title}</Text>
                  <Text style={styles.whyBoxDesc}>{p.whyExplanation}</Text>
                </View>
              ))}
            </ScrollView>
            <TouchableOpacity
              style={styles.whyCloseBtn}
              onPress={() => setWhyModalVisible(false)}
            >
              <Text style={styles.whyCloseText}>Got It</Text>
            </TouchableOpacity>
          </View>
        </TouchableOpacity>
      </Modal>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#FAF8F5',
  },
  container: {
    flex: 1,
    backgroundColor: '#FAF8F5',
    paddingTop: Platform.OS === 'android' ? (StatusBar.currentHeight ?? 36) : 4,
  },
  scrollContent: {
    paddingHorizontal: 22,
    paddingTop: 12,
    paddingBottom: 36,
  },
  overline: {
    color: '#C0503B',
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 2.2,
    textTransform: 'uppercase',
    marginBottom: 8,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  titleDark: {
    fontSize: 32,
    fontWeight: '800',
    color: '#1E2022',
    letterSpacing: -0.5,
  },
  titleAccent: {
    fontSize: 32,
    fontWeight: '800',
    color: '#C0503B',
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: 14,
    color: '#6B7280',
    lineHeight: 20,
    marginBottom: 24,
  },

  // ── Permission Cards ──────────────────────────────────────────
  cardsContainer: {
    gap: 14,
    marginBottom: 20,
  },
  permCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 22,
    borderWidth: 1,
    borderColor: '#F0ECE4',
    padding: 16,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.03,
    shadowRadius: 8,
    elevation: 2,
  },
  cardHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 10,
  },
  cardIconBox: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: '#FBEBE6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardTitle: {
    fontSize: 15.5,
    fontWeight: '700',
    color: '#1E2022',
  },
  cardBottomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingLeft: 50,
  },
  cardSubtitle: {
    fontSize: 13,
    color: '#6B7280',
    flex: 1,
    paddingRight: 10,
    lineHeight: 18,
  },
  allowBtn: {
    backgroundColor: '#C0503B',
    borderRadius: 14,
    paddingHorizontal: 20,
    paddingVertical: 9,
    alignItems: 'center',
    justifyContent: 'center',
  },
  allowBtnText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },
  grantedPill: {
    backgroundColor: '#EBF5ED',
    borderRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: 6,
    alignItems: 'center',
    justifyContent: 'center',
  },
  grantedText: {
    color: '#3B6B4C',
    fontSize: 13,
    fontWeight: '700',
  },

  // ── Why Accordion Pill ────────────────────────────────────────
  whyPill: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#E8E5DF',
    paddingHorizontal: 16,
    paddingVertical: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 24,
    shadowColor: '#000',
    shadowOpacity: 0.02,
    elevation: 1,
  },
  whyLeftGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  whyPillText: {
    fontSize: 13.5,
    fontWeight: '600',
    color: '#1E2022',
  },

  // ── Actions ───────────────────────────────────────────────────
  continueBtn: {
    backgroundColor: '#C0503B',
    borderRadius: 16,
    height: 52,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },
  continueBtnText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },
  skipBtn: {
    alignItems: 'center',
    paddingVertical: 8,
  },
  skipText: {
    color: '#6B7280',
    fontSize: 14,
    fontWeight: '500',
  },

  // ── Guide Modal ───────────────────────────────────────────────
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.55)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  guideCard: {
    width: '94%',
    maxWidth: 360,
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: 20,
    borderWidth: 1,
    borderColor: '#F0ECE4',
    shadowColor: '#000',
    shadowOpacity: 0.15,
    shadowRadius: 16,
    elevation: 10,
  },
  guidePhoneMockup: {
    backgroundColor: '#F8F6F2',
    borderRadius: 16,
    padding: 14,
    marginBottom: 16,
  },
  mockupHeader: {
    alignItems: 'center',
    marginBottom: 10,
  },
  mockupTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: '#1E2022',
  },
  mockupAppSection: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 10,
  },
  mockupAppName: {
    fontSize: 14,
    fontWeight: '800',
    color: '#1E2022',
  },
  mockupToggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#FFFFFF',
    padding: 10,
    borderRadius: 10,
    marginBottom: 8,
  },
  mockupToggleTitle: {
    fontSize: 13,
    fontWeight: '600',
    color: '#1E2022',
  },
  mockupToggleActive: {
    width: 38,
    height: 22,
    borderRadius: 11,
    backgroundColor: '#C0503B',
    justifyContent: 'center',
    paddingHorizontal: 2,
  },
  mockupToggleThumb: {
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: '#FFFFFF',
    alignSelf: 'flex-end',
  },
  mockupToggleDesc: {
    fontSize: 11,
    color: '#6B7280',
    lineHeight: 15,
  },
  instructionsContainer: {
    gap: 8,
    marginBottom: 16,
  },
  instructionStep: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  stepNumBadge: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: '#FBEBE6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepNumText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#C0503B',
  },
  instructionText: {
    fontSize: 13,
    color: '#1E2022',
    flex: 1,
  },
  gotItBtn: {
    backgroundColor: '#C0503B',
    borderRadius: 14,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
  gotItText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },
  whyCard: {
    width: '90%',
    backgroundColor: '#FFFFFF',
    borderRadius: 22,
    padding: 20,
    shadowColor: '#000',
    shadowOpacity: 0.15,
    shadowRadius: 16,
    elevation: 8,
  },
  whyHeading: {
    fontSize: 16,
    fontWeight: '800',
    color: '#1E2022',
    marginBottom: 14,
  },
  whyBox: {
    marginBottom: 14,
  },
  whyBoxTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#C0503B',
    marginBottom: 4,
  },
  whyBoxDesc: {
    fontSize: 13,
    color: '#6B7280',
    lineHeight: 18,
  },
  whyCloseBtn: {
    backgroundColor: '#FAF8F5',
    borderWidth: 1,
    borderColor: '#E8E5DF',
    borderRadius: 12,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 8,
  },
  whyCloseText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#1E2022',
  },
});
