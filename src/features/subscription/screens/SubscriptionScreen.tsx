import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../../../theme/colors';
import { useAuth } from '../../../core/hooks/useAuth';
import { useSubscription } from '../../../core/hooks/useSubscription';
import { useSubscriptionStore } from '../../../store/subscriptionStore';
import { formatPaymentAmount } from '../../../services/paymentService';
import { RAZORPAY_CONFIG } from '../../../core/constants';
import type { RootStackNavProp } from '../../../core/navigation/types';

interface SubscriptionScreenProps {
  navigation: RootStackNavProp<'Subscription'>;
}

export const SubscriptionScreen: React.FC<SubscriptionScreenProps> = ({ navigation }) => {
  const { user } = useAuth();
  const { data: subscription } = useSubscription(user?.uid);
  const { getCurrentPlan, daysRemaining, isActive } = useSubscriptionStore();
  const plan = getCurrentPlan();
  const isPro = isActive();
  const remaining = daysRemaining();

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()} activeOpacity={0.6}>
          <Ionicons name="arrow-back" size={22} color={colors.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Subscription</Text>
        <View style={styles.headerSpacer} />
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={[styles.planCard, isPro && styles.proPlanCard]}>
          <View style={styles.planBadge}>
            <Text style={[styles.planBadgeText, isPro && styles.proBadgeText]}>
              {isPro ? 'PRO' : 'FREE'}
            </Text>
          </View>
          <Text style={styles.planName}>{plan.name}</Text>
          {isPro ? (
            <>
              <Text style={styles.planPrice}>{formatPaymentAmount(RAZORPAY_CONFIG.amount)}</Text>
              <Text style={styles.planPeriod}>/year</Text>
              <Text style={styles.expiryText}>
                {remaining > 0 ? `Expires in ${remaining} days` : 'Expired'}
              </Text>
            </>
          ) : (
            <Text style={styles.planPrice}>₹0</Text>
          )}
        </View>

        <Text style={styles.sectionTitle}>Current Features</Text>
        <View style={styles.featuresCard}>
          {[
            { icon: 'card-outline', label: 'Cards', value: plan.limits.maxCards === -1 ? 'Unlimited' : `${plan.limits.maxCards} card` },
            { icon: 'qr-code-outline', label: 'QR Codes', value: isPro ? 'Unlimited' : 'Basic' },
            { icon: 'radio-outline', label: 'NFC', value: plan.limits.nfcEnabled ? 'Enabled' : 'Disabled' },
            { icon: 'bar-chart-outline', label: 'Analytics', value: plan.limits.analytics === 'advanced' ? 'Advanced' : 'Basic' },
            { icon: 'people-outline', label: 'Lead Management', value: plan.limits.leadManagement ? 'Enabled' : 'Disabled' },
            { icon: 'download-outline', label: 'Export Leads', value: plan.limits.exportLeads ? 'Enabled' : 'Disabled' },
          ].map((feature, index) => (
            <View key={index} style={[styles.featureRow, index < 5 && styles.featureBorder]}>
              <Ionicons name={feature.icon as any} size={20} color={colors.primary} />
              <Text style={styles.featureLabel}>{feature.label}</Text>
              <Text style={styles.featureValue}>{feature.value}</Text>
            </View>
          ))}
        </View>

        {!isPro && (
          <TouchableOpacity
            style={styles.upgradeButton}
            onPress={() => navigation.navigate('Pricing')}
            activeOpacity={0.8}
          >
            <Text style={styles.upgradeButtonText}>Upgrade to Pro</Text>
          </TouchableOpacity>
        )}

        {isPro && (
          <>
            <TouchableOpacity
              style={styles.manageButton}
              onPress={() => navigation.navigate('ManageSubscription')}
              activeOpacity={0.8}
            >
              <Text style={styles.manageButtonText}>Manage Subscription</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.billingButton}
              onPress={() => navigation.navigate('BillingHistory')}
              activeOpacity={0.8}
            >
              <Text style={styles.billingButtonText}>Billing History</Text>
            </TouchableOpacity>
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  backButton: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: colors.lavender,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: { fontFamily: 'Poppins-SemiBold', fontSize: 18, color: colors.textPrimary },
  headerSpacer: { width: 38 },
  scrollContent: { paddingHorizontal: 20, paddingBottom: 40 },
  planCard: {
    backgroundColor: colors.white,
    borderRadius: 20,
    padding: 24,
    marginTop: 20,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
  },
  proPlanCard: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  planBadge: {
    backgroundColor: colors.borderLight,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 4,
    marginBottom: 12,
  },
  proBadgeText: { fontFamily: 'Inter-Bold', fontSize: 12, color: colors.white },
  planBadgeText: { fontFamily: 'Inter-Bold', fontSize: 12, color: colors.textMuted },
  planName: { fontFamily: 'Poppins-Bold', fontSize: 24, color: colors.textPrimary, marginBottom: 8 },
  planPrice: { fontFamily: 'Poppins-Bold', fontSize: 32, color: colors.primary },
  planPeriod: { fontFamily: 'Inter-Regular', fontSize: 14, color: colors.textSecondary, marginTop: 4 },
  expiryText: { fontFamily: 'Inter-Medium', fontSize: 13, color: 'rgba(255,255,255,0.8)', marginTop: 8 },
  sectionTitle: { fontFamily: 'Poppins-SemiBold', fontSize: 16, color: colors.textPrimary, marginTop: 24, marginBottom: 12 },
  featuresCard: {
    backgroundColor: colors.white,
    borderRadius: 16,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.border,
  },
  featureRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 14,
    gap: 12,
  },
  featureBorder: { borderBottomWidth: 1, borderBottomColor: colors.borderLight },
  featureLabel: { flex: 1, fontFamily: 'Inter-Medium', fontSize: 14, color: colors.textPrimary },
  featureValue: { fontFamily: 'Inter-SemiBold', fontSize: 13, color: colors.textSecondary },
  upgradeButton: {
    backgroundColor: colors.primary,
    borderRadius: 16,
    paddingVertical: 16,
    alignItems: 'center',
    marginTop: 24,
  },
  upgradeButtonText: { fontFamily: 'Poppins-SemiBold', fontSize: 16, color: colors.white },
  manageButton: {
    backgroundColor: colors.white,
    borderRadius: 16,
    paddingVertical: 16,
    alignItems: 'center',
    marginTop: 24,
    borderWidth: 1,
    borderColor: colors.primary,
  },
  manageButtonText: { fontFamily: 'Poppins-SemiBold', fontSize: 16, color: colors.primary },
  billingButton: {
    backgroundColor: colors.white,
    borderRadius: 16,
    paddingVertical: 16,
    alignItems: 'center',
    marginTop: 12,
    borderWidth: 1,
    borderColor: colors.border,
  },
  billingButtonText: { fontFamily: 'Inter-SemiBold', fontSize: 14, color: colors.textPrimary },
});
