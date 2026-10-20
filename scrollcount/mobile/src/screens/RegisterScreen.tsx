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
} from 'react-native';
import { useForm, Controller } from 'react-hook-form';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { RootStackParamList, RegisterForm } from '../types';
import { useAuthStore } from '../store/useAuthStore';
import { AppBackground } from '../components/AppBackground';
import { colors, spacing, borderRadius, fontSize, fontWeight, useTheme } from '../theme/theme';

export const RegisterScreen: React.FC = () => {
  const { isDark, colors: themeColors } = useTheme();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { register, isLoading, error, clearError } = useAuthStore();
  const [authError, setAuthError] = useState<string | null>(null);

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

  const inputDynamicStyle = [
    styles.input,
    {
      backgroundColor: isDark ? 'rgba(0, 0, 0, 0.35)' : '#F8FAFC',
      color: themeColors.textPrimary,
      borderColor: themeColors.borderCard,
    },
  ];

  return (
    <AppBackground>
      <SafeAreaView style={styles.safeArea}>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={{ flex: 1 }}
        >
          <ScrollView contentContainerStyle={styles.container}>
            <View style={styles.header}>
              <Text style={styles.logoBadge}>CREATE ACCOUNT</Text>
              <Text style={[styles.title, { color: themeColors.textPrimary }]}>Join ScrollCount</Text>
              <Text style={[styles.subtitle, { color: themeColors.textSecondary }]}>
                Keep your reel tracking stats safe across all your devices
              </Text>
            </View>

            {(authError || error) && (
              <View
                style={[
                  styles.errorBox,
                  {
                    backgroundColor: isDark ? 'rgba(40, 10, 20, 0.85)' : 'rgba(255, 255, 255, 0.92)',
                    borderColor: themeColors.error,
                  },
                ]}
              >
                <Text style={styles.errorText}>{authError || error}</Text>
              </View>
            )}

            <View
              style={[
                styles.form,
                {
                  backgroundColor: themeColors.card,
                  borderColor: themeColors.borderCard,
                },
              ]}
            >
              {/* Name */}
              <Text style={[styles.label, { color: themeColors.textSecondary }]}>Full Name</Text>
              <Controller
                control={control}
                rules={{
                  required: 'Name is required',
                  minLength: { value: 2, message: 'Name must be at least 2 characters' },
                }}
                render={({ field: { onChange, onBlur, value } }) => (
                  <TextInput
                    style={[inputDynamicStyle, errors.name && styles.inputError]}
                    placeholder="Alex Rivera"
                    placeholderTextColor={isDark ? 'rgba(255, 255, 255, 0.35)' : '#94A3B8'}
                    onBlur={onBlur}
                    onChangeText={onChange}
                    value={value}
                  />
                )}
                name="name"
              />
              {errors.name && <Text style={styles.fieldError}>{errors.name.message}</Text>}

              {/* Email */}
              <Text style={[styles.label, { color: themeColors.textSecondary, marginTop: spacing.md }]}>
                Email Address
              </Text>
              <Controller
                control={control}
                rules={{
                  required: 'Email is required',
                  pattern: { value: /\S+@\S+\.\S+/, message: 'Invalid email address' },
                }}
                render={({ field: { onChange, onBlur, value } }) => (
                  <TextInput
                    style={[inputDynamicStyle, errors.email && styles.inputError]}
                    placeholder="alex@example.com"
                    placeholderTextColor={isDark ? 'rgba(255, 255, 255, 0.35)' : '#94A3B8'}
                    onBlur={onBlur}
                    onChangeText={onChange}
                    value={value}
                    keyboardType="email-address"
                    autoCapitalize="none"
                  />
                )}
                name="email"
              />
              {errors.email && <Text style={styles.fieldError}>{errors.email.message}</Text>}

              {/* Password */}
              <Text style={[styles.label, { color: themeColors.textSecondary, marginTop: spacing.md }]}>
                Password
              </Text>
              <Controller
                control={control}
                rules={{
                  required: 'Password is required',
                  minLength: { value: 6, message: 'Password must be at least 6 characters' },
                }}
                render={({ field: { onChange, onBlur, value } }) => (
                  <TextInput
                    style={[inputDynamicStyle, errors.password && styles.inputError]}
                    placeholder="••••••••"
                    placeholderTextColor={isDark ? 'rgba(255, 255, 255, 0.35)' : '#94A3B8'}
                    secureTextEntry
                    onBlur={onBlur}
                    onChangeText={onChange}
                    value={value}
                  />
                )}
                name="password"
              />
              {errors.password && <Text style={styles.fieldError}>{errors.password.message}</Text>}

              {/* Submit */}
              <TouchableOpacity
                style={[styles.submitBtn, { backgroundColor: themeColors.primary }]}
                onPress={handleSubmit(onSubmit)}
                disabled={isLoading}
                activeOpacity={0.8}
              >
                {isLoading ? (
                  <ActivityIndicator color={colors.white} />
                ) : (
                  <Text style={styles.submitBtnText}>Create Account</Text>
                )}
              </TouchableOpacity>

              {/* Switch to Login */}
              <View style={styles.footerRow}>
                <Text style={[styles.footerText, { color: themeColors.textSecondary }]}>
                  Already have an account?{' '}
                </Text>
                <TouchableOpacity onPress={() => navigation.navigate('Login')}>
                  <Text style={[styles.linkText, { color: themeColors.primary }]}>Sign In</Text>
                </TouchableOpacity>
              </View>

              {/* Skip option */}
              <TouchableOpacity
                style={styles.skipBtn}
                onPress={() => navigation.replace('Onboarding')}
              >
                <Text style={[styles.skipText, { color: themeColors.textMuted }]}>Skip for now</Text>
              </TouchableOpacity>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </AppBackground>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  container: {
    padding: spacing.lg,
    justifyContent: 'center',
    flexGrow: 1,
  },
  header: {
    marginBottom: spacing.xl,
  },
  logoBadge: {
    color: colors.white,
    fontSize: fontSize.xs,
    fontWeight: fontWeight.bold,
    letterSpacing: 2,
    marginBottom: spacing.xs,
    opacity: 0.9,
  },
  title: {
    color: colors.white,
    fontSize: fontSize.xxl,
    fontWeight: fontWeight.bold,
    marginBottom: spacing.xs,
    textShadowColor: 'rgba(0, 0, 0, 0.12)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
  },
  subtitle: {
    color: 'rgba(255, 255, 255, 0.88)',
    fontSize: fontSize.sm,
    fontWeight: fontWeight.medium,
  },
  form: {
    backgroundColor: 'rgba(255, 255, 255, 0.94)',
    borderRadius: borderRadius.xl,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.9)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 3,
  },
  label: {
    color: colors.textSecondary,
    fontSize: fontSize.xs,
    fontWeight: fontWeight.bold,
    marginBottom: spacing.xs,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  input: {
    backgroundColor: '#F8FAFC',
    borderRadius: borderRadius.md,
    padding: spacing.md,
    color: colors.textPrimary,
    fontSize: fontSize.md,
    borderWidth: 1,
    borderColor: 'rgba(0, 0, 0, 0.08)',
  },
  inputError: {
    borderColor: colors.error,
  },
  fieldError: {
    color: colors.error,
    fontSize: fontSize.xs,
    marginTop: 4,
  },
  errorBox: {
    backgroundColor: 'rgba(255, 255, 255, 0.92)',
    borderRadius: borderRadius.md,
    padding: spacing.md,
    marginBottom: spacing.md,
    borderWidth: 1,
    borderColor: colors.error,
  },
  errorText: {
    color: colors.error,
    fontSize: fontSize.sm,
    fontWeight: fontWeight.medium,
  },
  submitBtn: {
    backgroundColor: colors.c1,
    borderRadius: borderRadius.md,
    paddingVertical: spacing.md,
    alignItems: 'center',
    marginTop: spacing.lg,
    shadowColor: colors.c1,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 3,
  },
  submitBtnText: {
    color: colors.white,
    fontSize: fontSize.md,
    fontWeight: fontWeight.bold,
  },
  footerRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: spacing.lg,
  },
  footerText: {
    color: colors.textSecondary,
    fontSize: fontSize.sm,
  },
  linkText: {
    color: colors.c1,
    fontSize: fontSize.sm,
    fontWeight: fontWeight.bold,
  },
  skipBtn: {
    alignItems: 'center',
    marginTop: spacing.md,
    paddingVertical: spacing.xs,
  },
  skipText: {
    color: colors.textMuted,
    fontSize: fontSize.xs,
  },
});
