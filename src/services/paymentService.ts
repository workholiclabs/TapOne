import { firebaseFirestore } from './firebase/firestore';
import { FIRESTORE_COLLECTIONS } from '../core/constants';
import { Order, BillingHistory, Invoice, Payment } from '../types/subscription';
import { where, orderBy } from 'firebase/firestore';

export interface RazorpayOrderResult {
  orderId: string;
  amount: number;
  currency: string;
}

export async function createRazorpayOrder(
  userId: string,
  planId: string,
  couponCode?: string
): Promise<RazorpayOrderResult> {
  const { httpsCallable } = await import('firebase/functions');
  const { getFunctions } = await import('firebase/functions');
  const functions = getFunctions();
  const createOrder = httpsCallable(functions, 'createRazorpayOrder');

  const result = await createOrder({ userId, planId, couponCode });
  return result.data as RazorpayOrderResult;
}

export async function verifyRazorpayPayment(params: {
  razorpayOrderId: string;
  razorpayPaymentId: string;
  razorpaySignature: string;
}): Promise<{ success: boolean; subscriptionId?: string; error?: string }> {
  const { httpsCallable } = await import('firebase/functions');
  const { getFunctions } = await import('firebase/functions');
  const functions = getFunctions();
  const verifyPayment = httpsCallable(functions, 'verifyRazorpayPayment');

  const result = await verifyPayment(params);
  return result.data as { success: boolean; subscriptionId?: string; error?: string };
}

export async function getPaymentHistory(userId: string): Promise<Payment[]> {
  return firebaseFirestore.getDocuments<Payment>(
    FIRESTORE_COLLECTIONS.PAYMENTS,
    [where('userId', '==', userId), orderBy('createdAt', 'desc')]
  );
}

export async function getInvoices(userId: string): Promise<Invoice[]> {
  return firebaseFirestore.getDocuments<Invoice>(
    FIRESTORE_COLLECTIONS.BILLING_HISTORY,
    [where('userId', '==', userId), orderBy('createdAt', 'desc')]
  );
}

export async function getBillingHistory(userId: string): Promise<BillingHistory[]> {
  return firebaseFirestore.getDocuments<BillingHistory>(
    FIRESTORE_COLLECTIONS.BILLING_HISTORY,
    [where('userId', '==', userId), orderBy('createdAt', 'desc')]
  );
}

export async function requestRefund(
  orderId: string,
  reason: string
): Promise<{ success: boolean; error?: string }> {
  const { httpsCallable } = await import('firebase/functions');
  const { getFunctions } = await import('firebase/functions');
  const functions = getFunctions();
  const requestRefundFn = httpsCallable(functions, 'requestRefund');

  const result = await requestRefundFn({ orderId, reason });
  return result.data as { success: boolean; error?: string };
}

export function generateInvoiceNumber(): string {
  const now = new Date();
  const date = now.toISOString().slice(0, 10).replace(/-/g, '');
  const random = Math.floor(1000 + Math.random() * 9000);
  return `INV-${date}-${random}`;
}

export function formatPaymentAmount(amountInPaise: number, currency: string = 'INR'): string {
  const amount = amountInPaise / 100;
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency,
    maximumFractionDigits: 0,
  }).format(amount);
}

export function getPaymentStatusColor(status: string): string {
  switch (status) {
    case 'captured':
    case 'paid':
      return '#10B981';
    case 'pending':
      return '#F59E0B';
    case 'failed':
      return '#EF4444';
    case 'refunded':
      return '#8B5CF6';
    default:
      return '#6B7280';
  }
}

export function getPaymentStatusText(status: string): string {
  switch (status) {
    case 'captured':
    case 'paid':
      return 'Paid';
    case 'pending':
      return 'Pending';
    case 'failed':
      return 'Failed';
    case 'refunded':
      return 'Refunded';
    default:
      return 'Unknown';
  }
}
