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
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../types';
import { AppBackground } from '../components/AppBackground';
import { Icon } from '../components/Icon';
import { colors, spacing, borderRadius, fontSize, fontWeight } from '../theme/theme';

const { width, height } = Dimensions.get('window');

const LANGUAGES = [
  { code: 'en', label: 'English', flag: '🌐' },
  { code: 'es', label: 'Español', flag: '🇪🇸' },
  { code: 'fr', label: 'Français', flag: '🇫🇷' },
  { code: 'de', label: 'Deutsch', flag: '🇩🇪' },
  { code: 'hi', label: 'हिन्दी', flag: '🇮🇳' },
];

export const WelcomeScreen: React.FC = () => {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const [selectedLang, setSelectedLang] = useState('English');
  const [langModalVisible, setLangModalVisible] = useState(false);

  const handleGetStarted = () => {
    navigation.navigate('Register');
  };

  return (
    <AppBackground>
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.container}>
          {/* Top Bar: Brand Logo + Language Pill */}
          <View style={styles.topBar}>
            <View style={styles.brandContainer}>
              <View style={styles.brandIconWrapper}>
                <Image
                  source={require('../brain_health/brain_1.png')}
                  style={styles.brandLogoImg}
                  resizeMode="contain"
                />
              </View>
              <Text style={styles.brandText}>Brainuse</Text>
            </View>

            <TouchableOpacity
              style={styles.langPill}
              onPress={() => setLangModalVisible(true)}
              activeOpacity={0.8}
            >
              <Text style={styles.langIcon}>文A</Text>
              <Text style={styles.langText}>{selectedLang}</Text>
              <Icon name="chevronDown" size={13} color={colors.white} strokeWidth={2.4} />
            </TouchableOpacity>
          </View>

          {/* Center: Device Mockup */}
          <View style={styles.mockupWrapper}>
            <View style={styles.phoneFrame}>
              {/* Dynamic Island / Top Notch */}
              <View style={styles.dynamicIsland} />

              {/* Inner Reel Screen Mockup */}
              <View style={styles.screenContent}>
                {/* Simulated Reel Background & Overlay */}
                <View style={styles.videoPlaceholder}>
                  {/* Floating Pill on top of reel */}
                  <View style={styles.mockFloatingPill}>
                    <Image
                      source={require('../brain_health/brain_1.png')}
                      style={styles.pillBrainImg}
                      resizeMode="contain"
                    />
                    <Text style={styles.pillCounterText}>41</Text>
                  </View>

                  {/* Reel Creator Info at bottom left */}
                  <View style={styles.reelMeta}>
                    <View style={styles.avatarRow}>
                      <View style={styles.avatarCircle} />
                      <Text style={styles.creatorName}>@trending_reels</Text>
                    </View>
                    <Text style={styles.reelCaption} numberOfLines={1}>
                      Every second counts! Watch the counter track ✨
                    </Text>
                  </View>

                  {/* Reel Actions at bottom right */}
                  <View style={styles.reelActions}>
                    <View style={styles.actionItem}>
                      <Icon name="heart" size={20} color={colors.white} strokeWidth={2.2} />
                      <Text style={styles.actionCount}>18.4k</Text>
                    </View>
                    <View style={styles.actionItem}>
                      <Icon name="message" size={19} color={colors.white} strokeWidth={2.2} />
                      <Text style={styles.actionCount}>942</Text>
                    </View>
                    <View style={styles.actionItem}>
                      <Icon name="share" size={18} color={colors.white} strokeWidth={2.2} />
                      <Text style={styles.actionCount}>Share</Text>
                    </View>
                  </View>
                </View>
              </View>
            </View>
          </View>

          {/* Headline & Description */}
          <View style={styles.headlineSection}>
            <Text style={styles.mainTitle}>See your reels count</Text>
            <Text style={styles.subTitle}>
              Real-time screen tracking for Instagram, YouTube Shorts & Facebook
            </Text>

            {/* Social Platform Badges */}
            <View style={styles.platformsRow}>
              <View style={styles.platformBadge}>
                <Icon name="instagramFavicon" size={28} />
              </View>
              <View style={styles.platformBadge}>
                <Icon name="youtubeFavicon" size={28} />
              </View>
              <View style={styles.platformBadge}>
                <Icon name="facebookFavicon" size={28} />
              </View>
            </View>
          </View>

          {/* Bottom CTA Button */}
          <View style={styles.bottomSection}>
            <TouchableOpacity
              style={styles.getStartedBtn}
              onPress={handleGetStarted}
              activeOpacity={0.88}
            >
              <Text style={styles.getStartedText}>Get Started</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.signInRow}
              onPress={() => navigation.navigate('Login')}
              activeOpacity={0.7}
            >
              <Text style={styles.alreadyHaveText}>Already have an account? </Text>
              <Text style={styles.signInText}>Sign In</Text>
            </TouchableOpacity>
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
              <ScrollView>
                {LANGUAGES.map((lang) => (
                  <TouchableOpacity
                    key={lang.code}
                    style={[
                      styles.langOption,
                      selectedLang === lang.label && styles.langOptionSelected,
                    ]}
                    onPress={() => {
                      setSelectedLang(lang.label);
                      setLangModalVisible(false);
                    }}
                  >
                    <Text style={styles.langOptionFlag}>{lang.flag}</Text>
                    <Text
                      style={[
                        styles.langOptionText,
                        selectedLang === lang.label && styles.langOptionTextSelected,
                      ]}
                    >
                      {lang.label}
                    </Text>
                    {selectedLang === lang.label && (
                      <Icon name="check" size={16} color={colors.c1} strokeWidth={2.5} />
                    )}
                  </TouchableOpacity>
                ))}
              </ScrollView>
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
    paddingBottom: spacing.lg,
  },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: spacing.xs,
    paddingBottom: spacing.xs,
  },
  brandContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  brandIconWrapper: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  brandLogoImg: {
    width: 24,
    height: 24,
  },
  brandText: {
    color: colors.white,
    fontSize: fontSize.lg,
    fontWeight: fontWeight.bold,
    letterSpacing: 0.5,
  },
  langPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.22)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: borderRadius.full,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.4)',
    gap: 6,
  },
  langIcon: {
    color: colors.white,
    fontSize: 12,
    fontWeight: fontWeight.bold,
  },
  langText: {
    color: colors.white,
    fontSize: fontSize.xs,
    fontWeight: fontWeight.semibold,
  },
  mockupWrapper: {
    alignItems: 'center',
    justifyContent: 'center',
    flex: 1,
    marginVertical: spacing.xs,
  },
  phoneFrame: {
    width: width * 0.58,
    height: height * 0.48,
    backgroundColor: '#1A1822',
    borderRadius: 36,
    borderWidth: 4,
    borderColor: 'rgba(255, 255, 255, 0.75)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.35,
    shadowRadius: 20,
    elevation: 10,
    overflow: 'hidden',
    alignItems: 'center',
  },
  dynamicIsland: {
    width: 60,
    height: 14,
    backgroundColor: '#0D0C12',
    borderRadius: 10,
    marginTop: 6,
    zIndex: 10,
  },
  screenContent: {
    flex: 1,
    width: '100%',
    padding: 2,
  },
  videoPlaceholder: {
    flex: 1,
    backgroundColor: '#2A2536',
    borderRadius: 28,
    overflow: 'hidden',
    position: 'relative',
    justifyContent: 'space-between',
    padding: 12,
  },
  mockFloatingPill: {
    alignSelf: 'center',
    marginTop: 18,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(40, 20, 30, 0.85)',
    borderRadius: borderRadius.full,
    paddingHorizontal: 16,
    paddingVertical: 7,
    borderWidth: 1.5,
    borderColor: colors.accent,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  pillBrainImg: {
    width: 26,
    height: 26,
    marginRight: 8,
  },
  pillCounterText: {
    color: colors.white,
    fontSize: 18,
    fontWeight: fontWeight.bold,
    letterSpacing: 0.5,
  },
  reelMeta: {
    position: 'absolute',
    bottom: 12,
    left: 12,
    right: 48,
  },
  avatarRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  avatarCircle: {
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: 'rgba(255, 255, 255, 0.5)',
    marginRight: 6,
  },
  creatorName: {
    color: colors.white,
    fontSize: 11,
    fontWeight: fontWeight.bold,
  },
  reelCaption: {
    color: 'rgba(255, 255, 255, 0.85)',
    fontSize: 10,
  },
  reelActions: {
    position: 'absolute',
    bottom: 12,
    right: 8,
    alignItems: 'center',
    gap: 10,
  },
  actionItem: {
    alignItems: 'center',
  },
  actionCount: {
    color: colors.white,
    fontSize: 9,
    fontWeight: fontWeight.medium,
    marginTop: 2,
  },
  headlineSection: {
    alignItems: 'center',
    marginTop: spacing.sm,
    marginBottom: spacing.xs,
  },
  mainTitle: {
    color: colors.white,
    fontSize: 28,
    fontWeight: fontWeight.bold,
    textAlign: 'center',
    letterSpacing: -0.5,
    textShadowColor: 'rgba(0, 0, 0, 0.2)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 4,
  },
  subTitle: {
    color: 'rgba(255, 255, 255, 0.9)',
    fontSize: fontSize.xs + 1,
    textAlign: 'center',
    marginTop: 4,
    paddingHorizontal: spacing.md,
  },
  platformsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.lg,
    marginTop: spacing.sm + 4,
  },
  platformBadge: {
    width: 38,
    height: 38,
    borderRadius: 19,
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
  },
  bottomSection: {
    paddingHorizontal: spacing.xs,
    paddingTop: spacing.xs,
  },
  getStartedBtn: {
    backgroundColor: colors.white,
    borderRadius: borderRadius.full,
    paddingVertical: 16,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.18,
    shadowRadius: 8,
    elevation: 4,
  },
  getStartedText: {
    color: colors.c1,
    fontSize: fontSize.md,
    fontWeight: fontWeight.bold,
    letterSpacing: 0.5,
  },
  signInRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 14,
    paddingVertical: 6,
  },
  alreadyHaveText: {
    color: 'rgba(255, 255, 255, 0.85)',
    fontSize: fontSize.sm,
    fontWeight: fontWeight.regular,
  },
  signInText: {
    color: colors.white,
    fontSize: fontSize.sm,
    fontWeight: fontWeight.bold,
    textDecorationLine: 'underline',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.lg,
  },
  modalCard: {
    width: '85%',
    backgroundColor: colors.white,
    borderRadius: borderRadius.lg,
    padding: spacing.md,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.2,
    shadowRadius: 10,
    elevation: 6,
  },
  modalHeading: {
    color: colors.textPrimary,
    fontSize: fontSize.md,
    fontWeight: fontWeight.bold,
    marginBottom: spacing.sm,
    paddingHorizontal: spacing.xs,
  },
  langOption: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.sm + 2,
    paddingHorizontal: spacing.sm,
    borderRadius: borderRadius.md,
  },
  langOptionSelected: {
    backgroundColor: 'rgba(244, 63, 111, 0.08)',
  },
  langOptionFlag: {
    fontSize: 18,
    marginRight: 10,
  },
  langOptionText: {
    flex: 1,
    color: colors.textPrimary,
    fontSize: fontSize.sm,
    fontWeight: fontWeight.medium,
  },
  langOptionTextSelected: {
    color: colors.c1,
    fontWeight: fontWeight.bold,
  },
});
