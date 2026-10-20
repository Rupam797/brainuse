import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useTheme, spacing, borderRadius, fontSize, fontWeight } from '../theme/theme';
import { Icon, IconName } from './Icon';

interface StatCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  badge?: string;
  accentColor?: string;
  icon?: IconName | React.ReactNode;
}

export const StatCard: React.FC<StatCardProps> = ({
  title,
  value,
  subtitle,
  badge,
  accentColor,
  icon,
}) => {
  const { colors, isDark } = useTheme();
  const effectiveAccent = accentColor || colors.primary;

  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: colors.card,
          borderColor: colors.borderCard,
          borderLeftColor: effectiveAccent,
        },
      ]}
    >
      <View style={styles.topRow}>
        <Text style={[styles.title, { color: colors.textSecondary }]}>{title}</Text>
        {icon && (
          <View style={[styles.iconContainer, { backgroundColor: effectiveAccent + '18' }]}>
            {typeof icon === 'string' ? (
              <Icon name={icon as IconName} size={15} color={effectiveAccent} strokeWidth={2.2} />
            ) : (
              icon
            )}
          </View>
        )}
      </View>
      <Text style={[styles.value, { color: colors.textPrimary }]}>{value}</Text>
      <View style={styles.bottomRow}>
        {subtitle && <Text style={[styles.subtitle, { color: colors.textSecondary }]}>{subtitle}</Text>}
        {badge && (
          <View style={[styles.badge, { backgroundColor: effectiveAccent + '22' }]}>
            <Text style={[styles.badgeText, { color: effectiveAccent }]}>{badge}</Text>
          </View>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    borderRadius: borderRadius.lg,
    padding: spacing.md,
    borderWidth: 1,
    borderLeftWidth: 4,
    marginBottom: spacing.md,
    flex: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 3,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.xs,
  },
  title: {
    fontSize: fontSize.xs,
    fontWeight: fontWeight.medium,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  iconContainer: {
    width: 26,
    height: 26,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  value: {
    fontSize: fontSize.xxl,
    fontWeight: fontWeight.bold,
    marginVertical: spacing.xs,
  },
  bottomRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  subtitle: {
    fontSize: fontSize.xs,
  },
  badge: {
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
    borderRadius: borderRadius.full,
  },
  badgeText: {
    fontSize: fontSize.xs,
    fontWeight: fontWeight.bold,
  },
});
