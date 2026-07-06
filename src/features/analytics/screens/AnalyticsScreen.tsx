import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../../../theme/colors';
import { typography } from '../../../theme/typography';
import { formatNumber } from '../../../utils/formatters';
import { dummyAnalyticsSummary, dummyViewerDemographics } from '../../../data/analytics';

export const AnalyticsScreen: React.FC = () => {
  const [selectedPeriod, setSelectedPeriod] = useState('Last 30 Days');
  const [showPeriodPicker, setShowPeriodPicker] = useState(false);

  const periods = ['Last 7 Days', 'Last 30 Days', 'Last 90 Days', 'Last Year'];

  const stats = [
    { label: 'Total Views', value: 1234, change: '+18.5%', isPositive: true },
    { label: 'Total Saves', value: 256, change: '+22.4%', isPositive: true },
    { label: 'Profile Clicks', value: 842, change: '+16.2%', isPositive: true },
    { label: 'QR Scans', value: 312, change: '+13.3%', isPositive: true },
  ];

  const topLocations = [
    { name: 'Mumbai, India', percentage: 45 },
    { name: 'Bangalore, India', percentage: 28 },
    { name: 'New Delhi, India', percentage: 15 },
  ];

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <Text style={styles.title}>Analytics</Text>
          <TouchableOpacity style={styles.filterButton}>
            <Ionicons name="filter-outline" size={20} color={colors.textPrimary} />
          </TouchableOpacity>
        </View>

        <TouchableOpacity
          style={styles.periodSelector}
          onPress={() => setShowPeriodPicker(!showPeriodPicker)}
        >
          <Text style={styles.periodText}>{selectedPeriod}</Text>
          <Ionicons
            name={showPeriodPicker ? 'chevron-up' : 'chevron-down'}
            size={18}
            color={colors.textPrimary}
          />
        </TouchableOpacity>

        {showPeriodPicker && (
          <View style={styles.periodPicker}>
            {periods.map((period) => (
              <TouchableOpacity
                key={period}
                style={[
                  styles.periodOption,
                  selectedPeriod === period && styles.periodOptionActive,
                ]}
                onPress={() => {
                  setSelectedPeriod(period);
                  setShowPeriodPicker(false);
                }}
              >
                <Text
                  style={[
                    styles.periodOptionText,
                    selectedPeriod === period && styles.periodOptionTextActive,
                  ]}
                >
                  {period}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        )}

        <View style={styles.statsGrid}>
          {stats.map((stat, index) => (
            <View key={index} style={styles.statCard}>
              <Text style={styles.statLabel}>{stat.label}</Text>
              <Text style={styles.statValue}>{formatNumber(stat.value)}</Text>
              <View style={styles.changeRow}>
                <Ionicons
                  name={stat.isPositive ? 'trending-up' : 'trending-down'}
                  size={14}
                  color={stat.isPositive ? colors.success : colors.error}
                />
                <Text
                  style={[
                    styles.changeText,
                    { color: stat.isPositive ? colors.success : colors.error },
                  ]}
                >
                  {stat.change}
                </Text>
              </View>
            </View>
          ))}
        </View>

        <View style={styles.chartSection}>
          <View style={styles.chartHeader}>
            <Text style={styles.sectionTitle}>Views Over Time</Text>
            <View style={styles.chartBadge}>
              <Text style={styles.chartBadgeText}>May 18</Text>
              <Text style={styles.chartBadgeValue}>86 Views</Text>
            </View>
          </View>
          <View style={styles.chartPlaceholder}>
            <View style={styles.chartBars}>
              {[40, 65, 45, 80, 55, 70, 90, 60, 75, 85, 50, 95].map((height, i) => (
                <View
                  key={i}
                  style={[
                    styles.chartBar,
                    { height: `${height}%` },
                    i === 11 && styles.chartBarActive,
                  ]}
                />
              ))}
            </View>
            <View style={styles.chartLabels}>
              {['Apr 20', 'Apr 27', 'May 04', 'May 11', 'May 18'].map((label, i) => (
                <Text key={i} style={styles.chartLabel}>{label}</Text>
              ))}
            </View>
          </View>
        </View>

        <View style={styles.locationsSection}>
          <Text style={styles.sectionTitle}>Top Locations</Text>
          {topLocations.map((location, index) => (
            <View key={index} style={styles.locationItem}>
              <Text style={styles.locationName}>{location.name}</Text>
              <View style={styles.locationBar}>
                <View
                  style={[
                    styles.locationFill,
                    { width: `${location.percentage}%` },
                  ]}
                />
              </View>
              <Text style={styles.locationPercentage}>{location.percentage}%</Text>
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
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 8,
    marginBottom: 16,
  },
  title: {
    fontFamily: 'Poppins-SemiBold',
    fontSize: 22,
    color: colors.textPrimary,
  },
  filterButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.border,
  },
  periodSelector: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.white,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: 16,
  },
  periodText: {
    fontFamily: 'Inter-Medium',
    fontSize: 14,
    color: colors.textPrimary,
  },
  periodPicker: {
    backgroundColor: colors.white,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: 16,
    overflow: 'hidden',
  },
  periodOption: {
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.borderLight,
  },
  periodOptionActive: {
    backgroundColor: colors.lavender,
  },
  periodOptionText: {
    fontFamily: 'Inter-Regular',
    fontSize: 14,
    color: colors.textPrimary,
  },
  periodOptionTextActive: {
    color: colors.primary,
    fontWeight: '600',
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginBottom: 24,
  },
  statCard: {
    width: '47%',
    backgroundColor: colors.white,
    borderRadius: 12,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
  },
  statLabel: {
    fontFamily: 'Inter-Regular',
    fontSize: 12,
    color: colors.textSecondary,
    marginBottom: 4,
  },
  statValue: {
    fontFamily: 'Poppins-Bold',
    fontSize: 22,
    color: colors.textPrimary,
    marginBottom: 4,
  },
  changeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  changeText: {
    fontFamily: 'Inter-Medium',
    fontSize: 12,
  },
  chartSection: {
    marginBottom: 24,
  },
  chartHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  sectionTitle: {
    fontFamily: 'Poppins-SemiBold',
    fontSize: 16,
    color: colors.textPrimary,
  },
  chartBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.lavender,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    gap: 6,
  },
  chartBadgeText: {
    fontFamily: 'Inter-Regular',
    fontSize: 11,
    color: colors.textSecondary,
  },
  chartBadgeValue: {
    fontFamily: 'Inter-SemiBold',
    fontSize: 11,
    color: colors.primary,
  },
  chartPlaceholder: {
    backgroundColor: colors.white,
    borderRadius: 12,
    padding: 16,
    height: 200,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
  },
  chartBars: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    flex: 1,
    paddingBottom: 8,
  },
  chartBar: {
    width: 16,
    backgroundColor: colors.lavender,
    borderRadius: 4,
  },
  chartBarActive: {
    backgroundColor: colors.primary,
  },
  chartLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    borderTopWidth: 1,
    borderTopColor: colors.borderLight,
    paddingTop: 8,
  },
  chartLabel: {
    fontFamily: 'Inter-Regular',
    fontSize: 10,
    color: colors.textMuted,
  },
  locationsSection: {
    marginBottom: 24,
  },
  locationItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  locationName: {
    fontFamily: 'Inter-Regular',
    fontSize: 13,
    color: colors.textPrimary,
    width: 120,
  },
  locationBar: {
    flex: 1,
    height: 8,
    backgroundColor: colors.lavender,
    borderRadius: 4,
    marginHorizontal: 12,
    overflow: 'hidden',
  },
  locationFill: {
    height: '100%',
    backgroundColor: colors.primary,
    borderRadius: 4,
  },
  locationPercentage: {
    fontFamily: 'Inter-Medium',
    fontSize: 13,
    color: colors.textSecondary,
    width: 40,
    textAlign: 'right',
  },
});
