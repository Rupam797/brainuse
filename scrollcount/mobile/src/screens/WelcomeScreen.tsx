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
import Svg, { Path, Circle, Rect } from 'react-native-svg';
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

/** Reel Action: Outline Heart */
const HeartOutlineIcon: React.FC<{ size?: number; color?: string }> = ({
  size = 22,
  color = '#FFFFFF',
}) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path
      d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"
      stroke={color}
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

/** Reel Action: Outline Comment Speech Bubble */
const CommentOutlineIcon: React.FC<{ size?: number; color?: string }> = ({
  size = 20,
  color = '#FFFFFF',
}) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path
      d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"
      stroke={color}
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

/** Reel Action: Bookmark/Save Icon */
const BookmarkOutlineIcon: React.FC<{ size?: number; color?: string }> = ({
  size = 20,
  color = '#FFFFFF',
}) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path
      d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"
      stroke={color}
      strokeWidth={2}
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

  // Dimensions scaled dynamically for phone mockup
  const phoneWidth = Math.min(width * 0.72, 275);
  const phoneHeight = Math.round(phoneWidth * 1.54);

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

          {/* ── Center Phone Mockup ── */}
          <View style={styles.mockupContainer}>
            <View
              style={[
                styles.phoneFrame,
                {
                  width: phoneWidth,
                  height: phoneHeight,
                  borderColor: isDark ? 'rgba(255, 255, 255, 0.42)' : '#1E2022',
                },
              ]}
            >
              {/* Clean Reel Video Frame */}
              <Image
                source={require('../assets/reel_clean_video.png')}
                style={styles.reelImage}
                resizeMode="cover"
              />

              {/* Top Floating Pill: Reels: 185 */}
              <View style={styles.phoneFloatingPill}>
                <Image
                  source={require('../brain_health/brain_1.png')}
                  style={styles.phonePillMascot}
                  resizeMode="contain"
                />
                <Text style={styles.phonePillLabel}>Reels: </Text>
                <Text style={styles.phonePillCount}>185</Text>
              </View>

              {/* Right Side Reel Actions (Hearts, Comments, Bookmark) */}
              <View style={styles.reelActions}>
                <View style={styles.actionItem}>
                  <HeartOutlineIcon size={22} color="#FFFFFF" />
                  <Text style={styles.actionText}>15k</Text>
                </View>
                <View style={styles.actionItem}>
                  <CommentOutlineIcon size={20} color="#FFFFFF" />
                  <Text style={styles.actionText}>945</Text>
                </View>
                <View style={styles.actionItem}>
                  <BookmarkOutlineIcon size={20} color="#FFFFFF" />
                </View>
              </View>
            </View>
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
    marginVertical: 4,
  },
  phoneFrame: {
    borderRadius: 36,
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.42)',
    backgroundColor: '#000000',
    overflow: 'hidden',
    position: 'relative',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.6,
    shadowRadius: 16,
    elevation: 8,
  },
  reelImage: {
    width: '100%',
    height: '100%',
    borderRadius: 34,
  },
  phoneFloatingPill: {
    position: 'absolute',
    top: 18,
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 14,
    paddingVertical: 5.5,
    borderRadius: 20,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35,
    shadowRadius: 6,
    elevation: 6,
  },
  phonePillMascot: {
    width: 20,
    height: 20,
    marginRight: 6,
  },
  phonePillLabel: {
    color: '#F48270',
    fontSize: 13.5,
    fontWeight: '700',
  },
  phonePillCount: {
    color: '#000000',
    fontSize: 14,
    fontWeight: '900',
  },
  reelActions: {
    position: 'absolute',
    bottom: 34,
    right: 12,
    alignItems: 'center',
    gap: 14,
  },
  actionItem: {
    alignItems: 'center',
  },
  actionText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '600',
    marginTop: 2,
  },

  // ── Typography Section ────────────────────────────────────────
  textSection: {
    alignItems: 'center',
    paddingHorizontal: 8,
    marginVertical: 2,
  },
  headingWhite: {
    color: '#FFFFFF',
    fontSize: 32,
    fontWeight: '800',
    letterSpacing: -0.5,
    textAlign: 'center',
    lineHeight: 38,
  },
  headingAccent: {
    color: '#F48E7C',
    fontSize: 32,
    fontWeight: '800',
    letterSpacing: -0.5,
    textAlign: 'center',
    lineHeight: 38,
    marginTop: -2,
    marginBottom: 6,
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
