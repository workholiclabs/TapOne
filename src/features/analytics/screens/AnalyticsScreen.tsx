import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { colors } from '../../../theme/colors';
import {
  dummyAnalyticsSummary,
  dummyChartData,
  dummyViewerDemographics,
} from '../../../data/analytics';
import { formatNumber } from '../../../utils/formatters';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

interface AnalyticsScreenProps {
  navigation: any;
}

const periods = ['7 Days', '30 Days', '90 Days', 'All Time'];

const locationFlags: Record<string, string> = {
  'United States': '\uD83C\uDDFA\uD83C\uDDF8',
  'United Kingdom': '\uD83C\uDDEC\uD83C\uDDE7',
  Germany: '\uD83C\uDDE9\uD83C\uDDEA',
  India: '\uD83C\uDDEE\uD83C\uDDF3',
  Canada: '\uD83C\uDDE8\uD83C\uDDE6',
  Australia: '\uD83C\uDDE6\uD83C\uDDFA',
  Other: '\uD83C\uDF10',
};

const recentActivity = [
  { id: '1', icon: 'eye-outline', name: 'Sarah K.', action: 'Viewed your card', time: '2 min ago', color: colors.primary },
  { id: '2', icon: 'bookmark-outline', name: 'Mike R.', action: 'Saved your contact', time: '15 min ago', color: colors.success },
  { id: '3', icon: 'share-outline', name: 'Lisa T.', action: 'Shared your card', time: '1 hr ago', color: '#6366F1' },
  { id: '4', icon: 'eye-outline', name: 'James B.', action: 'Viewed your card', time: '2 hrs ago', color: colors.primary },
  { id: '5', icon: 'people-outline', name: 'Anna W.', action: 'Visited from LinkedIn', time: '3 hrs ago', color: '#0A66C2' },
];

export const AnalyticsScreen: React.FC<AnalyticsScreenProps> = ({ navigation }) => {
  const [selectedPeriod, setSelectedPeriod] = useState('30 Days');

  const chartData = useMemo(() => {
    const last7 = dummyChartData.slice(-7);
    return last7.map((d) => ({
      day: new Date(d.date).toLocaleDateString('en', { weekday: 'short' }),
      views: d.views,
    }));
  }, [selectedPeriod]);

  const maxViews = useMemo(() => Math.max(...chartData.map((d) => d.views)), [chartData]);

  const stats = [
    {
      label: 'Views',
      value: formatNumber(dummyAnalyticsSummary.totalViews),
      trend: dummyAnalyticsSummary.viewsTrend,
      icon: 'eye-outline',
    },
    {
      label: 'Visitors',
      value: formatNumber(dummyAnalyticsSummary.totalScans),
      trend: dummyAnalyticsSummary.scansTrend,
      icon: 'people-outline',
    },
    {
      label: 'Saves',
      value: formatNumber(dummyAnalyticsSummary.totalSaves),
      trend: dummyAnalyticsSummary.savesTrend,
      icon: 'bookmark-outline',
    },
    {
      label: 'Shares',
      value: formatNumber(dummyAnalyticsSummary.totalShares),
      trend: dummyAnalyticsSummary.sharesTrend,
      icon: 'share-outline',
    },
  ];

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
              key={period}
              style={[styles.periodPill, selectedPeriod === period && styles.periodPillActive]}
              onPress={() => setSelectedPeriod(period)}
            >
              <Text style={[styles.periodText, selectedPeriod === period && styles.periodTextActive]}>
                {period}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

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
            <Text style={styles.chartPeriod}>{selectedPeriod}</Text>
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
          {dummyViewerDemographics.slice(0, 5).map((loc, index) => (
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
        </View>

        <View style={styles.activityCard}>
          <Text style={styles.sectionTitle}>Recent Activity</Text>
          {recentActivity.map((item) => (
            <View key={item.id} style={styles.activityRow}>
              <View style={[styles.activityIcon, { backgroundColor: `${item.color}18` }]}>
                <Ionicons name={item.icon as any} size={18} color={item.color} />
              </View>
              <View style={styles.activityInfo}>
                <Text style={styles.activityName}>{item.name}</Text>
                <Text style={styles.activityAction}>{item.action}</Text>
              </View>
              <Text style={styles.activityTime}>{item.time}</Text>
            </View>
          ))}
        </View>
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
});
