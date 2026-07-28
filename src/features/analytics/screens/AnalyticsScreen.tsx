import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Dimensions,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { colors } from '../../../theme/colors';
import { useAuth } from '../../../core/hooks/useAuth';
import { useAnalyticsSummary, useChartData, useViewerDemographics } from '../../../core/hooks/useAnalytics';
import { formatNumber } from '../../../utils/formatters';
import type { RootStackNavProp } from '../../../core/navigation/types';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

interface AnalyticsScreenProps {
  navigation: RootStackNavProp<'Main'>;
}

const periods = [
  { label: '7 Days', value: '7d' as const },
  { label: '30 Days', value: '30d' as const },
  { label: '90 Days', value: '90d' as const },
  { label: 'All Time', value: '1y' as const },
];

const locationFlags: Record<string, string> = {
  'United States': '\uD83C\uDDFA\uD83C\uDDF8',
  'United Kingdom': '\uD83C\uDDEC\uD83C\uDDE7',
  Germany: '\uD83C\uDDE9\uD83C\uDDEA',
  India: '\uD83C\uDDEE\uD83C\uDDF3',
  Canada: '\uD83C\uDDE8\uD83C\uDDE6',
  Australia: '\uD83C\uDDE6\uD83C\uDDFA',
  Other: '\uD83C\uDF10',
};

export const AnalyticsScreen: React.FC<AnalyticsScreenProps> = ({ navigation }) => {
  const { user } = useAuth();
  const [selectedPeriod, setSelectedPeriod] = useState<'7d' | '30d' | '90d' | '1y'>('30d');

  const { data: summary, isLoading: summaryLoading } = useAnalyticsSummary(user?.uid, selectedPeriod);
  const { data: chartDataRaw, isLoading: chartLoading } = useChartData(user?.uid, selectedPeriod);
  const { data: demographics, isLoading: demographicsLoading } = useViewerDemographics(user?.uid);

  const chartData = useMemo(() => {
    if (!chartDataRaw) return [];
    const sliced = selectedPeriod === '7d' ? chartDataRaw.slice(-7) : chartDataRaw.slice(-30);
    return sliced.map((d) => ({
      day: new Date(d.date).toLocaleDateString('en', { weekday: 'short' }),
      views: d.views,
    }));
  }, [chartDataRaw, selectedPeriod]);

  const maxViews = useMemo(() => Math.max(...chartData.map((d) => d.views), 1), [chartData]);

  const stats = [
    {
      label: 'Views',
      value: formatNumber(summary?.totalViews ?? 0),
      trend: summary?.viewsTrend ?? 0,
      icon: 'eye-outline',
    },
    {
      label: 'Visitors',
      value: formatNumber(summary?.totalScans ?? 0),
      trend: summary?.scansTrend ?? 0,
      icon: 'people-outline',
    },
    {
      label: 'Saves',
      value: formatNumber(summary?.totalSaves ?? 0),
      trend: summary?.savesTrend ?? 0,
      icon: 'bookmark-outline',
    },
    {
      label: 'Shares',
      value: formatNumber(summary?.totalShares ?? 0),
      trend: summary?.sharesTrend ?? 0,
      icon: 'share-outline',
    },
  ];

  const isLoading = summaryLoading || chartLoading || demographicsLoading;

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <Text style={styles.headerTitle}>Analytics</Text>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.periodsScroll}
          style={styles.periodsContainer}
        >
          {periods.map((period) => (
            <TouchableOpacity
              key={period.value}
              style={[styles.periodPill, selectedPeriod === period.value && styles.periodPillActive]}
              onPress={() => setSelectedPeriod(period.value)}
            >
              <Text style={[styles.periodText, selectedPeriod === period.value && styles.periodTextActive]}>
                {period.label}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {isLoading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color={colors.primary} />
          </View>
        ) : (
          <>
            <View style={styles.statsGrid}>
              {stats.map((stat, index) => (
                <View key={index} style={styles.statCard}>
                  <View style={styles.statIconWrap}>
                    <Ionicons name={stat.icon as any} size={20} color={colors.primary} />
                  </View>
                  <Text style={styles.statValue}>{stat.value}</Text>
                  <Text style={styles.statLabel}>{stat.label}</Text>
                  <View style={styles.trendRow}>
                    <Ionicons
                      name={stat.trend >= 0 ? 'trending-up' : 'trending-down'}
                      size={14}
                      color={stat.trend >= 0 ? colors.success : colors.error}
                    />
                    <Text
                      style={[
                        styles.trendText,
                        { color: stat.trend >= 0 ? colors.success : colors.error },
                      ]}
                    >
                      {stat.trend >= 0 ? '+' : ''}
                      {stat.trend.toFixed(1)}%
                    </Text>
                  </View>
                </View>
              ))}
            </View>

            <View style={styles.chartCard}>
              <View style={styles.chartHeader}>
                <Text style={styles.sectionTitle}>Views Over Time</Text>
                <Text style={styles.chartPeriod}>{periods.find((p) => p.value === selectedPeriod)?.label}</Text>
              </View>
              <View style={styles.chart}>
                {chartData.map((data, index) => (
                  <View key={index} style={styles.chartBar}>
                    <View style={styles.barContainer}>
                      <LinearGradient
                        colors={['#632CCE', '#A78BFA']}
                        start={{ x: 0, y: 1 }}
                        end={{ x: 0, y: 0 }}
                        style={[
                          styles.bar,
                          { height: `${(data.views / maxViews) * 100}%` },
                        ]}
                      />
                    </View>
                    <Text style={styles.barLabel}>{data.day}</Text>
                  </View>
                ))}
              </View>
            </View>

            <View style={styles.locationsCard}>
              <Text style={styles.sectionTitle}>Top Locations</Text>
              {(demographics ?? []).slice(0, 5).map((loc, index) => (
                <View key={index} style={styles.locationRow}>
                  <Text style={styles.locationFlag}>{locationFlags[loc.location] || '\uD83C\uDF10'}</Text>
                  <View style={styles.locationInfo}>
                    <Text style={styles.locationName}>{loc.location}</Text>
                    <Text style={styles.locationCount}>{formatNumber(loc.count)} views</Text>
                  </View>
                  <View style={styles.locationBarWrap}>
                    <View style={[styles.locationBar, { width: `${loc.percentage}%` }]} />
                  </View>
                </View>
              ))}
              {(!demographics || demographics.length === 0) && (
                <Text style={styles.emptyText}>No data available yet</Text>
              )}
            </View>
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingBottom: 100,
  },
  headerTitle: {
    fontFamily: 'Poppins-Bold',
    fontSize: 28,
    color: colors.textPrimary,
    marginTop: 8,
    marginBottom: 20,
  },
  periodsContainer: {
    marginBottom: 20,
  },
  periodsScroll: {
    gap: 8,
    paddingRight: 20,
  },
  periodPill: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 20,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
  },
  periodPillActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  periodText: {
    fontFamily: 'Inter-Medium',
    fontSize: 13,
    color: colors.textSecondary,
  },
  periodTextActive: {
    color: colors.white,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginBottom: 16,
  },
  statCard: {
    width: (SCREEN_WIDTH - 52) / 2,
    backgroundColor: colors.white,
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: colors.border,
  },
  statIconWrap: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: colors.lavender,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  statValue: {
    fontFamily: 'Poppins-Bold',
    fontSize: 24,
    color: colors.textPrimary,
    marginBottom: 4,
  },
  statLabel: {
    fontFamily: 'Inter-Regular',
    fontSize: 13,
    color: colors.textSecondary,
    marginBottom: 8,
  },
  trendRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  trendText: {
    fontFamily: 'Inter-Medium',
    fontSize: 12,
  },
  chartCard: {
    backgroundColor: colors.white,
    borderRadius: 18,
    padding: 18,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: colors.border,
  },
  chartHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  sectionTitle: {
    fontFamily: 'Poppins-SemiBold',
    fontSize: 16,
    color: colors.textPrimary,
  },
  chartPeriod: {
    fontFamily: 'Inter-Medium',
    fontSize: 13,
    color: colors.primary,
  },
  chart: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    height: 150,
  },
  chartBar: {
    alignItems: 'center',
    flex: 1,
  },
  barContainer: {
    height: 110,
    justifyContent: 'flex-end',
    marginBottom: 8,
    width: '100%',
    alignItems: 'center',
  },
  bar: {
    width: 28,
    borderRadius: 8,
    minHeight: 4,
  },
  barLabel: {
    fontFamily: 'Inter-Medium',
    fontSize: 11,
    color: colors.textMuted,
  },
  locationsCard: {
    backgroundColor: colors.white,
    borderRadius: 18,
    padding: 18,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: colors.border,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.borderLight,
  },
  locationFlag: {
    fontSize: 20,
    marginRight: 12,
  },
  locationInfo: {
    flex: 1,
    marginRight: 12,
  },
  locationName: {
    fontFamily: 'Inter-SemiBold',
    fontSize: 14,
    color: colors.textPrimary,
  },
  locationCount: {
    fontFamily: 'Inter-Regular',
    fontSize: 12,
    color: colors.textMuted,
  },
  locationBarWrap: {
    width: 70,
    height: 6,
    backgroundColor: colors.lavender,
    borderRadius: 3,
    overflow: 'hidden',
  },
  locationBar: {
    height: '100%',
    backgroundColor: colors.primary,
    borderRadius: 3,
  },
  activityCard: {
    backgroundColor: colors.white,
    borderRadius: 18,
    padding: 18,
    borderWidth: 1,
    borderColor: colors.border,
  },
  activityRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.borderLight,
  },
  activityIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  activityInfo: {
    flex: 1,
  },
  activityName: {
    fontFamily: 'Inter-SemiBold',
    fontSize: 14,
    color: colors.textPrimary,
  },
  activityAction: {
    fontFamily: 'Inter-Regular',
    fontSize: 12,
    color: colors.textMuted,
  },
  activityTime: {
    fontFamily: 'Inter-Regular',
    fontSize: 12,
    color: colors.textMuted,
  },
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 40,
  },
  emptyText: {
    fontFamily: 'Inter-Regular',
    fontSize: 14,
    color: colors.textMuted,
    textAlign: 'center',
    paddingVertical: 12,
  },
});
