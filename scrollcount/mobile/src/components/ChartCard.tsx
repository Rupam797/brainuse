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
              rulesColor="rgba(0, 0, 0, 0.06)"
              xAxisColor="rgba(0, 0, 0, 0.10)"
              yAxisColor="rgba(0, 0, 0, 0.10)"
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
              spacing={28}
              color={colors.c1}
              thickness={3}
              startFillColor="rgba(244, 63, 111, 0.35)"
              endFillColor="rgba(255, 180, 95, 0.02)"
              startOpacity={0.9}
              endOpacity={0.1}
              areaChart
              rulesColor="rgba(0, 0, 0, 0.06)"
              xAxisColor="rgba(0, 0, 0, 0.10)"
              yAxisColor="rgba(0, 0, 0, 0.10)"
              yAxisTextStyle={{ color: colors.textSecondary, fontSize: 10 }}
              xAxisLabelTextStyle={{ color: colors.textSecondary, fontSize: 10 }}
              dataPointsColor={colors.c1}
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
    backgroundColor: 'rgba(255, 255, 255, 0.92)',
    borderRadius: borderRadius.lg,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.85)',
    marginBottom: spacing.md,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 2,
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
