import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../../../theme/colors';
import { useAuth } from '../../../core/hooks/useAuth';
import { createRazorpayOrder, verifyRazorpayPayment } from '../../../services/paymentService';
import { SUBSCRIPTION_PLANS } from '../../../services/subscriptionService';
import { RAZORPAY_CONFIG } from '../../../core/constants';
import type { RootStackNavProp } from '../../../core/navigation/types';

interface PricingScreenProps {
  navigation: RootStackNavProp<'Pricing'>;
}

export const PricingScreen: React.FC<PricingScreenProps> = ({ navigation }) => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const proPlan = SUBSCRIPTION_PLANS.find((p) => p.id === 'pro');

  const handleUpgrade = async () => {
    if (!user?.uid) {
      Alert.alert('Error', 'Please sign in to upgrade');
      return;
    }

    setLoading(true);
    try {
      const order = await createRazorpayOrder(user.uid, 'pro');

      const RazorpayCheckout = (await import('react-native-razorpay')).default;
      const options = {
        key: RAZORPAY_CONFIG.keyId,
        amount: order.amount,
        currency: order.currency,
        name: 'TapOne',
        description: 'TapOne Pro - Yearly Subscription',
        order_id: order.orderId,
        prefill: {
          email: user.email || '',
          contact: user.phoneNumber || '',
        },
        theme: {
          color: colors.primary,
        },
      };

      const result = await RazorpayCheckout.open(options);

      const verification = await verifyRazorpayPayment({
        razorpayOrderId: result.razorpay_order_id,
        razorpayPaymentId: result.razorpay_payment_id,
        razorpaySignature: result.razorpay_signature,
      });

      if (verification.success) {
        Alert.alert('Success', 'Welcome to TapOne Pro!', [
          { text: 'OK', onPress: () => navigation.goBack() },
        ]);
      }
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Payment failed';
      if (message !== 'User Cancelled') {
        Alert.alert('Payment Failed', message);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()} activeOpacity={0.6}>
          <Ionicons name="arrow-back" size={22} color={colors.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Pricing</Text>
        <View style={styles.headerSpacer} />
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <Text style={styles.title}>Upgrade to Pro</Text>
        <Text style={styles.subtitle}>Unlock all premium features</Text>

        <View style={styles.freeCard}>
          <Text style={styles.planName}>Free</Text>
          <Text style={styles.planPrice}>₹0</Text>
          <Text style={styles.planPeriod}>forever</Text>
          <View style={styles.featuresList}>
            {['1 Digital Card', 'Basic QR', 'Basic Analytics', 'Share Card'].map((feature, i) => (
              <View key={i} style={styles.featureItem}>
                <Ionicons name="checkmark-circle" size={16} color={colors.success} />
                <Text style={styles.featureText}>{feature}</Text>
              </View>
            ))}
          </View>
        </View>

        <View style={styles.proCard}>
          <View style={styles.proBadge}>
            <Text style={styles.proBadgeText}>RECOMMENDED</Text>
          </View>
          <Text style={styles.planName}>TapOne Pro</Text>
          <Text style={styles.planPrice}>₹2,000</Text>
          <Text style={styles.planPeriod}>/year</Text>
          <View style={styles.featuresList}>
            {[
              'Unlimited Cards',
              'Premium Templates',
              'Advanced Analytics',
              'Unlimited QR',
              'NFC Support',
              'Lead Management',
              'Export Leads',
              'Custom Branding',
              'Priority Support',
            ].map((feature, i) => (
              <View key={i} style={styles.featureItem}>
                <Ionicons name="checkmark-circle" size={16} color={colors.white} />
                <Text style={[styles.featureText, styles.proFeatureText]}>{feature}</Text>
              </View>
            ))}
          </View>
        </View>

        <TouchableOpacity
          style={[styles.upgradeButton, loading && styles.upgradeButtonDisabled]}
          onPress={handleUpgrade}
          disabled={loading}
          activeOpacity={0.8}
        >
          {loading ? (
            <ActivityIndicator color={colors.white} />
          ) : (
            <Text style={styles.upgradeButtonText}>Upgrade Now — ₹2,000/year</Text>
          )}
        </TouchableOpacity>

        <Text style={styles.disclaimer}>
          One-time yearly payment. No auto-renewal. Cancel anytime. Razorpay secure payment.
        </Text>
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
  title: { fontFamily: 'Poppins-Bold', fontSize: 28, color: colors.textPrimary, textAlign: 'center', marginTop: 24 },
  subtitle: { fontFamily: 'Inter-Regular', fontSize: 15, color: colors.textSecondary, textAlign: 'center', marginTop: 8, marginBottom: 24 },
  freeCard: {
    backgroundColor: colors.white,
    borderRadius: 16,
    padding: 24,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: 16,
  },
  proCard: {
    backgroundColor: colors.primary,
    borderRadius: 16,
    padding: 24,
    marginBottom: 16,
    position: 'relative',
  },
  proBadge: {
    position: 'absolute',
    top: -10,
    right: 16,
    backgroundColor: colors.warning,
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  proBadgeText: { fontFamily: 'Inter-Bold', fontSize: 10, color: colors.white },
  planName: { fontFamily: 'Poppins-SemiBold', fontSize: 20, color: colors.textPrimary, marginBottom: 8 },
  planPrice: { fontFamily: 'Poppins-Bold', fontSize: 36, color: colors.primary },
  planPeriod: { fontFamily: 'Inter-Regular', fontSize: 14, color: colors.textSecondary, marginBottom: 16 },
  featuresList: { gap: 10 },
  featureItem: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  featureText: { fontFamily: 'Inter-Medium', fontSize: 14, color: colors.textPrimary },
  proFeatureText: { color: colors.white },
  upgradeButton: {
    backgroundColor: colors.primary,
    borderRadius: 16,
    paddingVertical: 18,
    alignItems: 'center',
    marginTop: 8,
  },
  upgradeButtonDisabled: { opacity: 0.7 },
  upgradeButtonText: { fontFamily: 'Poppins-SemiBold', fontSize: 16, color: colors.white },
  disclaimer: { fontFamily: 'Inter-Regular', fontSize: 12, color: colors.textMuted, textAlign: 'center', marginTop: 16 },
});
