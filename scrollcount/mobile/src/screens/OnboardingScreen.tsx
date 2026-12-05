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
  Dimensions,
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
import { useTheme } from '../theme/theme';

const { width } = Dimensions.get('window');

// ──────────────────────────────────────────────
// SVG Icons
// ──────────────────────────────────────────────

const GlobeIcon: React.FC<{ size?: number; color?: string }> = ({
  size = 14,
  color = '#FFFFFF',
}) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Circle cx={12} cy={12} r={10} stroke={color} strokeWidth={2} />
    <Path
      d="M2 12h20M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"
      stroke={color}
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

const ChevronDownIcon: React.FC<{ size?: number; color?: string }> = ({
  size = 10,
  color = '#B0B0B0',
}) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path
      d="M6 9l6 6 6-6"
      stroke={color}
      strokeWidth={2.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

const BackArrowIcon: React.FC<{ size?: number; color?: string }> = ({
  size = 22,
  color = '#FFFFFF',
}) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path
      d="M19 12H5M12 19l-7-7 7-7"
      stroke={color}
      strokeWidth={2.2}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

const WindowLayoutIcon: React.FC<{ size?: number; color?: string }> = ({
  size = 20,
  color = '#FA8572',
}) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Rect x="3" y="3" width="18" height="18" rx="3.5" stroke={color} strokeWidth={2} />
    <Path d="M3 9h18M10 9v12" stroke={color} strokeWidth={2} strokeLinecap="round" />
  </Svg>
);

const AccessibilityIcon: React.FC<{ size?: number; color?: string }> = ({
  size = 20,
  color = '#FA8572',
}) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Circle cx={12} cy={4.5} r={2} stroke={color} strokeWidth={2} />
    <Path
      d="M5 8.5h14M12 8.5v6.5M9 20l3-5 3 5"
      stroke={color}
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

const QuestionCircleIcon: React.FC<{ size?: number; color?: string }> = ({
  size = 18,
  color = '#FA8572',
}) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Circle cx={12} cy={12} r={10} stroke={color} strokeWidth={2} />
    <Path
      d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3M12 17h.01"
      stroke={color}
      strokeWidth={2}
      strokeLinecap="round"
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

const LANGUAGES = [
  { code: 'EN', label: 'English' },
  { code: 'ES', label: 'Español' },
  { code: 'FR', label: 'Français' },
  { code: 'DE', label: 'Deutsch' },
  { code: 'HI', label: 'हिन्दी' },
];

export const OnboardingScreen: React.FC = () => {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { checkPermissions, permissions } = useSettingsStore();
  const { isDark, colors } = useTheme();

  const [overlayGranted, setOverlayGranted] = useState(false);
  const [accessibilityGranted, setAccessibilityGranted] = useState(false);
  const [activeGuideItem, setActiveGuideItem] = useState<PermissionConfig | null>(null);
  const [whyModalVisible, setWhyModalVisible] = useState(false);
  const [selectedLang, setSelectedLang] = useState(LANGUAGES[0]);
  const [langModalVisible, setLangModalVisible] = useState(false);

  const bgColor = colors.bgSolid;
  const textColor = colors.textPrimary;
  const subTextColor = colors.textSecondary;
  const cardBg = colors.card;
  const cardBorder = isDark ? '#222222' : '#E8E5DF';
  const pillBg = isDark ? '#161616' : '#FFFFFF';
  const pillBorder = isDark ? '#2A2A2A' : '#E8E5DF';
  const modalBg = isDark ? '#161616' : '#FFFFFF';
  const modalBorder = isDark ? 'rgba(255, 255, 255, 0.12)' : '#F0ECE4';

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

  const handleBack = () => {
    if (navigation.canGoBack()) {
      navigation.goBack();
    } else {
      navigation.navigate('Welcome');
    }
  };

  return (
    <View style={[styles.root, { backgroundColor: bgColor }]}>
      <StatusBar
        barStyle={isDark ? 'light-content' : 'dark-content'}
        backgroundColor={bgColor}
        translucent={Platform.OS === 'android'}
      />
      <SafeAreaView style={[styles.safeArea, { backgroundColor: bgColor }]}>
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          bounces={false}
        >
          {/* ── Top Bar: Logo & Language Selector ── */}
          <View style={styles.topBar}>
            <View style={styles.brandRow}>
              <Image
                source={require('../brain_health/brain_1.png')}
                style={styles.brandLogo}
                resizeMode="contain"
              />
              <Text style={[styles.brandTitle, { color: textColor }]}>BRAINUSE</Text>
            </View>

            <TouchableOpacity
              style={[styles.langPill, { backgroundColor: pillBg, borderColor: pillBorder }]}
              onPress={() => setLangModalVisible(true)}
              activeOpacity={0.75}
            >
              <GlobeIcon size={14} color={textColor} />
              <Text style={[styles.langPillText, { color: textColor }]}>{selectedLang.code}</Text>
              <ChevronDownIcon size={10} color={isDark ? '#B0B0B0' : subTextColor} />
            </TouchableOpacity>
          </View>

          {/* ── Awareness Overline ── */}
          <Text style={styles.overline}>SCROLL WITH AWARENESS</Text>

          {/* ── Heading: Enable permissions ── */}
          <View style={styles.titleRow}>
            <Text style={[styles.titleWhite, { color: textColor }]}>Enable </Text>
            <Text style={styles.titleAccent}>permissions</Text>
          </View>

          {/* ── Subtitle ── */}
          <Text style={[styles.subtitle, { color: subTextColor }]}>
            Allow these permissions to track your reels and screen time in real time.
          </Text>

          {/* ── Permission Cards ── */}
          <View style={styles.cardsContainer}>
            {PERMISSIONS.map((item) => {
              const granted = isGranted(item.id);
              return (
                <View key={item.id} style={[styles.permCard, { backgroundColor: cardBg, borderColor: cardBorder }]}>
                  {/* Row with Icon, Title, and Action */}
                  <View style={styles.cardHeaderRow}>
                    <View
                      style={[
                        styles.cardIconBox,
                        {
                          backgroundColor: isDark ? '#1C1C1C' : '#FAF8F5',
                          borderColor: isDark ? '#2A2A2A' : '#E8E5DF',
                        },
                      ]}
                    >
                      {item.id === 'overlay' ? (
                        <WindowLayoutIcon size={20} color="#FA8572" />
                      ) : (
                        <AccessibilityIcon size={20} color="#FA8572" />
                      )}
                    </View>
                    <View style={styles.cardTitleBox}>
                      <Text style={[styles.cardTitle, { color: textColor }]}>{item.title}</Text>
                    </View>

                    {granted ? (
                      <View style={styles.grantedPill}>
                        <Icon name="check" size={13} color="#4ADE80" style={{ marginRight: 4 }} />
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

          {/* ── Bottom Section: Why Pill, CTA, Skip, Tagline ── */}
          <View style={styles.bottomSection}>
            {/* ── "Why do we need these permissions?" Accordion Pill ── */}
            <TouchableOpacity
              style={[styles.whyPill, { backgroundColor: cardBg, borderColor: cardBorder }]}
              onPress={() => setWhyModalVisible(true)}
              activeOpacity={0.8}
            >
              <View style={styles.whyLeftGroup}>
                <QuestionCircleIcon size={18} color="#FA8572" />
                <Text style={[styles.whyPillText, { color: textColor }]}>Why do we need these permissions?</Text>
              </View>
              <ChevronDownIcon size={12} color={subTextColor} />
            </TouchableOpacity>

            {/* ── Continue CTA Button ── */}
            {allGranted && (
              <TouchableOpacity
                style={styles.continueBtn}
                onPress={handleFinish}
                activeOpacity={0.85}
              >
                <Text style={styles.continueBtnText}>Continue to Widget Setup →</Text>
              </TouchableOpacity>
            )}

            {/* ── Skip for now button ── */}
            <TouchableOpacity
              style={styles.skipBtn}
              onPress={handleFinish}
              activeOpacity={0.7}
              hitSlop={{ top: 10, bottom: 10, left: 20, right: 20 }}
            >
              <Text style={[styles.skipBtnText, { color: subTextColor }]}>Skip for now</Text>
            </TouchableOpacity>

            {/* ── Footer Tagline ── */}
            <Text style={[styles.footerTagline, { color: colors.textMuted }]}>Your time. Your intention.</Text>
          </View>
        </ScrollView>

        {/* ── Language Selection Modal ── */}
        <Modal
          visible={langModalVisible}
          transparent
          animationType="fade"
          onRequestClose={() => setLangModalVisible(false)}
        >
          <TouchableOpacity
            style={[styles.modalOverlay, { backgroundColor: colors.overlay }]}
            activeOpacity={1}
            onPress={() => setLangModalVisible(false)}
          >
            <View style={[styles.modalCard, { backgroundColor: modalBg, borderColor: modalBorder }]}>
              <Text style={[styles.modalHeading, { color: textColor }]}>Select Language</Text>
              <ScrollView bounces={false}>
                {LANGUAGES.map((lang) => {
                  const isSelected = selectedLang.code === lang.code;
                  return (
                    <TouchableOpacity
                      key={lang.code}
                      style={[styles.langOption, isSelected && styles.langOptionSelected]}
                      onPress={() => {
                        setSelectedLang(lang);
                        setLangModalVisible(false);
                      }}
                      activeOpacity={0.7}
                    >
                      <View
                        style={[
                          styles.langCodeBadge,
                          { backgroundColor: isDark ? 'rgba(255, 255, 255, 0.08)' : '#F3F1EC' },
                          isSelected && styles.langCodeBadgeSelected,
                        ]}
                      >
                        <Text
                          style={[
                            styles.langCodeBadgeText,
                            isSelected && styles.langCodeBadgeTextSelected,
                          ]}
                        >
                          {lang.code}
                        </Text>
                      </View>
                      <Text
                        style={[
                          styles.langOptionText,
                          { color: isDark ? '#CCCCCC' : textColor },
                          isSelected && styles.langOptionTextSelected,
                        ]}
                      >
                        {lang.label}
                      </Text>
                      {isSelected && (
                        <View style={styles.checkCircle}>
                          <Icon name="check" size={11} color="#FFFFFF" />
                        </View>
                      )}
                    </TouchableOpacity>
                  );
                })}
              </ScrollView>
            </View>
          </TouchableOpacity>
        </Modal>

        {/* ── Guide Modal: Visual Step-by-Step Instructions ── */}
        <Modal
          visible={!!activeGuideItem}
          transparent
          animationType="fade"
          onRequestClose={() => setActiveGuideItem(null)}
        >
          <View style={[styles.modalOverlay, { backgroundColor: colors.overlay }]}>
            <View style={[styles.guideCard, { backgroundColor: modalBg, borderColor: modalBorder }]}>
              <View
                style={[
                  styles.guidePhoneMockup,
                  {
                    backgroundColor: isDark ? '#1E1E1E' : '#FAF8F5',
                    borderColor: isDark ? '#2A2A2A' : '#E8E5DF',
                  },
                ]}
              >
                <View style={styles.mockupHeader}>
                  <Text style={[styles.mockupTitle, { color: textColor }]}>{activeGuideItem?.guideHeader}</Text>
                </View>

                <View style={styles.mockupAppSection}>
                  <Image
                    source={require('../brain_health/brain_1.png')}
                    style={{ width: 28, height: 28 }}
                    resizeMode="contain"
                  />
                  <Text style={[styles.mockupAppName, { color: textColor }]}>BRAINUSE</Text>
                </View>

                <View
                  style={[
                    styles.mockupToggleRow,
                    {
                      backgroundColor: isDark ? '#141414' : '#FFFFFF',
                      borderColor: isDark ? '#262626' : '#E8E5DF',
                    },
                  ]}
                >
                  <Text style={[styles.mockupToggleTitle, { color: textColor }]}>
                    {activeGuideItem?.guideToggleTitle}
                  </Text>
                  <View style={styles.mockupToggleActive}>
                    <View style={styles.mockupToggleThumb} />
                  </View>
                </View>

                <Text style={[styles.mockupToggleDesc, { color: subTextColor }]}>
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
                    <Text style={[styles.instructionText, { color: isDark ? '#CCCCCC' : textColor }]}>{st.text}</Text>
                  </View>
                ))}
              </View>

              <TouchableOpacity
                style={styles.gotItBtn}
                onPress={handleProceedToSettings}
                activeOpacity={0.85}
              >
                <Text style={styles.gotItText}>Open Settings</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>

        {/* ── Why Permissions Modal ── */}
        <Modal
          visible={whyModalVisible}
          transparent
          animationType="fade"
          onRequestClose={() => setWhyModalVisible(false)}
        >
          <TouchableOpacity
            style={[styles.modalOverlay, { backgroundColor: colors.overlay }]}
            activeOpacity={1}
            onPress={() => setWhyModalVisible(false)}
          >
            <View style={[styles.whyCard, { backgroundColor: modalBg, borderColor: modalBorder }]}>
              <Text style={[styles.whyHeading, { color: textColor }]}>Why we need these permissions</Text>
              <ScrollView style={{ maxHeight: 340 }}>
                {PERMISSIONS.map((p) => (
                  <View key={p.id} style={styles.whyBox}>
                    <Text style={styles.whyBoxTitle}>{p.title}</Text>
                    <Text style={[styles.whyBoxDesc, { color: subTextColor }]}>{p.whyExplanation}</Text>
                  </View>
                ))}
              </ScrollView>
              <TouchableOpacity
                style={[styles.whyCloseBtn, { backgroundColor: isDark ? '#222222' : '#F3F1EC' }]}
                onPress={() => setWhyModalVisible(false)}
              >
                <Text style={[styles.whyCloseText, { color: textColor }]}>Got It</Text>
              </TouchableOpacity>
            </View>
          </TouchableOpacity>
        </Modal>
      </SafeAreaView>
    </View>
  );
};

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#000000',
  },
  safeArea: {
    flex: 1,
    backgroundColor: '#000000',
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 22,
    paddingTop:
      Platform.OS === 'android'
        ? (StatusBar.currentHeight ? StatusBar.currentHeight + 8 : 42)
        : 8,
    paddingBottom: 28,
  },

  // ── Top Bar ──
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 4,
    marginBottom: 16,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  brandLogo: {
    width: 28,
    height: 28,
  },
  brandTitle: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '800',
    letterSpacing: 2,
  },
  langPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#161616',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#2A2A2A',
    gap: 6,
  },
  langPillText: {
    color: '#FFFFFF',
    fontSize: 12.5,
    fontWeight: '600',
    letterSpacing: 0.5,
  },

  // ── Back Button ──
  backBtn: {
    alignSelf: 'flex-start',
    paddingVertical: 8,
    paddingRight: 16,
    marginBottom: 14,
  },

  // ── Typography ──
  overline: {
    color: '#FA8572',
    fontSize: 11.5,
    fontWeight: '700',
    letterSpacing: 2,
    textTransform: 'uppercase',
    marginBottom: 8,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  titleWhite: {
    fontSize: 30,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: -0.4,
  },
  titleAccent: {
    fontSize: 30,
    fontWeight: '800',
    color: '#FA8572',
    letterSpacing: -0.4,
  },
  subtitle: {
    fontSize: 14,
    color: '#8E8E93',
    lineHeight: 20,
    marginBottom: 24,
  },

  // ── Permission Cards ──
  cardsContainer: {
    gap: 14,
    marginBottom: 18,
  },
  permCard: {
    backgroundColor: '#121212',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#222222',
    padding: 16,
  },
  cardHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  cardIconBox: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: '#1C1C1C',
    borderWidth: 1,
    borderColor: '#2A2A2A',
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardTitleBox: {
    flex: 1,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  allowBtn: {
    backgroundColor: '#FA8572',
    borderRadius: 14,
    paddingHorizontal: 20,
    paddingVertical: 9,
    alignItems: 'center',
    justifyContent: 'center',
  },
  allowBtnText: {
    color: '#000000',
    fontSize: 14,
    fontWeight: '700',
  },
  grantedPill: {
    flexDirection: 'row',
    backgroundColor: 'rgba(74, 222, 128, 0.12)',
    borderWidth: 1,
    borderColor: 'rgba(74, 222, 128, 0.3)',
    borderRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: 6,
    alignItems: 'center',
    justifyContent: 'center',
  },
  grantedText: {
    color: '#4ADE80',
    fontSize: 13,
    fontWeight: '700',
  },

  // ── Bottom Section ──
  bottomSection: {
    marginTop: 'auto',
    paddingTop: 24,
  },

  // ── Why Pill ──
  whyPill: {
    backgroundColor: '#121212',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#222222',
    paddingHorizontal: 16,
    paddingVertical: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 24,
  },
  whyLeftGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  whyPillText: {
    fontSize: 13.5,
    fontWeight: '600',
    color: '#FFFFFF',
  },

  // ── CTA Buttons ──
  continueBtn: {
    backgroundColor: '#FA8572',
    borderRadius: 28,
    height: 56,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  continueBtnText: {
    color: '#000000',
    fontSize: 16,
    fontWeight: '800',
    letterSpacing: 0.2,
  },
  skipBtn: {
    alignSelf: 'center',
    paddingVertical: 8,
    paddingHorizontal: 16,
    marginBottom: 20,
  },
  skipBtnText: {
    color: '#8E8E93',
    fontSize: 13.5,
    fontWeight: '500',
    textDecorationLine: 'underline',
  },

  // ── Footer ──
  footerTagline: {
    color: '#666666',
    fontSize: 12,
    textAlign: 'center',
    paddingBottom: 10,
  },

  // ── Modal Styles ──
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.75)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 22,
  },
  modalCard: {
    width: '88%',
    maxWidth: 340,
    backgroundColor: '#161616',
    borderRadius: 20,
    padding: 20,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.12)',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.5,
    shadowRadius: 16,
    elevation: 10,
  },
  modalHeading: {
    color: '#FAF9F6',
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 14,
    paddingHorizontal: 4,
  },
  langOption: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 12,
    borderRadius: 12,
    marginBottom: 4,
  },
  langOptionSelected: {
    backgroundColor: 'rgba(219, 122, 102, 0.14)',
  },
  langCodeBadge: {
    width: 32,
    height: 24,
    borderRadius: 6,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  langCodeBadgeSelected: {
    backgroundColor: 'rgba(219, 122, 102, 0.25)',
  },
  langCodeBadgeText: {
    color: '#8E8E93',
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  langCodeBadgeTextSelected: {
    color: '#DB7A66',
  },
  langOptionText: {
    flex: 1,
    color: '#CCCCCC',
    fontSize: 14,
    fontWeight: '500',
  },
  langOptionTextSelected: {
    color: '#DB7A66',
    fontWeight: '700',
  },
  checkCircle: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: '#DB7A66',
    alignItems: 'center',
    justifyContent: 'center',
  },

  // ── Guide Modal ──
  guideCard: {
    width: '94%',
    maxWidth: 360,
    backgroundColor: '#161616',
    borderRadius: 24,
    padding: 20,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.12)',
    shadowColor: '#000',
    shadowOpacity: 0.5,
    shadowRadius: 16,
    elevation: 10,
  },
  guidePhoneMockup: {
    backgroundColor: '#1E1E1E',
    borderRadius: 16,
    padding: 14,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#2A2A2A',
  },
  mockupHeader: {
    alignItems: 'center',
    marginBottom: 10,
  },
  mockupTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: '#FFFFFF',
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
    color: '#FFFFFF',
    letterSpacing: 1.5,
  },
  mockupToggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#141414',
    padding: 10,
    borderRadius: 10,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#262626',
  },
  mockupToggleTitle: {
    fontSize: 13,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  mockupToggleActive: {
    width: 38,
    height: 22,
    borderRadius: 11,
    backgroundColor: '#FA8572',
    justifyContent: 'center',
    paddingHorizontal: 2,
  },
  mockupToggleThumb: {
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: '#000000',
    alignSelf: 'flex-end',
  },
  mockupToggleDesc: {
    fontSize: 11,
    color: '#8E8E93',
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
    backgroundColor: 'rgba(250, 133, 114, 0.18)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepNumText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#FA8572',
  },
  instructionText: {
    fontSize: 13,
    color: '#CCCCCC',
    flex: 1,
  },
  gotItBtn: {
    backgroundColor: '#FA8572',
    borderRadius: 14,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
  gotItText: {
    color: '#000000',
    fontSize: 15,
    fontWeight: '800',
  },

  // ── Why Modal ──
  whyCard: {
    width: '90%',
    backgroundColor: '#161616',
    borderRadius: 22,
    padding: 20,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.12)',
    shadowColor: '#000',
    shadowOpacity: 0.5,
    shadowRadius: 16,
    elevation: 8,
  },
  whyHeading: {
    fontSize: 16,
    fontWeight: '800',
    color: '#FFFFFF',
    marginBottom: 14,
  },
  whyBox: {
    marginBottom: 14,
  },
  whyBoxTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#FA8572',
    marginBottom: 4,
  },
  whyBoxDesc: {
    fontSize: 13,
    color: '#8E8E93',
    lineHeight: 18,
  },
  whyCloseBtn: {
    backgroundColor: '#222222',
    borderRadius: 12,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 8,
  },
  whyCloseText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#FFFFFF',
  },
});
