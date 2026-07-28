import React from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../../../theme/colors';
import { useAuth } from '../../../core/hooks/useAuth';
import { usePaymentHistory } from '../../../core/hooks/useSubscription';
import { formatPaymentAmount, getPaymentStatusColor, getPaymentStatusText } from '../../../services/paymentService';
import type { RootStackNavProp } from '../../../core/navigation/types';
import type { Payment } from '../../../types/subscription';

interface BillingHistoryScreenProps {
  navigation: RootStackNavProp<'BillingHistory'>;
}

export const BillingHistoryScreen: React.FC<BillingHistoryScreenProps> = ({ navigation }) => {
  const { user } = useAuth();
  const { data: payments, isLoading } = usePaymentHistory(user?.uid);

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
  };

  const renderItem = ({ item }: { item: Payment }) => (
    <View style={styles.paymentItem}>
      <View style={styles.paymentLeft}>
        <View style={styles.paymentIcon}>
          <Ionicons
            name={item.status === 'captured' ? 'checkmark-circle' : item.status === 'refunded' ? 'return-up-back' : 'close-circle'}
            size={24}
            color={getPaymentStatusColor(item.status)}
          />
        </View>
        <View style={styles.paymentInfo}>
          <Text style={styles.paymentTitle}>TapOne Pro - Yearly</Text>
          <Text style={styles.paymentDate}>{formatDate(item.createdAt)}</Text>
          {item.method && (
            <Text style={styles.paymentMethod}>{item.method.toUpperCase()}</Text>
          )}
        </View>
      </View>
      <View style={styles.paymentRight}>
        <Text style={styles.paymentAmount}>{formatPaymentAmount(item.amount)}</Text>
        <View style={[styles.statusBadge, { backgroundColor: getPaymentStatusColor(item.status) + '20' }]}>
          <Text style={[styles.statusText, { color: getPaymentStatusColor(item.status) }]}>
            {getPaymentStatusText(item.status)}
          </Text>
        </View>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()} activeOpacity={0.6}>
          <Ionicons name="arrow-back" size={22} color={colors.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Billing History</Text>
        <View style={styles.headerSpacer} />
      </View>

      {isLoading ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>Loading...</Text>
        </View>
      ) : !payments || payments.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Ionicons name="receipt-outline" size={48} color={colors.textMuted} />
          <Text style={styles.emptyTitle}>No payments yet</Text>
          <Text style={styles.emptyText}>Your payment history will appear here</Text>
        </View>
      ) : (
        <FlatList
          data={payments}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
        />
      )}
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
  listContent: { paddingHorizontal: 20, paddingBottom: 40, paddingTop: 16 },
  paymentItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: colors.white,
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: colors.border,
  },
  paymentLeft: { flexDirection: 'row', alignItems: 'center', gap: 12, flex: 1 },
  paymentIcon: { width: 40, height: 40, borderRadius: 20, backgroundColor: colors.lavender, alignItems: 'center', justifyContent: 'center' },
  paymentInfo: { flex: 1 },
  paymentTitle: { fontFamily: 'Inter-SemiBold', fontSize: 14, color: colors.textPrimary },
  paymentDate: { fontFamily: 'Inter-Regular', fontSize: 12, color: colors.textSecondary, marginTop: 2 },
  paymentMethod: { fontFamily: 'Inter-Medium', fontSize: 11, color: colors.textMuted, marginTop: 2 },
  paymentRight: { alignItems: 'flex-end', gap: 4 },
  paymentAmount: { fontFamily: 'Poppins-SemiBold', fontSize: 16, color: colors.textPrimary },
  statusBadge: { borderRadius: 6, paddingHorizontal: 8, paddingVertical: 2 },
  statusText: { fontFamily: 'Inter-SemiBold', fontSize: 11 },
  emptyContainer: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12 },
  emptyTitle: { fontFamily: 'Poppins-SemiBold', fontSize: 18, color: colors.textPrimary },
  emptyText: { fontFamily: 'Inter-Regular', fontSize: 14, color: colors.textSecondary },
});
