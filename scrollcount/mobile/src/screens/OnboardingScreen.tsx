import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Alert,
  Modal,
  SafeAreaView,
  AppState,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../types';
import { PermissionStep } from '../components/PermissionStep';
import { AppBackground } from '../components/AppBackground';
import ScrollCounterModule from '../native/ScrollCounterModule';
import { useSettingsStore } from '../store/useSettingsStore';
import { colors, spacing, borderRadius, fontSize, fontWeight } from '../theme/theme';
import { Icon } from '../components/Icon';

export const OnboardingScreen: React.FC = () => {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { permissions, checkPermissions } = useSettingsStore();
  const [showDisclosure, setShowDisclosure] = useState(false);

  useEffect(() => {
    checkPermissions();

    // Re-check permissions when returning from Android Settings
    const subscription = AppState.addEventListener('change', (nextAppState) => {
      if (nextAppState === 'active') {
        checkPermissions();
      }
    });

    return () => subscription.remove();
  }, []);

  const allGranted =
    permissions.accessibility && permissions.overlay && permissions.usageAccess;

  const handleGrantAccessibility = () => {
    setShowDisclosure(true);
  };

  const proceedToAccessibilitySettings = () => {
    setShowDisclosure(false);
    ScrollCounterModule.openAccessibilitySettings();
  };

  const handleGrantOverlay = () => {
    ScrollCounterModule.openOverlaySettings();
  };

  const handleGrantUsage = () => {
    ScrollCounterModule.openUsageAccessSettings();
  };

  const handleContinue = () => {
    if (!allGranted) {
      Alert.alert(
        'Permissions Needed',
        'Please grant all 3 permissions to enable automatic reel detection and the live overlay counter.',
        [
          { text: 'I understand', style: 'cancel' },
          { text: 'Continue anyway', onPress: () => navigation.replace('Auth') },
        ],
      );
      return;
    }
    navigation.replace('Auth');
  };

  return (
    <AppBackground>
      <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.badge}>SETUP & PERMISSIONS</Text>
          <Text style={styles.title}>Welcome to ScrollCount</Text>
          <Text style={styles.subtitle}>
            To automatically detect reels and show your floating counter, we need 3 permissions.
          </Text>
        </View>

        {/* Step 1: Accessibility */}
        <PermissionStep
          stepNumber={1}
          title="Accessibility Service"
          description="Detects reel swipe gestures inside Instagram and Facebook. We ONLY detect the swipe event and NEVER read or store screen content, text, or personal messages."
          isGranted={permissions.accessibility}
          onGrantPress={handleGrantAccessibility}
          iconText="1"
        />

        {/* Step 2: Overlay */}
        <PermissionStep
          stepNumber={2}
          title="Display Over Other Apps"
          description="Renders the small draggable counter pill on your screen while watching reels so you can keep track in real-time."
          isGranted={permissions.overlay}
          onGrantPress={handleGrantOverlay}
          iconText="2"
        />

        {/* Step 3: Usage Access */}
        <PermissionStep
          stepNumber={3}
          title="Usage Access"
          description="Calculates exact daily screen time spent on Instagram and Facebook without draining your battery."
          isGranted={permissions.usageAccess}
          onGrantPress={handleGrantUsage}
          iconText="3"
        />

        {/* Privacy Note */}
        <View style={styles.privacyBox}>
          <View style={styles.privacyHeader}>
            <Icon name="lock" size={16} color={colors.accent} strokeWidth={2.2} />
            <Text style={styles.privacyTitle}>Our Privacy Promise</Text>
          </View>
          <Text style={styles.privacyBody}>
            • No screen content is ever read, captured, or transmitted.{'\n'}
            • Only anonymous scroll counts & session durations are recorded.{'\n'}
            • Full local data control: data lives on your device first.
          </Text>
          <TouchableOpacity
            style={styles.privacyLinkRow}
            onPress={() => navigation.navigate('PrivacyPolicy')}
          >
            <Text style={styles.privacyLink}>Read Full Privacy Policy</Text>
            <Icon name="chevronRight" size={13} color={colors.primaryLight} strokeWidth={2.2} />
          </TouchableOpacity>
        </View>

        {/* Continue Button */}
        <TouchableOpacity
          style={[styles.continueButton, !allGranted && styles.continueButtonDimmed]}
          onPress={handleContinue}
          activeOpacity={0.8}
        >
          <Text style={styles.continueText}>
            {allGranted ? 'Get Started' : 'Continue'}
          </Text>
        </TouchableOpacity>
      </ScrollView>

      {/* Google Play Required Accessibility Disclosure Modal */}
      <Modal visible={showDisclosure} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Accessibility Permission Disclosure</Text>
            <Text style={styles.modalBody}>
              ScrollCount utilizes the Android <Text style={styles.bold}>AccessibilityService API</Text> specifically
              to detect scroll gestures in video feeds (Instagram Reels & Facebook Videos).{'\n\n'}
              <Text style={styles.bold}>What we collect:</Text> The occurrence of swipe events to increment your counter.{'\n\n'}
              <Text style={styles.bold}>What we NEVER collect:</Text> Personal information, text messages, passwords, photos,
              or screen content.{'\n\n'}
              On the next screen, find <Text style={styles.bold}>ScrollCount</Text> and turn it ON.
            </Text>

            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={[styles.modalBtn, styles.modalBtnCancel]}
                onPress={() => setShowDisclosure(false)}
              >
                <Text style={styles.modalBtnCancelText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalBtn, styles.modalBtnConfirm]}
                onPress={proceedToAccessibilitySettings}
              >
                <Text style={styles.modalBtnConfirmText}>Open Settings</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
      </SafeAreaView>
    </AppBackground>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: 'transparent',
  },
  container: {
    padding: spacing.md,
    paddingBottom: spacing.xxl,
  },
  header: {
    marginVertical: spacing.lg,
  },
  badge: {
    color: colors.white,
    opacity: 0.9,
    fontSize: fontSize.xs,
    fontWeight: fontWeight.bold,
    letterSpacing: 1.5,
    marginBottom: spacing.xs,
  },
  title: {
    color: colors.white,
    fontSize: fontSize.xxl,
    fontWeight: fontWeight.bold,
    marginBottom: spacing.xs,
    textShadowColor: 'rgba(0, 0, 0, 0.15)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
  },
  subtitle: {
    color: 'rgba(255, 255, 255, 0.92)',
    fontSize: fontSize.sm,
    lineHeight: 20,
  },
  privacyBox: {
    backgroundColor: 'rgba(255, 255, 255, 0.92)',
    borderRadius: borderRadius.lg,
    padding: spacing.md,
    marginVertical: spacing.md,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.85)',
  },
  privacyHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs + 2,
    marginBottom: spacing.xs,
  },
  privacyTitle: {
    color: colors.c1,
    fontSize: fontSize.sm,
    fontWeight: fontWeight.bold,
  },
  privacyBody: {
    color: colors.textPrimary,
    fontSize: fontSize.xs,
    lineHeight: 18,
  },
  privacyLinkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    marginTop: spacing.sm,
  },
  privacyLink: {
    color: colors.c1,
    fontSize: fontSize.xs,
    fontWeight: fontWeight.semibold,
  },
  continueButton: {
    backgroundColor: colors.c1,
    borderRadius: borderRadius.md,
    paddingVertical: spacing.md,
    alignItems: 'center',
    marginTop: spacing.md,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.15,
    shadowRadius: 6,
    elevation: 3,
  },
  continueButtonDimmed: {
    opacity: 0.75,
  },
  continueText: {
    color: colors.white,
    fontSize: fontSize.md,
    fontWeight: fontWeight.bold,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.75)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.lg,
  },
  modalContent: {
    backgroundColor: colors.bgCard,
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    width: '100%',
    borderWidth: 1,
    borderColor: colors.border,
  },
  modalTitle: {
    color: colors.textPrimary,
    fontSize: fontSize.lg,
    fontWeight: fontWeight.bold,
    marginBottom: spacing.md,
  },
  modalBody: {
    color: colors.textSecondary,
    fontSize: fontSize.sm,
    lineHeight: 20,
    marginBottom: spacing.lg,
  },
  bold: {
    color: colors.textPrimary,
    fontWeight: fontWeight.bold,
  },
  modalButtons: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: spacing.sm,
  },
  modalBtn: {
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    borderRadius: borderRadius.sm,
  },
  modalBtnCancel: {
    backgroundColor: colors.bgCardLight,
  },
  modalBtnCancelText: {
    color: colors.textSecondary,
    fontWeight: fontWeight.medium,
  },
  modalBtnConfirm: {
    backgroundColor: colors.primary,
  },
  modalBtnConfirmText: {
    color: colors.textPrimary,
    fontWeight: fontWeight.bold,
  },
});
