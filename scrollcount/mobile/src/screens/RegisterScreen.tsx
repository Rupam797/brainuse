import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  SafeAreaView,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StatusBar,
  Image,
  Modal,
} from 'react-native';
import Svg, { Path, Circle, Rect } from 'react-native-svg';
import { useForm, Controller } from 'react-hook-form';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { RootStackParamList, RegisterForm } from '../types';
import { useAuthStore } from '../store/useAuthStore';
import { useSettingsStore } from '../store/useSettingsStore';
import { Icon } from '../components/Icon';
import { promptGoogleSignIn } from '../services/googleAuth';
import { useTheme } from '../theme/theme';
import { showDialog } from '../components/AppDialog';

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

const UserOutlineIcon: React.FC<{ size?: number; color?: string }> = ({
  size = 19,
  color = '#8E8E93',
}) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path
      d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"
      stroke={color}
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <Circle cx={12} cy={7} r={4} stroke={color} strokeWidth={1.8} />
  </Svg>
);

const MailOutlineIcon: React.FC<{ size?: number; color?: string }> = ({
  size = 19,
  color = '#8E8E93',
}) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Rect
      x="3"
      y="5"
      width="18"
      height="14"
      rx="2.5"
      stroke={color}
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <Path
      d="M3 7l9 6 9-6"
      stroke={color}
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

const LockOutlineIcon: React.FC<{ size?: number; color?: string }> = ({
  size = 19,
  color = '#8E8E93',
}) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Rect
      x="5"
      y="11"
      width="14"
      height="10"
      rx="2.5"
      stroke={color}
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <Path
      d="M8 11V7a4 4 0 0 1 8 0v4"
      stroke={color}
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

const EyeOutlineIcon: React.FC<{ size?: number; color?: string }> = ({
  size = 20,
  color = '#8E8E93',
}) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path
      d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"
      stroke={color}
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <Circle cx={12} cy={12} r={3} stroke={color} strokeWidth={1.8} />
  </Svg>
);

const EyeOffOutlineIcon: React.FC<{ size?: number; color?: string }> = ({
  size = 20,
  color = '#8E8E93',
}) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path
      d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"
      stroke={color}
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <Path
      d="M1 1l22 22"
      stroke={color}
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

const GoogleIcon: React.FC<{ size?: number; color?: string }> = ({ size = 22, color = '#FFFFFF' }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path
      d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
      fill={color}
    />
    <Path
      d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
      fill={color}
    />
    <Path
      d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
      fill={color}
    />
    <Path
      d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
      fill={color}
    />
  </Svg>
);

const FacebookIcon: React.FC<{ size?: number; circleColor?: string; letterColor?: string }> = ({
  size = 25,
  circleColor = '#FFFFFF',
  letterColor = '#000000',
}) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Circle cx={12} cy={12} r={11} fill={circleColor} />
    <Path
      d="M13.5 21v-7.5h2.5l.4-3h-2.9v-1.9c0-.9.2-1.5 1.5-1.5h1.6V4.4c-.3 0-1.3-.1-2.5-.1-2.5 0-4.2 1.5-4.2 4.3v2.1H7.5v3h2.4V21h3.6z"
      fill={letterColor}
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

export const RegisterScreen: React.FC = () => {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { register, loginWithGoogle, isLoading, error, clearError } = useAuthStore();
  const { checkPermissions } = useSettingsStore();
  const { isDark, colors } = useTheme();
  const [authError, setAuthError] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [selectedLang, setSelectedLang] = useState(LANGUAGES[0]);
  const [langModalVisible, setLangModalVisible] = useState(false);

  const bgColor = colors.bgSolid;
  const textColor = colors.textPrimary;
  const subTextColor = colors.textSecondary;
  const cardBg = colors.card;
  const cardBorder = isDark ? '#222222' : '#E8E5DF';
  const pillBg = isDark ? '#161616' : '#FFFFFF';
  const pillBorder = isDark ? '#2A2A2A' : '#E8E5DF';
  const placeholderColor = isDark ? '#666666' : '#9CA3AF';
  const dividerColor = isDark ? '#222222' : '#E5E7EB';

  React.useEffect(() => {
    clearError();
    setAuthError(null);
  }, []);

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterForm>({
    defaultValues: { name: '', email: '', password: '' },
  });

  const onSubmit = async (data: RegisterForm) => {
    setAuthError(null);
    clearError();
    try {
      await register(data);
      navigation.replace('Onboarding');
    } catch (err: any) {
      setAuthError(err.message || 'Registration failed');
    }
  };

  const handleGoogleSignIn = async () => {
    setAuthError(null);
    clearError();
    try {
      const idToken = await promptGoogleSignIn();
      await loginWithGoogle(idToken);
      navigation.replace('Onboarding');
    } catch (err: any) {
      if (err.message && !err.message.includes('cancelled')) {
        setAuthError(err.message || 'Google Sign-In failed');
      }
    }
  };

  const handleSkip = async () => {
    try {
      const perms = await checkPermissions();
      if (!perms.accessibility || !perms.overlay || !perms.usageAccess) {
        navigation.replace('Onboarding');
      } else {
        navigation.replace('MainTabs');
      }
    } catch {
      navigation.replace('Onboarding');
    }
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
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={{ flex: 1 }}
        >
          <ScrollView
            contentContainerStyle={styles.scrollContent}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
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

            {/* ── Heading & Subtitle ── */}
            <View style={styles.headingSection}>
              <Text style={[styles.title, { color: textColor }]}>Create an account</Text>
              <Text style={[styles.subtitle, { color: subTextColor }]}>
                Keep your reel tracking stats safe across all your devices.
              </Text>
            </View>

            {/* ── Error Banner ── */}
            {(authError || error) && (
              <View style={styles.errorBox}>
                <Text style={styles.errorText}>{authError || error}</Text>
              </View>
            )}

            {/* ── Input Fields ── */}
            <View style={styles.form}>
              {/* Full name */}
              <Text style={[styles.inputLabel, { color: textColor }]}>Full name</Text>
              <Controller
                control={control}
                rules={{
                  required: 'Name is required',
                  minLength: { value: 2, message: 'Name must be at least 2 characters' },
                }}
                render={({ field: { onChange, onBlur, value } }) => (
                  <View
                    style={[
                      styles.inputContainer,
                      { backgroundColor: cardBg, borderColor: cardBorder },
                      errors.name && styles.inputErrorBorder,
                    ]}
                  >
                    <UserOutlineIcon size={19} color={subTextColor} />
                    <TextInput
                      style={[styles.textInput, { color: textColor }]}
                      placeholder="Alex Rivera"
                      placeholderTextColor={placeholderColor}
                      onBlur={onBlur}
                      onChangeText={onChange}
                      value={value}
                      autoCapitalize="words"
                    />
                  </View>
                )}
                name="name"
              />
              {errors.name && <Text style={styles.fieldError}>{errors.name.message}</Text>}

              {/* Email address */}
              <Text style={[styles.inputLabel, { color: textColor }]}>Email address</Text>
              <Controller
                control={control}
                rules={{
                  required: 'Email is required',
                  pattern: { value: /\S+@\S+\.\S+/, message: 'Invalid email address' },
                }}
                render={({ field: { onChange, onBlur, value } }) => (
                  <View
                    style={[
                      styles.inputContainer,
                      { backgroundColor: cardBg, borderColor: cardBorder },
                      errors.email && styles.inputErrorBorder,
                    ]}
                  >
                    <MailOutlineIcon size={19} color={subTextColor} />
                    <TextInput
                      style={[styles.textInput, { color: textColor }]}
                      placeholder="alex@example.com"
                      placeholderTextColor={placeholderColor}
                      onBlur={onBlur}
                      onChangeText={onChange}
                      value={value}
                      keyboardType="email-address"
                      autoCapitalize="none"
                    />
                  </View>
                )}
                name="email"
              />
              {errors.email && <Text style={styles.fieldError}>{errors.email.message}</Text>}

              {/* Password */}
              <Text style={[styles.inputLabel, { color: textColor }]}>Password</Text>
              <Controller
                control={control}
                rules={{
                  required: 'Password is required',
                  minLength: { value: 6, message: 'Password must be at least 6 characters' },
                }}
                render={({ field: { onChange, onBlur, value } }) => (
                  <View
                    style={[
                      styles.inputContainer,
                      { backgroundColor: cardBg, borderColor: cardBorder },
                      errors.password && styles.inputErrorBorder,
                    ]}
                  >
                    <LockOutlineIcon size={19} color={subTextColor} />
                    <TextInput
                      style={[styles.textInput, { color: textColor }]}
                      placeholder="••••••••"
                      placeholderTextColor={placeholderColor}
                      secureTextEntry={!showPassword}
                      onBlur={onBlur}
                      onChangeText={onChange}
                      value={value}
                    />
                    <TouchableOpacity
                      onPress={() => setShowPassword(!showPassword)}
                      hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                      activeOpacity={0.7}
                    >
                      {showPassword ? (
                        <EyeOffOutlineIcon size={20} color={subTextColor} />
                      ) : (
                        <EyeOutlineIcon size={20} color={subTextColor} />
                      )}
                    </TouchableOpacity>
                  </View>
                )}
                name="password"
              />
              {errors.password && <Text style={styles.fieldError}>{errors.password.message}</Text>}

              {/* ── Submit CTA Button ── */}
              <TouchableOpacity
                style={styles.submitBtn}
                onPress={handleSubmit(onSubmit)}
                disabled={isLoading}
                activeOpacity={0.85}
              >
                {isLoading ? (
                  <ActivityIndicator color="#000000" />
                ) : (
                  <Text style={styles.submitBtnText}>Create Account</Text>
                )}
              </TouchableOpacity>

              {/* ── Switch to Login ── */}
              <TouchableOpacity
                style={styles.switchRow}
                onPress={() => navigation.navigate('Login')}
                activeOpacity={0.7}
                hitSlop={{ top: 10, bottom: 10, left: 20, right: 20 }}
              >
                <Text style={[styles.switchText, { color: textColor }]}>Already have an account? </Text>
                <Text style={styles.switchLink}>Sign In</Text>
              </TouchableOpacity>

              {/* ── Skip for now button ── */}
              <TouchableOpacity
                style={styles.skipBtn}
                onPress={handleSkip}
                activeOpacity={0.7}
                hitSlop={{ top: 10, bottom: 10, left: 20, right: 20 }}
              >
                <Text style={[styles.skipBtnText, { color: subTextColor }]}>Skip for now</Text>
              </TouchableOpacity>

              {/* ── Divider: Or continue with ── */}
              <View style={styles.dividerRow}>
                <View style={[styles.dividerLine, { backgroundColor: dividerColor }]} />
                <Text style={[styles.dividerText, { color: colors.textMuted }]}>Or continue with</Text>
                <View style={[styles.dividerLine, { backgroundColor: dividerColor }]} />
              </View>

              {/* ── Social Auth Buttons (Google & Facebook) ── */}
              <View style={styles.socialRow}>
                <TouchableOpacity
                  style={[styles.socialBtn, { backgroundColor: cardBg, borderColor: cardBorder }]}
                  activeOpacity={0.75}
                  onPress={handleGoogleSignIn}
                  disabled={isLoading}
                >
                  <GoogleIcon size={22} color={isDark ? '#FFFFFF' : '#1E2022'} />
                </TouchableOpacity>

                <TouchableOpacity
                  style={[styles.socialBtn, { backgroundColor: cardBg, borderColor: cardBorder }]}
                  activeOpacity={0.75}
                  onPress={() =>
                    showDialog({
                      title: 'Coming Soon',
                      message: 'Facebook sign-in will be available soon.',
                      icon: 'facebook',
                    })
                  }
                >
                  <FacebookIcon
                    size={25}
                    circleColor={isDark ? '#FFFFFF' : '#1877F2'}
                    letterColor={isDark ? '#000000' : '#FFFFFF'}
                  />
                </TouchableOpacity>
              </View>

              {/* ── Footer Tagline ── */}
              <Text style={[styles.footerTagline, { color: colors.textMuted }]}>Your time. Your intention.</Text>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>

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
            <View
              style={[
                styles.modalCard,
                {
                  backgroundColor: isDark ? '#161616' : '#FFFFFF',
                  borderColor: isDark ? 'rgba(255, 255, 255, 0.12)' : '#F0ECE4',
                },
              ]}
            >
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

  // ── Heading ──
  headingSection: {
    marginBottom: 24,
  },
  title: {
    color: '#FFFFFF',
    fontSize: 30,
    fontWeight: '800',
    letterSpacing: -0.4,
    marginBottom: 8,
  },
  subtitle: {
    color: '#8E8E93',
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '400',
  },

  // ── Error Banner ──
  errorBox: {
    backgroundColor: 'rgba(239, 68, 68, 0.12)',
    borderWidth: 1,
    borderColor: '#EF4444',
    borderRadius: 12,
    padding: 12,
    marginBottom: 16,
  },
  errorText: {
    color: '#F87171',
    fontSize: 13,
    fontWeight: '500',
    textAlign: 'center',
  },

  // ── Form ──
  form: {
    flex: 1,
  },
  inputLabel: {
    color: '#FFFFFF',
    fontSize: 13.5,
    fontWeight: '600',
    marginBottom: 8,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#121212',
    borderWidth: 1,
    borderColor: '#222222',
    borderRadius: 14,
    height: 54,
    paddingHorizontal: 16,
    marginBottom: 16,
  },
  inputErrorBorder: {
    borderColor: '#EF4444',
  },
  textInput: {
    flex: 1,
    color: '#FFFFFF',
    fontSize: 14.5,
    paddingLeft: 12,
    paddingRight: 8,
    paddingVertical: 0,
  },
  fieldError: {
    color: '#F87171',
    fontSize: 12,
    marginTop: -10,
    marginBottom: 12,
    marginLeft: 4,
  },

  // ── CTA Button ──
  submitBtn: {
    backgroundColor: '#FA8572',
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 8,
    marginBottom: 18,
  },
  submitBtnText: {
    color: '#000000',
    fontSize: 16.5,
    fontWeight: '800',
    letterSpacing: 0.2,
  },

  // ── Switch Link ──
  switchRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 14,
  },
  switchText: {
    color: '#FFFFFF',
    fontSize: 13.5,
    fontWeight: '400',
  },
  switchLink: {
    color: '#FA8572',
    fontSize: 13.5,
    fontWeight: '700',
  },

  // ── Skip Button ──
  skipBtn: {
    alignSelf: 'center',
    paddingVertical: 4,
    paddingHorizontal: 14,
    marginBottom: 20,
  },
  skipBtnText: {
    color: '#8E8E93',
    fontSize: 13,
    fontWeight: '500',
    textDecorationLine: 'underline',
  },

  // ── Divider ──
  dividerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
    paddingHorizontal: 12,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: '#222222',
  },
  dividerText: {
    color: '#777777',
    fontSize: 12,
    fontWeight: '500',
    marginHorizontal: 14,
  },

  // ── Social Row ──
  socialRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 16,
    marginBottom: 36,
  },
  socialBtn: {
    width: 90,
    height: 52,
    borderRadius: 16,
    backgroundColor: '#121212',
    borderWidth: 1,
    borderColor: '#222222',
    justifyContent: 'center',
    alignItems: 'center',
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
