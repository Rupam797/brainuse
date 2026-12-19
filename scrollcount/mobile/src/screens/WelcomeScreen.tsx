import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  Dimensions,
  Image,
  Modal,
  ScrollView,
  StatusBar,
  Platform,
} from 'react-native';
import Svg, { Path, Circle, Rect, Defs, RadialGradient, Stop, Ellipse } from 'react-native-svg';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../types';
import { Icon } from '../components/Icon';
import { useTheme } from '../theme/theme';

const { width, height } = Dimensions.get('window');

// ──────────────────────────────────────────────
// SVG Icons (Custom Pixel-Perfect Vector Icons)
// ──────────────────────────────────────────────

/** Globe Icon for Language Pill */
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

/** Chevron Down for Language Dropdown */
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

/** Brand: Instagram Outline Icon */
const InstagramOutlineIcon: React.FC<{ size?: number; color?: string }> = ({
  size = 22,
  color = '#FFFFFF',
}) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Rect x="2.5" y="2.5" width="19" height="19" rx="5.5" stroke={color} strokeWidth={2} />
    <Circle cx="12" cy="12" r="4.2" stroke={color} strokeWidth={2} />
    <Circle cx="17.2" cy="6.8" r="1.2" fill={color} />
  </Svg>
);

/** Brand: YouTube Outline Icon */
const YoutubeOutlineIcon: React.FC<{ size?: number; color?: string }> = ({
  size = 22,
  color = '#FFFFFF',
}) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Rect x="2" y="4.5" width="20" height="15" rx="4.5" stroke={color} strokeWidth={2} />
    <Path d="M10 8.5l5.5 3.5-5.5 3.5z" fill={color} />
  </Svg>
);

/** Brand: Facebook Outline Icon */
const FacebookOutlineIcon: React.FC<{ size?: number; color?: string }> = ({
  size = 22,
  color = '#FFFFFF',
}) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Circle cx="12" cy="12" r="9.5" stroke={color} strokeWidth={2} />
    <Path
      d="M13.2 21.5v-7.5h2.4l.4-2.8h-2.8V9.4c0-.8.3-1.4 1.4-1.4h1.5V5.5c-.3 0-1.3-.1-2.4-.1-2.4 0-4 1.5-4 4.1v1.7h-2.4v2.8H9.7v7.5z"
      fill={color}
    />
  </Svg>
);

/** Right Arrow for "Get started" CTA Button */
const ArrowRightIcon: React.FC<{ size?: number; color?: string }> = ({
  size = 20,
  color = '#000000',
}) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path
      d="M5 12h14M13 6l6 6-6 6"
      stroke={color}
      strokeWidth={2.8}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

const LANGUAGES = [
  { code: 'EN', label: 'English' },
  { code: 'ES', label: 'Español' },
  { code: 'FR', label: 'Français' },
  { code: 'DE', label: 'Deutsch' },
  { code: 'HI', label: 'हिन्दी' },
];

export const WelcomeScreen: React.FC = () => {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { isDark, colors } = useTheme();
  const [selectedLang, setSelectedLang] = useState(LANGUAGES[0]);
  const [langModalVisible, setLangModalVisible] = useState(false);

  const bgColor = colors.bgSolid;
  const textColor = colors.textPrimary;
  const subTextColor = colors.textSecondary;
  const pillBg = isDark ? '#161616' : '#FFFFFF';
  const pillBorder = isDark ? '#2A2A2A' : '#E8E5DF';
  const modalBg = isDark ? '#161616' : '#FFFFFF';
  const modalBorder = isDark ? 'rgba(255, 255, 255, 0.12)' : '#F0ECE4';

  const handleGetStarted = () => {
    navigation.navigate('Register');
  };

  // Dimensions scaled dynamically for flagship Pixel-style phone mockup
  const phoneHeight = Math.min(Math.round(height * 0.49), 460);
  const phoneWidth = Math.round(phoneHeight * 0.50);
  const bezelColor = isDark ? '#27272A' : '#111113';
  const hardwareBtnColor = isDark ? '#3A3A3F' : '#1E1E22';

  return (
    <View style={[styles.root, { backgroundColor: bgColor }]}>
      <StatusBar
        barStyle={isDark ? 'light-content' : 'dark-content'}
        backgroundColor={bgColor}
        translucent={Platform.OS === 'android'}
      />
      <SafeAreaView style={[styles.safeArea, { backgroundColor: bgColor }]}>
        <View style={styles.container}>
          {/* ── Top Bar: Brand Logo & Language Switcher ── */}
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

          {/* ── Center Pixel-Style Phone Mockup ── */}
          <View style={styles.mockupContainer}>
            <View
              style={[
                styles.phoneAssembly,
                { width: phoneWidth + 6, height: phoneHeight },
              ]}
            >
              {/* Side Hardware Buttons (Right Edge) */}
              <View
                style={[
                  styles.sideButton,
                  {
                    top: Math.round(phoneHeight * 0.19),
                    height: 22,
                    backgroundColor: hardwareBtnColor,
                  },
                ]}
              />
              <View
                style={[
                  styles.sideButton,
                  {
                    top: Math.round(phoneHeight * 0.255),
                    height: 22,
                    backgroundColor: hardwareBtnColor,
                  },
                ]}
              />
              <View
                style={[
                  styles.sideButton,
                  {
                    top: Math.round(phoneHeight * 0.40),
                    height: 26,
                    backgroundColor: hardwareBtnColor,
                  },
                ]}
              />

              {/* Outer Phone Bezel */}
              <View
                style={[
                  styles.phoneFrame,
                  {
                    width: phoneWidth,
                    height: phoneHeight,
                    borderColor: bezelColor,
                  },
                ]}
              >
                {/* Clean Reel Screenshot Inside Phone Screen */}
                <Image
                  source={require('../assets/reel_welcome_preview.png')}
                  style={styles.reelImage}
                  resizeMode="cover"
                />

                {/* Top-Center Punch-Hole Camera */}
                <View style={styles.punchHoleCamera} />

                {/* Bottom Gesture Navigation Bar */}
                <View style={styles.gestureBar} />
              </View>
            </View>

            {/* Soft Oval Shadow Underneath */}
            <Svg
              width={Math.round(phoneWidth * 0.9)}
              height={16}
              style={styles.groundShadowSvg}
            >
              <Defs>
                <RadialGradient id="phoneShadow" cx="50%" cy="50%" rx="50%" ry="50%">
                  <Stop
                    offset="0%"
                    stopColor={isDark ? '#FFFFFF' : '#000000'}
                    stopOpacity={isDark ? '0.16' : '0.26'}
                  />
                  <Stop
                    offset="65%"
                    stopColor={isDark ? '#FFFFFF' : '#000000'}
                    stopOpacity={isDark ? '0.07' : '0.11'}
                  />
                  <Stop
                    offset="100%"
                    stopColor={isDark ? '#FFFFFF' : '#000000'}
                    stopOpacity="0"
                  />
                </RadialGradient>
              </Defs>
              <Ellipse
                cx={Math.round((phoneWidth * 0.9) / 2)}
                cy={8}
                rx={Math.round((phoneWidth * 0.9) / 2)}
                ry={6.5}
                fill="url(#phoneShadow)"
              />
            </Svg>
          </View>

          {/* ── Typography Section ── */}
          <View style={styles.textSection}>
            <Text style={[styles.headingWhite, { color: textColor }]}>See your</Text>
            <Text style={styles.headingAccent}>reels count</Text>
            <Text style={[styles.subtitle, { color: subTextColor }]}>Track your reel count on</Text>
            <View style={styles.socialRow}>
              <InstagramOutlineIcon size={22} color={textColor} />
              <YoutubeOutlineIcon size={22} color={textColor} />
              <FacebookOutlineIcon size={22} color={textColor} />
            </View>
          </View>

          {/* ── Bottom CTA Button & Footer ── */}
          <View style={styles.bottomSection}>
            <TouchableOpacity
              style={styles.getStartedBtn}
              onPress={handleGetStarted}
              activeOpacity={0.88}
            >
              <Text style={styles.getStartedText}>Get started</Text>
              <ArrowRightIcon size={20} color="#000000" />
            </TouchableOpacity>

            <Text style={[styles.footerTagline, { color: colors.textMuted }]}>Your time. Your intention.</Text>
          </View>
        </View>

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
                      style={[
                        styles.langOption,
                        isSelected && styles.langOptionSelected,
                      ]}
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
                        <Text style={[styles.langCodeBadgeText, isSelected && styles.langCodeBadgeTextSelected]}>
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
  container: {
    flex: 1,
    paddingHorizontal: 22,
    justifyContent: 'space-between',
    paddingTop:
      Platform.OS === 'android'
        ? (StatusBar.currentHeight ? StatusBar.currentHeight + 8 : 42)
        : 8,
    paddingBottom: Platform.OS === 'ios' ? 8 : 18,
  },

  // ── Header / Top Bar ──────────────────────────────────────────
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 4,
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

  // ── Phone Mockup Card ────────────────────────────────────────
  mockupContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 2,
  },
  phoneAssembly: {
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
  },
  sideButton: {
    position: 'absolute',
    right: 0,
    width: 3.5,
    borderTopRightRadius: 2,
    borderBottomRightRadius: 2,
  },
  phoneFrame: {
    borderRadius: 32,
    borderWidth: 5.5,
    borderColor: '#111113',
    backgroundColor: '#000000',
    overflow: 'hidden',
    position: 'relative',
  },
  reelImage: {
    width: '100%',
    height: '100%',
  },
  punchHoleCamera: {
    position: 'absolute',
    top: 7,
    alignSelf: 'center',
    width: 7.5,
    height: 7.5,
    borderRadius: 4,
    backgroundColor: '#0A0A0C',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.14)',
  },
  gestureBar: {
    position: 'absolute',
    bottom: 5,
    alignSelf: 'center',
    width: '34%',
    height: 2.5,
    borderRadius: 2,
    backgroundColor: 'rgba(255, 255, 255, 0.45)',
  },
  groundShadowSvg: {
    marginTop: 7,
  },

  // ── Typography Section ────────────────────────────────────────
  textSection: {
    alignItems: 'center',
    paddingHorizontal: 8,
    marginVertical: 2,
  },
  headingWhite: {
    color: '#FFFFFF',
    fontSize: 30,
    fontWeight: '800',
    letterSpacing: -0.5,
    textAlign: 'center',
    lineHeight: 35,
  },
  headingAccent: {
    color: '#F48E7C',
    fontSize: 30,
    fontWeight: '800',
    letterSpacing: -0.5,
    textAlign: 'center',
    lineHeight: 35,
    marginTop: -2,
    marginBottom: 4,
  },
  subtitle: {
    color: '#A0A0A0',
    fontSize: 14,
    fontWeight: '400',
    textAlign: 'center',
    marginBottom: 8,
  },
  socialRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 20,
    marginTop: 2,
  },

  // ── Bottom Action & Footer ────────────────────────────────────
  bottomSection: {
    paddingTop: 8,
    paddingBottom: 2,
  },
  getStartedBtn: {
    backgroundColor: '#F8826D',
    borderRadius: 30,
    height: 56,
    paddingHorizontal: 26,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    shadowColor: '#F8826D',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 10,
    elevation: 4,
  },
  getStartedText: {
    color: '#000000',
    fontSize: 16.5,
    fontWeight: '800',
    letterSpacing: -0.2,
  },
  footerTagline: {
    color: '#777777',
    fontSize: 12,
    fontWeight: '400',
    textAlign: 'center',
    marginTop: 12,
    letterSpacing: 0.2,
  },

  // ── Modal ─────────────────────────────────────────────────────
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.75)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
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
});
