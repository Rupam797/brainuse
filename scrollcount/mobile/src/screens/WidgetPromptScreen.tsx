import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  Dimensions,
  Image,
  StatusBar,
  Platform,
  ScrollView,
  Modal,
} from 'react-native';
import Svg, { Path, Circle } from 'react-native-svg';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../types';
import ScrollCounterModule from '../native/ScrollCounterModule';
import { useSettingsStore } from '../store/useSettingsStore';
import { Icon } from '../components/Icon';
import { useTheme } from '../theme/theme';
import { showDialog } from '../components/AppDialog';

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

const LANGUAGES = [
  { code: 'EN', label: 'English' },
  { code: 'ES', label: 'Español' },
  { code: 'FR', label: 'Français' },
  { code: 'DE', label: 'Deutsch' },
  { code: 'HI', label: 'हिन्दी' },
];

export const WidgetPromptScreen: React.FC = () => {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { settings } = useSettingsStore();
  const { isDark, colors } = useTheme();
  const [isAdding, setIsAdding] = useState(false);
  const [selectedLang, setSelectedLang] = useState(LANGUAGES[0]);
  const [langModalVisible, setLangModalVisible] = useState(false);

  const bgColor = colors.bgSolid;
  const textColor = colors.textPrimary;
  const subTextColor = colors.textSecondary;
  const pillBg = isDark ? '#161616' : '#FFFFFF';
  const pillBorder = isDark ? '#2A2A2A' : '#E8E5DF';
  const modalBg = isDark ? '#161616' : '#FFFFFF';
  const modalBorder = isDark ? 'rgba(255, 255, 255, 0.12)' : '#F0ECE4';
  const phoneFrameBg = isDark ? '#121212' : '#F4F1EA';
  const phoneFrameBorder = isDark ? '#262626' : '#DDD8CE';
  const placeholderBg = isDark ? '#1E1E1E' : '#E8E4DC';
  const placeholderBorder = isDark ? '#262626' : '#DDD8CE';

  const handleNext = () => {
    navigation.replace('MainTabs');
  };

  const handleBack = () => {
    if (navigation.canGoBack()) {
      navigation.goBack();
    } else {
      navigation.navigate('Onboarding');
    }
  };

  const handleAddWidget = async () => {
    try {
      setIsAdding(true);
      const res = await ScrollCounterModule.requestPinWidget();
      if (!res.supported) {
        showDialog({
          title: 'Add to Home Screen',
          message:
            'To add the BRAINUSE widget:\n\n1. Go to your phone Home Screen\n2. Touch & hold any empty space\n3. Tap "Widgets"\n4. Drag "BRAINUSE" to your screen!',
          icon: 'info',
          buttons: [{ text: 'Got It', onPress: handleNext }],
        });
      } else {
        setTimeout(() => {
          handleNext();
        }, 1200);
      }
    } catch {
      handleNext();
    } finally {
      setIsAdding(false);
    }
  };

  const dailyGoal = settings.dailyLimitGoal || 100;
  const frameWidth = Math.min(width * 0.76, 290);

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

          {/* ── Dual-Tone Title ── */}
          <View style={styles.titleRow}>
            <Text style={[styles.titleWhite, { color: textColor }]}>Add a </Text>
            <Text style={styles.titleAccent}>widget</Text>
          </View>

          {/* ── Subtitle ── */}
          <Text style={[styles.subtitle, { color: subTextColor }]}>
            Keep your reel count in sight and your streak going, right from your home screen.
          </Text>

          {/* ── Home Screen Phone Frame Mockup ── */}
          <View
            style={[
              styles.phoneFrame,
              {
                width: frameWidth,
                backgroundColor: phoneFrameBg,
                borderColor: phoneFrameBorder,
                shadowOpacity: isDark ? 0.6 : 0.12,
              },
            ]}
          >
            {/* Top Speaker Bar */}
            <View
              style={[
                styles.phoneSpeakerBar,
                { backgroundColor: isDark ? '#262626' : '#D8D3CA' },
              ]}
            />

            {/* Widget Grid Layout */}
            <View style={styles.gridContainer}>
              <View style={styles.topRow}>
                {/* 2x2 BRAINUSE Widget Card */}
                <View
                  style={[
                    styles.widgetCard,
                    {
                      backgroundColor: isDark ? '#1A1A1A' : '#FFFFFF',
                      borderColor: isDark ? '#2E2E2E' : '#E8E5DF',
                    },
                  ]}
                >
                  {/* Top Row: Circular Counter & Sparkles */}
                  <View style={styles.widgetTopRow}>
                    <View
                      style={[
                        styles.counterCircle,
                        { backgroundColor: isDark ? '#121212' : '#FAF8F5' },
                      ]}
                    >
                      <Text style={[styles.counterNumber, { color: textColor }]}>37</Text>
                      <Text style={[styles.counterLabel, { color: subTextColor }]}>
                        of {dailyGoal} reels{'\n'}today
                      </Text>
                    </View>

                    <View style={styles.sparklesColumn}>
                      <Icon name="sparkles" size={13} color="#F59E0B" />
                      <Icon name="sparkles" size={10} color="#F59E0B" style={{ opacity: 0.7 }} />
                    </View>
                  </View>

                  {/* Bottom Row: Streak & Brain Mascot */}
                  <View style={styles.widgetBottomRow}>
                    <View style={styles.streakInfo}>
                      <Text style={[styles.streakTitle, { color: textColor }]}>Keep the{'\n'}streak!</Text>
                      <View style={styles.streakBadgeRow}>
                        <Icon name="flame" size={14} color="#FA8572" style={{ marginRight: 4 }} />
                        <Text style={styles.streakDays}>3 days</Text>
                      </View>
                    </View>

                    <Image
                      source={require('../brain_health/brain_1.png')}
                      style={styles.mascotImg}
                      resizeMode="contain"
                    />
                  </View>
                </View>

                {/* Right Column: Placeholder App Icons */}
                <View style={styles.rightAppsCol}>
                  <View
                    style={[
                      styles.appPlaceholder,
                      { backgroundColor: placeholderBg, borderColor: placeholderBorder },
                    ]}
                  />
                  <View
                    style={[
                      styles.appPlaceholder,
                      { backgroundColor: placeholderBg, borderColor: placeholderBorder },
                    ]}
                  />
                </View>
              </View>

              {/* Bottom Row: 4 Placeholder App Icons (Dock) */}
              <View style={styles.bottomAppsRow}>
                <View
                  style={[
                    styles.dockAppPlaceholder,
                    { backgroundColor: placeholderBg, borderColor: placeholderBorder },
                  ]}
                />
                <View
                  style={[
                    styles.dockAppPlaceholder,
                    { backgroundColor: placeholderBg, borderColor: placeholderBorder },
                  ]}
                />
                <View
                  style={[
                    styles.dockAppPlaceholder,
                    { backgroundColor: placeholderBg, borderColor: placeholderBorder },
                  ]}
                />
                <View
                  style={[
                    styles.dockAppPlaceholder,
                    { backgroundColor: placeholderBg, borderColor: placeholderBorder },
                  ]}
                />
              </View>
            </View>
          </View>

          {/* ── Tagline below Mockup ── */}
          <Text style={[styles.tagline, { color: subTextColor }]}>A little reminder. A more mindful day.</Text>

          {/* ── Bottom Action Button ── */}
          <View style={styles.bottomSection}>
            <TouchableOpacity
              style={styles.addWidgetBtn}
              onPress={handleAddWidget}
              activeOpacity={0.85}
              disabled={isAdding}
            >
              <Text style={styles.addWidgetText}>Add Widget</Text>
              <Text style={styles.plusIcon}>+</Text>
            </TouchableOpacity>

            {/* ── Skip for now button ── */}
            <TouchableOpacity
              style={styles.skipBtn}
              onPress={handleNext}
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
    paddingBottom: 24,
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
    marginBottom: 20,
  },

  // ── Phone Frame Mockup ──
  phoneFrame: {
    alignSelf: 'center',
    backgroundColor: '#121212',
    borderRadius: 36,
    borderWidth: 6,
    borderColor: '#262626',
    padding: 14,
    marginVertical: 4,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.6,
    shadowRadius: 16,
    elevation: 6,
  },
  phoneSpeakerBar: {
    width: 60,
    height: 7,
    borderRadius: 4,
    backgroundColor: '#262626',
    alignSelf: 'center',
    marginBottom: 14,
  },
  gridContainer: {
    gap: 12,
  },
  topRow: {
    flexDirection: 'row',
    gap: 12,
  },

  // ── Brainuse Widget Card (2x2) ──
  widgetCard: {
    flex: 2,
    backgroundColor: '#1A1A1A',
    borderRadius: 22,
    borderWidth: 1,
    borderColor: '#2E2E2E',
    padding: 12,
    justifyContent: 'space-between',
    height: 155,
  },
  widgetTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  counterCircle: {
    width: 58,
    height: 58,
    borderRadius: 29,
    backgroundColor: '#121212',
    borderWidth: 3,
    borderColor: '#FA8572',
    alignItems: 'center',
    justifyContent: 'center',
  },
  counterNumber: {
    fontSize: 18,
    fontWeight: '800',
    color: '#FFFFFF',
    lineHeight: 20,
  },
  counterLabel: {
    fontSize: 7.5,
    color: '#8E8E93',
    fontWeight: '600',
    textAlign: 'center',
    lineHeight: 9,
  },
  sparklesColumn: {
    alignItems: 'center',
    gap: 8,
    paddingRight: 4,
    paddingTop: 2,
  },
  widgetBottomRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
  },
  streakInfo: {
    gap: 2,
  },
  streakTitle: {
    fontSize: 12.5,
    fontWeight: '800',
    color: '#FFFFFF',
    lineHeight: 15,
  },
  streakBadgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },
  streakDays: {
    fontSize: 11,
    fontWeight: '700',
    color: '#FA8572',
  },
  mascotImg: {
    width: 48,
    height: 48,
  },

  // ── Placeholders ──
  rightAppsCol: {
    flex: 1,
    gap: 12,
    justifyContent: 'space-between',
  },
  appPlaceholder: {
    width: '100%',
    height: 68,
    borderRadius: 18,
    backgroundColor: '#1E1E1E',
    borderWidth: 1,
    borderColor: '#262626',
  },
  bottomAppsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 10,
    marginTop: 6,
  },
  dockAppPlaceholder: {
    flex: 1,
    height: 38,
    borderRadius: 12,
    backgroundColor: '#1E1E1E',
    borderWidth: 1,
    borderColor: '#262626',
  },
  tagline: {
    fontSize: 12.5,
    color: '#8E8E93',
    textAlign: 'center',
    alignSelf: 'center',
    marginTop: 14,
    marginBottom: 8,
  },

  // ── Bottom Section ──
  bottomSection: {
    width: '100%',
    marginTop: 'auto',
    paddingTop: 16,
  },
  addWidgetBtn: {
    backgroundColor: '#FA8572',
    borderRadius: 28,
    height: 56,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginBottom: 16,
  },
  addWidgetText: {
    color: '#000000',
    fontSize: 16.5,
    fontWeight: '800',
  },
  plusIcon: {
    color: '#000000',
    fontSize: 20,
    fontWeight: '800',
  },
  skipBtn: {
    alignSelf: 'center',
    paddingVertical: 8,
    paddingHorizontal: 16,
    marginBottom: 18,
  },
  skipBtnText: {
    color: '#8E8E93',
    fontSize: 13.5,
    fontWeight: '500',
    textDecorationLine: 'underline',
  },
  footerTagline: {
    color: '#666666',
    fontSize: 12,
    textAlign: 'center',
    paddingBottom: 8,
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
});
