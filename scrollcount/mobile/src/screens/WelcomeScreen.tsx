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

const { width, height } = Dimensions.get('window');

// ──────────────────────────────────────────────
// SVG Icons (Custom Pixel-Perfect Vector Icons)
// ──────────────────────────────────────────────

/** Outline Brain Icon for Brand Header */
const BrainOutlineIcon: React.FC<{ size?: number; color?: string }> = ({
  size = 22,
  color = '#DB7A66',
}) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path
      d="M12 5a3 3 0 1 0-5.997.125 4 4 0 0 0-2.526 5.77 4 4 0 0 0 .556 6.588A4 4 0 1 0 12 18ZM12 5a3 3 0 1 1 5.997.125 4 4 0 0 1 2.526 5.77 4 4 0 0 1-.556 6.588A4 4 0 1 1 12 18ZM15 13a4.5 4.5 0 0 1-3-4 4.5 4.5 0 0 1-3 4M17.599 6.5a3 3 0 0 0 .399-1.375M6.003 5.125A3 3 0 0 0 6.401 6.5M3.477 10.896a4 4 0 0 1 .585-.396M19.938 10.5a4 4 0 0 1 .585.396M6 18a4 4 0 0 1-1.967-.516M19.967 17.484A4 4 0 0 1 18 18"
      stroke={color}
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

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

/** Clapperboard Slate Icon for "24 reels today" Pill */
const ClapperboardIcon: React.FC<{ size?: number; color?: string }> = ({
  size = 17,
  color = '#DB7A66',
}) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Rect
      x="3"
      y="10"
      width="18"
      height="11"
      rx="2"
      stroke={color}
      strokeWidth={1.8}
    />
    <Path
      d="M3 10V6a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v4"
      stroke={color}
      strokeWidth={1.8}
    />
    <Path
      d="M7 4l-2 6M12 4l-2 6M17 4l-2 6"
      stroke={color}
      strokeWidth={1.8}
      strokeLinecap="round"
    />
  </Svg>
);

/** Reel Action: Outline Heart */
const HeartOutlineIcon: React.FC<{ size?: number; color?: string }> = ({
  size = 20,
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
  size = 19,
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

/** Right Arrow for "Get started" CTA Button */
const ArrowRightIcon: React.FC<{ size?: number; color?: string }> = ({
  size = 20,
  color = '#1A0E0B',
}) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path
      d="M5 12h14M13 6l6 6-6 6"
      stroke={color}
      strokeWidth={2.4}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

const LANGUAGES = [
  { code: 'EN', label: 'English', flag: '🌐' },
  { code: 'ES', label: 'Español', flag: '🇪🇸' },
  { code: 'FR', label: 'Français', flag: '🇫🇷' },
  { code: 'DE', label: 'Deutsch', flag: '🇩🇪' },
  { code: 'HI', label: 'हिन्दी', flag: '🇮🇳' },
];

export const WelcomeScreen: React.FC = () => {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const [selectedLang, setSelectedLang] = useState(LANGUAGES[0]);
  const [langModalVisible, setLangModalVisible] = useState(false);

  const handleGetStarted = () => {
    navigation.navigate('Register');
  };

  // Dimensions scaled dynamically for ideal responsiveness across all screen sizes
  const cardWidth = Math.min(width * 0.58, 230);
  const cardHeight = Math.round(cardWidth * 1.34);

  return (
    <View style={styles.root}>
      <StatusBar
        barStyle="light-content"
        backgroundColor="#090807"
        translucent={Platform.OS === 'android'}
      />
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.container}>
          {/* Top Bar: Brand Logo & Language Switcher */}
          <View style={styles.topBar}>
            <View style={styles.brandRow}>
              <BrainOutlineIcon size={22} color="#DB7A66" />
              <Text style={styles.brandTitle}>BRAINUSE</Text>
            </View>

            <TouchableOpacity
              style={styles.langPill}
              onPress={() => setLangModalVisible(true)}
              activeOpacity={0.75}
            >
              <GlobeIcon size={14} color="#FFFFFF" />
              <Text style={styles.langPillText}>{selectedLang.code}</Text>
              <ChevronDownIcon size={10} color="#B0B0B0" />
            </TouchableOpacity>
          </View>

          {/* Center Reel Mockup Card */}
          <View style={styles.mockupContainer}>
            <View style={[styles.mockupCard, { width: cardWidth, height: cardHeight }]}>
              {/* Clean Reel Video Frame */}
              <Image
                source={require('../assets/reel_clean_video.png')}
                style={styles.reelImage}
                resizeMode="cover"
              />

              {/* Right Side Reel Actions (Hearts, Comments) */}
              <View style={styles.reelActions}>
                <View style={styles.actionItem}>
                  <HeartOutlineIcon size={19} color="#FFFFFF" />
                  <Text style={styles.actionText}>15k</Text>
                </View>
                <View style={styles.actionItem}>
                  <CommentOutlineIcon size={18} color="#FFFFFF" />
                  <Text style={styles.actionText}>945</Text>
                </View>
              </View>

              {/* Floating Pill: Overlapping Bottom Edge */}
              <View style={styles.floatingPill}>
                <ClapperboardIcon size={16} color="#DB7A66" />
                <Text style={styles.floatingPillText}>24 reels today</Text>
              </View>
            </View>
          </View>

          {/* Brain Mascot with Cute Dangling Legs */}
          <View style={styles.mascotWrapper}>
            <Image
              source={require('../brain_health/brain_1.png')}
              style={styles.mascotImg}
              resizeMode="contain"
            />
          </View>

          {/* Heading and Awareness Copy */}
          <View style={styles.textSection}>
            <Text style={styles.overline}>SCROLL WITH AWARENESS</Text>
            <Text style={styles.headingWhite}>See your</Text>
            <Text style={styles.headingAccent}>reels count</Text>
            <Text style={styles.subtitle}>
              Track your reel count and screen time in real time. Make room for what matters.
            </Text>
          </View>

          {/* Bottom CTA Button & Footer */}
          <View style={styles.bottomSection}>
            <TouchableOpacity
              style={styles.getStartedBtn}
              onPress={handleGetStarted}
              activeOpacity={0.88}
            >
              <Text style={styles.getStartedText}>Get started</Text>
              <ArrowRightIcon size={20} color="#1A0E0B" />
            </TouchableOpacity>

            <Text style={styles.footerTagline}>Your time. Your intention.</Text>
          </View>
        </View>

        {/* Language Selection Modal */}
        <Modal
          visible={langModalVisible}
          transparent
          animationType="fade"
          onRequestClose={() => setLangModalVisible(false)}
        >
          <TouchableOpacity
            style={styles.modalOverlay}
            activeOpacity={1}
            onPress={() => setLangModalVisible(false)}
          >
            <View style={styles.modalCard}>
              <Text style={styles.modalHeading}>Select Language</Text>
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
                      <Text style={styles.langOptionFlag}>{lang.flag}</Text>
                      <Text
                        style={[
                          styles.langOptionText,
                          isSelected && styles.langOptionTextSelected,
                        ]}
                      >
                        {lang.label} ({lang.code})
                      </Text>
                      {isSelected && (
                        <View style={styles.checkCircle}>
                          <Text style={styles.checkText}>✓</Text>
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
    backgroundColor: '#090807',
  },
  safeArea: {
    flex: 1,
    backgroundColor: '#090807',
  },
  container: {
    flex: 1,
    paddingHorizontal: 22,
    justifyContent: 'space-between',
    paddingTop:
      Platform.OS === 'android'
        ? (StatusBar.currentHeight ? StatusBar.currentHeight + 8 : 42)
        : 8,
    paddingBottom: Platform.OS === 'ios' ? 8 : 20,
  },

  // ── Header / Top Bar ──────────────────────────────────────────
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  brandTitle: {
    color: '#FAF9F6',
    fontSize: 16.5,
    fontWeight: '800',
    letterSpacing: 1.4,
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
    color: '#FAF9F6',
    fontSize: 12.5,
    fontWeight: '600',
    letterSpacing: 0.5,
  },

  // ── Reel Mockup Card ─────────────────────────────────────────
  mockupContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 6,
    marginBottom: 16,
  },
  mockupCard: {
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.12)',
    backgroundColor: '#141416',
    position: 'relative',
    overflow: 'visible', // allows floating pill to overlap bottom
  },
  reelImage: {
    width: '100%',
    height: '100%',
    borderRadius: 19,
  },
  reelActions: {
    position: 'absolute',
    bottom: 24,
    right: 9,
    alignItems: 'center',
    gap: 12,
  },
  actionItem: {
    alignItems: 'center',
  },
  actionText: {
    color: 'rgba(255, 255, 255, 0.9)',
    fontSize: 9.5,
    fontWeight: '600',
    marginTop: 2,
  },
  floatingPill: {
    position: 'absolute',
    bottom: -17,
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    backgroundColor: '#171715',
    paddingHorizontal: 15,
    paddingVertical: 7.5,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.12)',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.45,
    shadowRadius: 8,
    elevation: 8,
  },
  floatingPillText: {
    color: '#FAF9F6',
    fontSize: 13,
    fontWeight: '700',
    letterSpacing: 0.2,
  },

  // ── Brain Mascot ──────────────────────────────────────────────
  mascotWrapper: {
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 10,
    marginBottom: 4,
  },
  mascotImg: {
    width: 66,
    height: 66,
  },

  // ── Typography Section ────────────────────────────────────────
  textSection: {
    alignItems: 'center',
    paddingHorizontal: 8,
  },
  overline: {
    color: '#C16B5A',
    fontSize: 10.5,
    fontWeight: '700',
    letterSpacing: 2.2,
    textTransform: 'uppercase',
    marginBottom: 6,
    textAlign: 'center',
  },
  headingWhite: {
    color: '#FAF9F6',
    fontSize: 32,
    fontWeight: '800',
    letterSpacing: -0.6,
    textAlign: 'center',
    lineHeight: 37,
  },
  headingAccent: {
    color: '#DB7A66',
    fontSize: 32,
    fontWeight: '800',
    letterSpacing: -0.6,
    textAlign: 'center',
    lineHeight: 37,
    marginTop: -2,
    marginBottom: 10,
  },
  subtitle: {
    color: '#8E8E93',
    fontSize: 13.5,
    fontWeight: '400',
    lineHeight: 19.5,
    textAlign: 'center',
    paddingHorizontal: 16,
    maxWidth: 320,
  },

  // ── Bottom Action & Footer ────────────────────────────────────
  bottomSection: {
    paddingTop: 10,
    paddingBottom: 4,
  },
  getStartedBtn: {
    backgroundColor: '#DB7A66',
    borderRadius: 30,
    height: 54,
    paddingHorizontal: 26,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    shadowColor: '#DB7A66',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 10,
    elevation: 4,
  },
  getStartedText: {
    color: '#1A0E0B',
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: -0.2,
  },
  footerTagline: {
    color: '#6E6E6A',
    fontSize: 12,
    fontWeight: '400',
    textAlign: 'center',
    marginTop: 14,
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
  langOptionFlag: {
    fontSize: 18,
    marginRight: 12,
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
  checkText: {
    color: '#1A0E0B',
    fontSize: 12,
    fontWeight: '800',
  },
});
