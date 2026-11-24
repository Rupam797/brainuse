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
  StatusBar,
  Platform,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../types';
import { BrandHeader } from '../components/BrandHeader';
import ScrollCounterModule from '../native/ScrollCounterModule';
import { useSettingsStore } from '../store/useSettingsStore';
import { Icon } from '../components/Icon';

const { width } = Dimensions.get('window');

export const WidgetPromptScreen: React.FC = () => {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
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
    <SafeAreaView style={styles.safeArea}>
      <StatusBar
        barStyle="dark-content"
        backgroundColor="#FAF8F5"
        translucent={Platform.OS === 'android'}
      />
      <View style={styles.container}>
        {/* Brand Header */}
        <BrandHeader />

        <View style={styles.content}>
          {/* Awareness Overline */}
          <Text style={styles.overline}>SCROLL WITH AWARENESS</Text>

          {/* Dual-Tone Title */}
          <View style={styles.titleRow}>
            <Text style={styles.titleDark}>Add a </Text>
            <Text style={styles.titleAccent}>widget</Text>
          </View>

          {/* Subtitle */}
          <Text style={styles.subtitle}>
            Keep your reel count in sight and your streak going, right from your home screen.
          </Text>

          {/* Home Screen Frame Mockup */}
          <View style={[styles.phoneFrame, { width: frameWidth }]}>
            {/* Top Notch / Speaker Bar */}
            <View style={styles.phoneSpeakerBar} />

            {/* Widget Grid Layout */}
            <View style={styles.gridContainer}>
              <View style={styles.topRow}>
                {/* 2x2 BRAINUSE Widget */}
                <View style={styles.widgetCard}>
                  {/* Top Row: Circular Counter & Sparkles */}
                  <View style={styles.widgetTopRow}>
                    <View style={styles.counterCircle}>
                      <Text style={styles.counterNumber}>37</Text>
                      <Text style={styles.counterLabel}>of {dailyGoal} reels{'\n'}today</Text>
                    </View>

                    <View style={styles.sparklesColumn}>
                      <Icon name="sparkles" size={13} color="#F59E0B" />
                      <Icon name="sparkles" size={10} color="#F59E0B" style={{ opacity: 0.7 }} />
                    </View>
                  </View>

                  {/* Bottom Row: Streak & Brain Mascot */}
                  <View style={styles.widgetBottomRow}>
                    <View style={styles.streakInfo}>
                      <Text style={styles.streakTitle}>Keep the{'\n'}streak!</Text>
                      <View style={styles.streakBadgeRow}>
                        <Icon name="flame" size={14} color="#EA580C" style={{ marginRight: 4 }} />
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
                  <View style={styles.appPlaceholder} />
                  <View style={styles.appPlaceholder} />
                </View>
              </View>

              {/* Bottom Row: 4 Placeholder App Icons (Dock) */}
              <View style={styles.bottomAppsRow}>
                <View style={styles.dockAppPlaceholder} />
                <View style={styles.dockAppPlaceholder} />
                <View style={styles.dockAppPlaceholder} />
                <View style={styles.dockAppPlaceholder} />
              </View>
            </View>
          </View>

          {/* Tagline below Mockup */}
          <Text style={styles.tagline}>A little reminder. A more mindful day.</Text>
        </View>

        {/* Bottom Actions */}
        <View style={styles.bottomSection}>
          <TouchableOpacity
            style={styles.addWidgetBtn}
            onPress={handleAddWidget}
            activeOpacity={0.88}
            disabled={isAdding}
          >
            <Text style={styles.addWidgetText}>Add Widget</Text>
            <Text style={styles.plusIcon}>+</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.skipBtn}
            onPress={handleNext}
            activeOpacity={0.7}
          >
            <Text style={styles.skipText}>Skip for now</Text>
          </TouchableOpacity>
        </View>
      </View>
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
    justifyContent: 'space-between',
    paddingTop: Platform.OS === 'android' ? (StatusBar.currentHeight ?? 36) : 4,
    paddingBottom: Platform.OS === 'ios' ? 12 : 24,
  },
  content: {
    paddingHorizontal: 22,
    alignItems: 'flex-start',
    width: '100%',
  },
  overline: {
    color: '#C0503B',
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 2.2,
    textTransform: 'uppercase',
    marginBottom: 6,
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
    marginBottom: 20,
  },

  // ── Phone Frame Mockup ────────────────────────────────────────
  phoneFrame: {
    alignSelf: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 36,
    borderWidth: 8,
    borderColor: '#EFECE6',
    padding: 14,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 12,
    elevation: 3,
  },
  phoneSpeakerBar: {
    width: 60,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#E5E2DC',
    alignSelf: 'center',
    marginBottom: 12,
  },
  gridContainer: {
    gap: 12,
  },
  topRow: {
    flexDirection: 'row',
    gap: 12,
  },

  // ── Brainuse Widget Card (2x2) ────────────────────────────────
  widgetCard: {
    flex: 2,
    backgroundColor: '#FBECE5',
    borderRadius: 22,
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
    backgroundColor: '#FFFFFF',
    borderWidth: 4,
    borderColor: '#E8DBD5',
    alignItems: 'center',
    justifyContent: 'center',
  },
  counterNumber: {
    fontSize: 18,
    fontWeight: '800',
    color: '#1E2022',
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
  sparkleOne: {
    color: '#C0503B',
    fontSize: 14,
  },
  sparkleTwo: {
    color: '#C0503B',
    fontSize: 12,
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
    color: '#1E2022',
    lineHeight: 15,
  },
  streakBadgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },
  flameIcon: {
    fontSize: 11,
  },
  streakDays: {
    fontSize: 11,
    fontWeight: '700',
    color: '#C0503B',
  },
  mascotImg: {
    width: 48,
    height: 48,
  },

  // ── Placeholders ──────────────────────────────────────────────
  rightAppsCol: {
    flex: 1,
    gap: 12,
    justifyContent: 'space-between',
  },
  appPlaceholder: {
    width: '100%',
    height: 68,
    borderRadius: 18,
    backgroundColor: '#EAE7E1',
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
    backgroundColor: '#EAE7E1',
  },
  tagline: {
    fontSize: 12,
    color: '#8E8E93',
    textAlign: 'center',
    alignSelf: 'center',
    marginTop: 14,
  },

  // ── Bottom Section ────────────────────────────────────────────
  bottomSection: {
    paddingHorizontal: 22,
    gap: 10,
  },
  addWidgetBtn: {
    backgroundColor: '#C0503B',
    borderRadius: 18,
    height: 54,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    shadowColor: '#C0503B',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 4,
  },
  addWidgetText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
  plusIcon: {
    color: '#FFFFFF',
    fontSize: 20,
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
});
