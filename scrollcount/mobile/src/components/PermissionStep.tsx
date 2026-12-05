import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { colors, spacing, borderRadius, fontSize, fontWeight, useTheme } from '../theme/theme';
import { Icon } from './Icon';

interface PermissionStepProps {
  stepNumber: number;
  title: string;
  description: string;
  isGranted: boolean;
  onGrantPress: () => void;
  iconText: string;
}

export const PermissionStep: React.FC<PermissionStepProps> = ({
  stepNumber,
  title,
  description,
  isGranted,
  onGrantPress,
  iconText,
}) => {
  const { colors: themeColors } = useTheme();
  return (
    <View
      style={[
        styles.card,
        { backgroundColor: themeColors.bgCard, borderColor: themeColors.border },
        isGranted && styles.cardGranted,
      ]}
    >
      <View style={styles.headerRow}>
        <View
          style={[
            styles.iconBadge,
            { backgroundColor: themeColors.bgCardLight },
            isGranted && styles.iconBadgeGranted,
          ]}
        >
          {isGranted ? (
            <Icon name="check" size={16} color="#FFFFFF" strokeWidth={2.5} />
          ) : (
            <Text style={[styles.iconText, { color: themeColors.textPrimary }]}>{iconText}</Text>
          )}
        </View>
        <View style={styles.titleContainer}>
          <Text style={[styles.stepLabel, { color: themeColors.primary }]}>STEP {stepNumber}</Text>
          <Text style={[styles.title, { color: themeColors.textPrimary }]}>{title}</Text>
        </View>
      </View>

      <Text style={[styles.description, { color: themeColors.textSecondary }]}>{description}</Text>

      <TouchableOpacity
        style={[styles.button, isGranted ? styles.buttonGranted : styles.buttonPrimary]}
        onPress={onGrantPress}
        disabled={isGranted}
        activeOpacity={0.8}
      >
        <Text style={[styles.buttonText, isGranted && styles.buttonTextGranted]}>
          {isGranted ? 'Permission Granted' : 'Grant Permission'}
        </Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.bgCard,
    borderRadius: borderRadius.lg,
    padding: spacing.md,
    marginBottom: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  cardGranted: {
    borderColor: colors.success,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  iconBadge: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.bgCardLight,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.sm,
  },
  iconBadgeGranted: {
    backgroundColor: colors.success,
  },
  iconText: {
    color: colors.textPrimary,
    fontSize: fontSize.md,
    fontWeight: fontWeight.bold,
  },
  titleContainer: {
    flex: 1,
  },
  stepLabel: {
    color: colors.primaryLight,
    fontSize: fontSize.xs,
    fontWeight: fontWeight.bold,
    letterSpacing: 1,
  },
  title: {
    color: colors.textPrimary,
    fontSize: fontSize.md,
    fontWeight: fontWeight.semibold,
  },
  description: {
    color: colors.textSecondary,
    fontSize: fontSize.sm,
    lineHeight: 20,
    marginBottom: spacing.md,
  },
  button: {
    borderRadius: borderRadius.md,
    paddingVertical: spacing.sm + 2,
    alignItems: 'center',
  },
  buttonPrimary: {
    backgroundColor: colors.primary,
  },
  buttonGranted: {
    backgroundColor: 'rgba(34, 197, 94, 0.15)',
  },
  buttonText: {
    color: colors.white,
    fontSize: fontSize.sm,
    fontWeight: fontWeight.semibold,
  },
  buttonTextGranted: {
    color: colors.success,
  },
});
