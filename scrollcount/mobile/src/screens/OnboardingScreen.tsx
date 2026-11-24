import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Modal,
  SafeAreaView,
  AppState,
  Image,
  ScrollView,
  StatusBar,
  Platform,
} from 'react-native';
import Svg, { Path, Circle, Rect } from 'react-native-svg';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../types';
import ScrollCounterModule from '../native/ScrollCounterModule';
import { useSettingsStore } from '../store/useSettingsStore';
import { Icon } from '../components/Icon';

// ──────────────────────────────────────────────
// Custom SVG Icons (Pixel-Perfect Match with Screenshot)
// ──────────────────────────────────────────────

/** Coral Brain Outline Logo Icon */
const BrainOutlineIcon: React.FC<{ size?: number; color?: string }> = ({
  size = 28,
  color = '#DE5642',
}) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path
      d="M9.5 2A4.5 4.5 0 0 0 5 6.5c0 .4.05.79.15 1.16A4.5 4.5 0 0 0 3 11.5c0 1.63.87 3.06 2.18 3.84A4.5 4.5 0 0 0 9.5 22h.5V2h-.5zM14.5 2A4.5 4.5 0 0 1 19 6.5c0 .4-.05.79-.15 1.16A4.5 4.5 0 0 1 21 11.5c0 1.63-.87 3.06-2.18 3.84A4.5 4.5 0 0 1 14.5 22h-.5V2h.5z"
      stroke={color}
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <Path
      d="M10 6.5a2.5 2.5 0 0 0-2.5 2.5M10 11.5a2.5 2.5 0 0 0-2.5 2.5M14 6.5a2.5 2.5 0 0 1 2.5 2.5M14 11.5a2.5 2.5 0 0 1 2.5 2.5"
      stroke={color}
      strokeWidth={1.5}
      strokeLinecap="round"
    />
  </Svg>
);

/** Display Over Other Apps Overlay Icon (Window with notch) */
const DisplayOverlayIcon: React.FC<{ size?: number; color?: string }> = ({
  size = 22,
  color = '#FA8572',
}) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Rect x="3" y="3" width="18" height="18" rx="4.5" stroke={color} strokeWidth={2} />
    <Path
      d="M8 17v-4a3 3 0 0 1 3-3h2a3 3 0 0 1 3 3v4"
      stroke={color}
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

/** Accessibility Person Figure Icon */
const AccessibilityPersonIcon: React.FC<{ size?: number; color?: string }> = ({
  size = 22,
  color = '#FA8572',
}) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Circle cx={12} cy={4.5} r={2.2} fill={color} />
    <Path
      d="M5 8.5h14M12 8.5v6M8.5 20.5l3.5-6 3.5 6"
      stroke={color}
      strokeWidth={2.2}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

/** Question Circle Icon */
const QuestionCircleIcon: React.FC<{ size?: number; color?: string }> = ({
  size = 20,
  color = '#DE5642',
}) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Circle cx={12} cy={12} r={9.5} stroke={color} strokeWidth={1.8} />
    <Path
      d="M9.2 9.2a3 3 0 0 1 5.6 1.1c0 1.8-2.8 2.2-2.8 3.7M12 17h.01"
      stroke={color}
      strokeWidth={2}
      strokeLinecap="round"
    />
  </Svg>
);

/** Chevron Down Icon */
const ChevronDownIcon: React.FC<{ size?: number; color?: string }> = ({
  size = 14,
  color = '#FFFFFF',
}) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path
      d="M6 9l6 6 6-6"
      stroke={color}
      strokeWidth={2.2}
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
    subtitle: 'To show usage time stats over other apps.',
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
    subtitle: 'To access activity data & show insights.',
    guideHeader: 'Accessibility',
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
  const [whyExpanded, setWhyExpanded] = useState(false);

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
    navigation.replace('WidgetPrompt');
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar
        barStyle="light-content"
        backgroundColor="#000000"
        translucent={Platform.OS === 'android'}
      />
      <View style={styles.container}>
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          bounces={false}
        >
          {/* ── Top Bar: Logo ── */}
          <View style={styles.brandRow}>
            <BrainOutlineIcon size={28} color="#DE5642" />
            <Text style={styles.brandTitle}>BRAINUSE</Text>
          </View>

          {/* ── Eyebrow Tag ── */}
          <Text style={styles.eyebrow}>STORE APP PERMISSIONS</Text>

          {/* ── Headline: Enable permissions ── */}
          <View style={styles.headlineSection}>
            <Text style={styles.headingWhite}>Enable</Text>
            <Text style={styles.headingAccent}>permissions</Text>
          </View>

          {/* ── Subtitle ── */}
          <Text style={styles.subtitle}>
            Allow these permissions to track your media and screen time in real time.
          </Text>

          {/* ── Permission Cards ── */}
          <View style={styles.cardsContainer}>
            {PERMISSIONS.map((item) => {
              const granted = isGranted(item.id);
              return (
                <View key={item.id} style={styles.permCard}>
                  {/* Top Header Row with Icon and Title */}
                  <View style={styles.cardHeaderRow}>
                    <View style={styles.cardIconBox}>
                      {item.id === 'overlay' ? (
                        <DisplayOverlayIcon size={20} color="#FA8572" />
                      ) : (
                        <AccessibilityPersonIcon size={20} color="#FA8572" />
                      )}
                    </View>
                    <Text style={styles.cardTitle}>{item.title}</Text>
                  </View>

                  {/* Bottom Row: Description on Left, Action on Right */}
                  <View style={styles.cardBottomRow}>
                    <Text style={styles.cardSubtitle}>{item.subtitle}</Text>

                    {granted ? (
                      <View style={styles.grantedPill}>
                        <Icon name="check" size={13} color="#75D89B" style={{ marginRight: 5 }} />
                        <Text style={styles.grantedText}>Granted</Text>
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

          {/* ── "Why do we need these permissions?" Accordion ── */}
          <TouchableOpacity
            style={styles.whyPill}
            onPress={() => setWhyExpanded(!whyExpanded)}
            activeOpacity={0.85}
          >
            <View style={styles.whyLeftGroup}>
              <QuestionCircleIcon size={20} color="#DE5642" />
              <Text style={styles.whyPillText}>Why do we need these permissions?</Text>
            </View>
            <ChevronDownIcon size={14} color="#FFFFFF" />
          </TouchableOpacity>

          {/* Expanded Explanation */}
          {whyExpanded && (
            <View style={styles.whyExpandedBox}>
              {PERMISSIONS.map((p) => (
                <View key={p.id} style={styles.whyItem}>
                  <Text style={styles.whyItemTitle}>{p.title}</Text>
                  <Text style={styles.whyItemDesc}>{p.whyExplanation}</Text>
                </View>
              ))}
            </View>
          )}

          {/* ── If all granted, show large primary CTA ── */}
          {allGranted && (
            <TouchableOpacity
              style={styles.continueBtn}
              onPress={handleFinish}
              activeOpacity={0.88}
            >
              <Text style={styles.continueBtnText}>Continue →</Text>
            </TouchableOpacity>
          )}

          {/* ── Skip for now Option ── */}
          <TouchableOpacity
            style={styles.skipBtn}
            onPress={handleFinish}
            activeOpacity={0.7}
            hitSlop={{ top: 12, bottom: 12, left: 20, right: 20 }}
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
                <Text style={styles.mockupTitle}>{activeGuideItem?.guideHeader}</Text>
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

              <Text style={styles.mockupToggleDesc}>{activeGuideItem?.guideToggleDesc}</Text>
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
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#000000',
  },
  container: {
    flex: 1,
    backgroundColor: '#000000',
    paddingTop: Platform.OS === 'android' ? (StatusBar.currentHeight ?? 36) : 4,
  },
  scrollContent: {
    paddingHorizontal: 22,
    paddingTop: 12,
    paddingBottom: 36,
  },

  // ── Top Brand Header ──
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 28,
  },
  brandTitle: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '800',
    letterSpacing: 2,
  },

  // ── Eyebrow Tag ──
  eyebrow: {
    color: '#DE5642',
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 2.2,
    textTransform: 'uppercase',
    marginBottom: 10,
  },

  // ── Main Headline ──
  headlineSection: {
    marginBottom: 8,
  },
  headingWhite: {
    fontSize: 34,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: -0.5,
    lineHeight: 40,
  },
  headingAccent: {
    fontSize: 34,
    fontWeight: '800',
    color: '#DE5642',
    letterSpacing: -0.5,
    lineHeight: 40,
  },

  // ── Subtitle ──
  subtitle: {
    fontSize: 14,
    color: '#8E8E93',
    lineHeight: 20,
    marginTop: 8,
    marginBottom: 32,
  },

  // ── Permission Cards ──
  cardsContainer: {
    gap: 16,
    marginBottom: 20,
  },
  permCard: {
    backgroundColor: '#121212',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#222222',
    padding: 18,
  },
  cardHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 12,
  },
  cardIconBox: {
    width: 42,
    height: 42,
    borderRadius: 12,
    backgroundColor: 'rgba(222, 86, 66, 0.12)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardTitle: {
    fontSize: 16.5,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  cardBottomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  cardSubtitle: {
    flex: 1,
    fontSize: 13,
    color: '#8E8E93',
    lineHeight: 18,
    paddingRight: 16,
  },

  // ── Action Buttons ──
  grantedPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1C2E24',
    paddingHorizontal: 16,
    paddingVertical: 9,
    borderRadius: 20,
  },
  grantedText: {
    color: '#75D89B',
    fontSize: 14,
    fontWeight: '600',
  },
  allowBtn: {
    backgroundColor: '#DE5642',
    paddingHorizontal: 24,
    paddingVertical: 9,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  allowBtnText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },

  // ── "Why do we need these permissions?" Accordion ──
  whyPill: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#121212',
    borderRadius: 24,
    borderWidth: 1,
    borderColor: '#222222',
    paddingHorizontal: 18,
    paddingVertical: 14,
    marginBottom: 16,
  },
  whyLeftGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
  },
  whyPillText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  whyExpandedBox: {
    backgroundColor: '#161616',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#262626',
    padding: 16,
    marginBottom: 16,
    gap: 12,
  },
  whyItem: {
    gap: 4,
  },
  whyItemTitle: {
    color: '#FA8572',
    fontSize: 13.5,
    fontWeight: '700',
  },
  whyItemDesc: {
    color: '#A0A0A0',
    fontSize: 12.5,
    lineHeight: 18,
  },

  // ── Continue CTA ──
  continueBtn: {
    backgroundColor: '#FA8572',
    height: 54,
    borderRadius: 27,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 8,
    marginBottom: 16,
  },
  continueBtnText: {
    color: '#000000',
    fontSize: 16,
    fontWeight: '800',
  },

  // ── Skip Button ──
  skipBtn: {
    alignSelf: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    marginTop: 8,
  },
  skipText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#8E8E93',
  },

  // ── Modal Styles ──
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.82)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  guideCard: {
    width: '100%',
    maxWidth: 340,
    backgroundColor: '#161616',
    borderRadius: 24,
    padding: 22,
    borderWidth: 1,
    borderColor: '#2A2A2A',
  },
  guidePhoneMockup: {
    backgroundColor: '#101010',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#262626',
    marginBottom: 20,
  },
  mockupHeader: {
    marginBottom: 12,
  },
  mockupTitle: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },
  mockupAppSection: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 14,
  },
  mockupAppName: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },
  mockupToggleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  mockupToggleTitle: {
    color: '#E0E0E0',
    fontSize: 13,
    fontWeight: '600',
  },
  mockupToggleActive: {
    width: 40,
    height: 22,
    borderRadius: 11,
    backgroundColor: '#DE5642',
    justifyContent: 'center',
    alignItems: 'flex-end',
    paddingHorizontal: 2,
  },
  mockupToggleThumb: {
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: '#FFFFFF',
  },
  mockupToggleDesc: {
    color: '#888888',
    fontSize: 11.5,
    lineHeight: 16,
  },
  instructionsContainer: {
    gap: 10,
    marginBottom: 20,
  },
  instructionStep: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  stepNumBadge: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: 'rgba(222, 86, 66, 0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepNumText: {
    color: '#FA8572',
    fontSize: 12,
    fontWeight: '700',
  },
  instructionText: {
    color: '#D0D0D0',
    fontSize: 13,
    flex: 1,
  },
  gotItBtn: {
    backgroundColor: '#FA8572',
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  gotItText: {
    color: '#000000',
    fontSize: 15,
    fontWeight: '700',
  },
});
