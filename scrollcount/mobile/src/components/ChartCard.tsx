import React from 'react';
import { View, Text, StyleSheet, Dimensions } from 'react-native';
import { BarChart, LineChart } from 'react-native-gifted-charts';
import { useTheme, spacing, borderRadius, fontSize, fontWeight } from '../theme/theme';

interface ChartCardProps {
  title: string;
  subtitle?: string;
  type: 'bar' | 'line';
  data: any[];
  yAxisLabel?: string;
  isSeconds?: boolean;
}

const screenWidth = Dimensions.get('window').width;

export const ChartCard: React.FC<ChartCardProps> = ({
  title,
  subtitle,
  type,
  data,
  yAxisLabel,
  isSeconds = false,
}) => {
  const { colors, isDark } = useTheme();

  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: colors.card,
          borderColor: colors.borderCard,
        },
      ]}
    >
      <View style={styles.header}>
        <Text style={[styles.title, { color: colors.textPrimary }]}>{title}</Text>
        {subtitle && (
          <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
            {subtitle}
          </Text>
        )}
      </View>

      {data.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
            No data available for this range
          </Text>
        </View>
      ) : (
        <View style={styles.chartWrapper}>
          {type === 'bar' ? (
            <BarChart
              data={data}
              width={screenWidth - 80}
              height={180}
              barWidth={18}
              spacing={14}
              roundedTop
              roundedBottom
              hideRules={false}
              rulesColor={isDark ? 'rgba(255, 255, 255, 0.08)' : 'rgba(0, 0, 0, 0.06)'}
              xAxisColor={isDark ? 'rgba(255, 255, 255, 0.12)' : 'rgba(0, 0, 0, 0.10)'}
              yAxisColor={isDark ? 'rgba(255, 255, 255, 0.12)' : 'rgba(0, 0, 0, 0.10)'}
              yAxisTextStyle={{ color: colors.textSecondary, fontSize: 10 }}
              xAxisLabelTextStyle={{ color: colors.textSecondary, fontSize: 10 }}
              frontColor={colors.c1}
              gradientColor={colors.c4}
              showGradient
              noOfSections={4}
            />
          ) : (
            <LineChart
              data={data}
              width={screenWidth - 80}
              height={180}
              color={colors.c1}
              thickness={2.5}
              dataPointsColor={colors.c5}
              dataPointsRadius={4}
              hideRules={false}
              rulesColor={isDark ? 'rgba(255, 255, 255, 0.08)' : 'rgba(0, 0, 0, 0.06)'}
              xAxisColor={isDark ? 'rgba(255, 255, 255, 0.12)' : 'rgba(0, 0, 0, 0.10)'}
              yAxisColor={isDark ? 'rgba(255, 255, 255, 0.12)' : 'rgba(0, 0, 0, 0.10)'}
              yAxisTextStyle={{ color: colors.textSecondary, fontSize: 10 }}
              xAxisLabelTextStyle={{ color: colors.textSecondary, fontSize: 10 }}
              noOfSections={4}
              curved
              isAnimated
            />
          )}
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    borderRadius: borderRadius.lg,
    padding: spacing.md,
    borderWidth: 1,
    marginBottom: spacing.md,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 3,
  },
  header: {
    marginBottom: spacing.md,
  },
  title: {
    fontSize: fontSize.md,
    fontWeight: fontWeight.semibold,
  },
  subtitle: {
    fontSize: fontSize.xs,
    marginTop: 2,
  },
  chartWrapper: {
    alignItems: 'center',
    paddingVertical: spacing.xs,
  },
  emptyContainer: {
    height: 180,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyText: {
    fontSize: fontSize.sm,
  },
});
