import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../../../theme/colors';
import { useAuth } from '../../../core/hooks/useAuth';
import { useSubscription, useCancelSubscription, useReactivateSubscription } from '../../../core/hooks/useSubscription';
import { useSubscriptionStore } from '../../../store/subscriptionStore';
import { formatPaymentAmount } from '../../../services/paymentService';
import { RAZORPAY_CONFIG } from '../../../core/constants';
import type { RootStackNavProp } from '../../../core/navigation/types';

interface ManageSubscriptionScreenProps {
  navigation: RootStackNavProp<'ManageSubscription'>;
}

export const ManageSubscriptionScreen: React.FC<ManageSubscriptionScreenProps> = ({ navigation }) => {
  const { user } = useAuth();
  const { data: subscription } = useSubscription(user?.uid);
  const cancelMutation = useCancelSubscription(user?.uid);
  const reactivateMutation = useReactivateSubscription(user?.uid);
  const { daysRemaining, isActive } = useSubscriptionStore();
  const isPro = isActive();
  const remaining = daysRemaining();

  const handleCancel = () => {
    Alert.alert(
      'Cancel Subscription',
      'Your subscription will remain active until the end of the billing period. You will be downgraded to Free after that.',
      [
        { text: 'Keep Pro', style: 'cancel' },
        {
          text: 'Cancel',
          style: 'destructive',
          onPress: () => cancelMutation.mutate(),
        },
      ]
    );
  };

  const handleReactivate = () => {
    reactivateMutation.mutate();
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()} activeOpacity={0.6}>
          <Ionicons name="arrow-back" size={22} color={colors.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Manage Subscription</Text>
        <View style={styles.headerSpacer} />
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={styles.statusCard}>
          <View style={styles.statusRow}>
            <Text style={styles.statusLabel}>Status</Text>
            <View style={[styles.statusBadge, isPro ? styles.activeBadge : styles.inactiveBadge]}>
              <Text style={[styles.statusText, isPro ? styles.activeText : styles.inactiveText]}>
                {isPro ? 'Active' : 'Inactive'}
              </Text>
            </View>
          </View>
          {isPro && (
            <>
              <View style={styles.statusRow}>
                <Text style={styles.statusLabel}>Plan</Text>
                <Text style={styles.statusValue}>TapOne Pro</Text>
              </View>
              <View style={styles.statusRow}>
                <Text style={styles.statusLabel}>Price</Text>
                <Text style={styles.statusValue}>{formatPaymentAmount(RAZORPAY_CONFIG.amount)}/year</Text>
              </View>
              <View style={styles.statusRow}>
                <Text style={styles.statusLabel}>Days Remaining</Text>
                <Text style={styles.statusValue}>{remaining} days</Text>
              </View>
              {subscription?.cancelAtPeriodEnd && (
                <View style={styles.warningBox}>
                  <Ionicons name="warning-outline" size={18} color={colors.warning} />
                  <Text style={styles.warningText}>Your subscription will be canceled at the end of the billing period.</Text>
                </View>
              )}
            </>
          )}
        </View>

        {isPro && !subscription?.cancelAtPeriodEnd && (
          <TouchableOpacity style={styles.cancelButton} onPress={handleCancel} activeOpacity={0.8}>
            <Text style={styles.cancelButtonText}>Cancel Subscription</Text>
          </TouchableOpacity>
        )}

        {subscription?.cancelAtPeriodEnd && (
          <TouchableOpacity style={styles.reactivateButton} onPress={handleReactivate} activeOpacity={0.8}>
            <Text style={styles.reactivateButtonText}>Reactivate Subscription</Text>
          </TouchableOpacity>
        )}

        <TouchableOpacity
          style={styles.billingButton}
          onPress={() => navigation.navigate('BillingHistory')}
          activeOpacity={0.8}
        >
          <Text style={styles.billingButtonText}>View Billing History</Text>
        </TouchableOpacity>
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
  statusCard: {
    backgroundColor: colors.white,
    borderRadius: 16,
    padding: 20,
    marginTop: 20,
    borderWidth: 1,
    borderColor: colors.border,
  },
  statusRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.borderLight,
  },
  statusLabel: { fontFamily: 'Inter-Medium', fontSize: 14, color: colors.textSecondary },
  statusValue: { fontFamily: 'Inter-SemiBold', fontSize: 14, color: colors.textPrimary },
  statusBadge: { borderRadius: 8, paddingHorizontal: 12, paddingVertical: 4 },
  activeBadge: { backgroundColor: '#DCFCE7' },
  inactiveBadge: { backgroundColor: '#FEE2E2' },
  statusText: { fontFamily: 'Inter-SemiBold', fontSize: 12 },
  activeText: { color: '#16A34A' },
  inactiveText: { color: '#DC2626' },
  warningBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#FEF3C7',
    borderRadius: 8,
    padding: 12,
    marginTop: 12,
  },
  warningText: { fontFamily: 'Inter-Medium', fontSize: 13, color: '#92400E', flex: 1 },
  cancelButton: {
    backgroundColor: colors.white,
    borderRadius: 16,
    paddingVertical: 16,
    alignItems: 'center',
    marginTop: 24,
    borderWidth: 1,
    borderColor: colors.error,
  },
  cancelButtonText: { fontFamily: 'Poppins-SemiBold', fontSize: 16, color: colors.error },
  reactivateButton: {
    backgroundColor: colors.primary,
    borderRadius: 16,
    paddingVertical: 16,
    alignItems: 'center',
    marginTop: 24,
  },
  reactivateButtonText: { fontFamily: 'Poppins-SemiBold', fontSize: 16, color: colors.white },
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
