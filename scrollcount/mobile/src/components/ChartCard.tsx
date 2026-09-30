import React from 'react';
import { View, Text, StyleSheet, Dimensions } from 'react-native';
import { BarChart, LineChart } from 'react-native-gifted-charts';
import { colors, spacing, borderRadius, fontSize, fontWeight } from '../theme/theme';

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
  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <Text style={styles.title}>{title}</Text>
        {subtitle && <Text style={styles.subtitle}>{subtitle}</Text>}
      </View>

      {data.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>No data available for this range</Text>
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
              rulesColor={colors.border}
              xAxisColor={colors.border}
              yAxisColor={colors.border}
              yAxisTextStyle={{ color: colors.textSecondary, fontSize: 10 }}
              xAxisLabelTextStyle={{ color: colors.textSecondary, fontSize: 10 }}
              frontColor={colors.primary}
              gradientColor={colors.accent}
              showGradient
              noOfSections={4}
            />
          ) : (
            <LineChart
              data={data}
              width={screenWidth - 80}
              height={180}
              spacing={28}
              color={colors.accent}
              thickness={3}
              startFillColor="rgba(20, 184, 166, 0.3)"
              endFillColor="rgba(20, 184, 166, 0.01)"
              startOpacity={0.9}
              endOpacity={0.2}
              areaChart
              rulesColor={colors.border}
              xAxisColor={colors.border}
              yAxisColor={colors.border}
              yAxisTextStyle={{ color: colors.textSecondary, fontSize: 10 }}
              xAxisLabelTextStyle={{ color: colors.textSecondary, fontSize: 10 }}
              dataPointsColor={colors.primaryLight}
              dataPointsRadius={4}
            />
          )}
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.bgCard,
    borderRadius: borderRadius.lg,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: spacing.md,
  },
  header: {
    marginBottom: spacing.md,
  },
  title: {
    color: colors.textPrimary,
    fontSize: fontSize.md,
    fontWeight: fontWeight.semibold,
  },
  subtitle: {
    color: colors.textSecondary,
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
    color: colors.textSecondary,
    fontSize: fontSize.sm,
  },
});
