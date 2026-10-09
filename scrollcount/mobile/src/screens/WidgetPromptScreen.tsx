import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  Dimensions,
  Image,
  Alert,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../types';
import { AppBackground } from '../components/AppBackground';
import ScrollCounterModule from '../native/ScrollCounterModule';
import { useAuthStore } from '../store/useAuthStore';
import { useSettingsStore } from '../store/useSettingsStore';
import { colors, spacing, borderRadius, fontSize, fontWeight } from '../theme/theme';

const { width } = Dimensions.get('window');

export const WidgetPromptScreen: React.FC = () => {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { isAuthenticated } = useAuthStore();
  const { settings } = useSettingsStore();
  const [isAdding, setIsAdding] = useState(false);

  const handleNext = () => {
    navigation.replace('MainTabs');
  };

  const handleAddWidget = async () => {
    try {
      setIsAdding(true);
      const res = await ScrollCounterModule.requestPinWidget();
      if (!res.supported) {
        Alert.alert(
          'Add to Home Screen',
          'To add the BRAINUSE widget:\n\n1. Go to your phone Home Screen\n2. Touch & hold any empty space\n3. Tap "Widgets"\n4. Drag "BRAINUSE" to your screen!',
          [{ text: 'Got It', onPress: handleNext }]
        );
      } else {
        // Native pin prompt triggered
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

  return (
    <AppBackground>
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.container}>
          {/* Header Title */}
          <View style={styles.headerSection}>
            <Text style={styles.mainTitle}>
              See your reel count{'\n'}instantly from your{'\n'}home screen.
            </Text>
          </View>

          {/* Center Phone Mockup with Home Screen & Widget */}
          <View style={styles.mockupContainer}>
            <View style={styles.phoneOuterFrame}>
              {/* Speaker / Camera Notch */}
              <View style={styles.phoneTopNotch} />

              {/* Simulated Home Screen Wallpaper / Content */}
              <View style={styles.homeScreenArea}>
                {/* 2x2 Grid of App Placeholders & The Large BRAINUSE Widget */}
                <View style={styles.homeRow}>
                  {/* The BRAINUSE Home Screen Widget (2x2) */}
                  <View style={styles.widgetCard}>
                    {/* Top row: Circular progress ring & Sparkle badge */}
                    <View style={styles.widgetTopRow}>
                      <View style={styles.widgetRingWrapper}>
                        <View style={styles.widgetRingOuter}>
                          <Text style={styles.widgetRingCount}>37</Text>
                          <Text style={styles.widgetRingSub}>
                            of {settings.dailyLimitGoal || 100} reels{'\n'}today
                          </Text>
                        </View>
                      </View>

                      {/* Sparkles decoration */}
                      <View style={styles.sparklesColumn}>
                        <Text style={styles.sparkleStar}>✦</Text>
                        <Text style={styles.sparkleHeart}>💖</Text>
                        <Text style={styles.sparkleGold}>✨</Text>
                      </View>
                    </View>

                    {/* Bottom row: Streak copy & Brain mascot */}
                    <View style={styles.widgetBottomRow}>
                      <View style={styles.widgetStreakInfo}>
                        <Text style={styles.widgetStreakTitle}>Keep the{'\n'}streak! ✨</Text>
                        <View style={styles.streakBadge}>
                          <Text style={styles.widgetStreakDays}>🔥 3 days</Text>
                        </View>
                      </View>

                      <View style={styles.widgetBrainWrapper}>
                        <Image
                          source={require('../brain_health/brain_1.png')}
                          style={styles.widgetBrainImage}
                          resizeMode="contain"
                        />
                      </View>
                    </View>
                  </View>

                  {/* 2 Squircle App Icons to the right of Widget */}
                  <View style={styles.sideIconsColumn}>
                    <View style={styles.appIconPlaceholder} />
                    <View style={styles.appIconPlaceholder} />
                  </View>
                </View>

                {/* Lower Row of Placeholder App Icons */}
                <View style={styles.bottomIconsRow}>
                  <View style={styles.appIconPlaceholder} />
                  <View style={styles.appIconPlaceholder} />
                  <View style={styles.appIconPlaceholder} />
                  <View style={styles.appIconPlaceholder} />
                </View>

                {/* Dock bar at bottom */}
                <View style={styles.dockBar}>
                  <View style={styles.dockIcon} />
                  <View style={styles.dockIcon} />
                  <View style={styles.dockIcon} />
                  <View style={styles.dockIcon} />
                </View>
              </View>
            </View>
          </View>

          {/* Bottom Action Buttons */}
          <View style={styles.bottomSection}>
            <TouchableOpacity
              style={styles.addWidgetButton}
              onPress={handleAddWidget}
              activeOpacity={0.88}
              disabled={isAdding}
            >
              <Text style={styles.addWidgetText}>
                {isAdding ? 'Opening Widget...' : 'Add Widget'}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.notNowButton}
              onPress={handleNext}
              activeOpacity={0.7}
            >
              <Text style={styles.notNowText}>Not Now</Text>
            </TouchableOpacity>
          </View>
        </View>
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
    paddingTop: spacing.md,
    alignItems: 'center',
  },
  mainTitle: {
    color: colors.white,
    fontSize: 27,
    fontWeight: fontWeight.bold,
    textAlign: 'center',
    lineHeight: 35,
    letterSpacing: -0.3,
    textShadowColor: 'rgba(0, 0, 0, 0.2)',
    textShadowOffset: { width: 0, height: 1.5 },
    textShadowRadius: 4,
  },

  // ─────────────────────────────────────────────────────────────────
  // PHONE MOCKUP
  // ─────────────────────────────────────────────────────────────────
  mockupContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.sm,
  },
  phoneOuterFrame: {
    width: width * 0.82,
    height: width * 1.14,
    backgroundColor: 'rgba(25, 23, 33, 0.95)',
    borderRadius: 36,
    borderWidth: 3,
    borderColor: 'rgba(255, 255, 255, 0.25)',
    paddingTop: 14,
    paddingHorizontal: 12,
    paddingBottom: 12,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.3,
    shadowRadius: 18,
    elevation: 8,
  },
  phoneTopNotch: {
    width: 60,
    height: 5,
    borderRadius: 3,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    marginBottom: 14,
  },
  homeScreenArea: {
    flex: 1,
    width: '100%',
    justifyContent: 'space-between',
    paddingBottom: 4,
  },
  homeRow: {
    flexDirection: 'row',
    gap: 12,
    alignItems: 'flex-start',
  },

  // ─────────────────────────────────────────────────────────────────
  // THE BRAINUSE HOME SCREEN WIDGET (2x2)
  // ─────────────────────────────────────────────────────────────────
  widgetCard: {
    flex: 1,
    height: width * 0.52,
    backgroundColor: '#143427',
    borderRadius: 24,
    padding: 12,
    justifyContent: 'space-between',
    borderWidth: 1.5,
    borderColor: 'rgba(74, 222, 128, 0.35)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  widgetTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  widgetRingWrapper: {
    alignItems: 'center',
  },
  widgetRingOuter: {
    width: 62,
    height: 62,
    borderRadius: 31,
    borderWidth: 3,
    borderColor: '#4ADE80',
    backgroundColor: 'rgba(74, 222, 128, 0.12)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  widgetRingCount: {
    color: colors.white,
    fontSize: 18,
    fontWeight: fontWeight.bold,
  },
  widgetRingSub: {
    color: '#D1FAE5',
    fontSize: 6.5,
    textAlign: 'center',
    lineHeight: 8,
    marginTop: 1,
  },
  sparklesColumn: {
    alignItems: 'flex-end',
    gap: 2,
    paddingTop: 2,
  },
  sparkleStar: {
    fontSize: 10,
    color: '#FDE047',
  },
  sparkleHeart: {
    fontSize: 9,
  },
  sparkleGold: {
    fontSize: 10,
  },
  widgetBottomRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
  },
  widgetStreakInfo: {
    flex: 1,
  },
  widgetStreakTitle: {
    color: colors.white,
    fontSize: 11.5,
    fontWeight: fontWeight.bold,
    lineHeight: 15,
  },
  streakBadge: {
    marginTop: 3,
  },
  widgetStreakDays: {
    color: '#FDE047',
    fontSize: 10,
    fontWeight: fontWeight.bold,
  },
  widgetBrainWrapper: {
    width: 44,
    height: 44,
    justifyContent: 'center',
    alignItems: 'center',
  },
  widgetBrainImage: {
    width: 42,
    height: 42,
  },

  // ─────────────────────────────────────────────────────────────────
  // APP PLACEHOLDER ICONS
  // ─────────────────────────────────────────────────────────────────
  sideIconsColumn: {
    gap: 12,
  },
  appIconPlaceholder: {
    width: (width * 0.82 - 24 - 12) * 0.28,
    height: (width * 0.52 - 12) / 2,
    backgroundColor: 'rgba(255, 255, 255, 0.12)',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
  },
  bottomIconsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 10,
  },
  dockBar: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 22,
    paddingVertical: 8,
    paddingHorizontal: 8,
    marginTop: 10,
  },
  dockIcon: {
    width: 32,
    height: 32,
    borderRadius: 10,
    backgroundColor: 'rgba(255, 255, 255, 0.16)',
  },

  // ─────────────────────────────────────────────────────────────────
  // BOTTOM BUTTONS
  // ─────────────────────────────────────────────────────────────────
  bottomSection: {
    alignItems: 'center',
    gap: spacing.sm,
    paddingBottom: spacing.xs,
  },
  addWidgetButton: {
    width: '100%',
    backgroundColor: colors.c4,
    paddingVertical: 15,
    borderRadius: borderRadius.full,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.18,
    shadowRadius: 8,
    elevation: 4,
  },
  addWidgetText: {
    color: '#1E1B26',
    fontSize: 16,
    fontWeight: fontWeight.bold,
  },
  notNowButton: {
    paddingVertical: 6,
    paddingHorizontal: 16,
  },
  notNowText: {
    color: colors.white,
    fontSize: 13,
    fontWeight: fontWeight.semibold,
    opacity: 0.85,
  },
});
