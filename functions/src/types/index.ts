import * as FirebaseFirestore from 'firebase-admin/firestore';

// ============================================================
// RAZORPAY API TYPES
// ============================================================

export interface RazorpayOrderParams {
  amount: number;
  currency: string;
  receipt: string;
  notes?: Record<string, string>;
}

export interface RazorpayOrder {
  id: string;
  amount: number;
  currency: string;
  receipt: string;
  status: string;
  notes?: Record<string, string>;
  created_at: number;
}

export interface RazorpayPayment {
  id: string;
  amount: number;
  currency: string;
  status: string;
  method?: string;
  order_id: string;
  created_at: number;
  description?: string;
  email?: string;
  contact?: string;
}

export interface RazorpayRefund {
  id: string;
  amount: number;
  status: string;
  payment_id: string;
  created_at: number;
}

// ============================================================
// WEBHOOK TYPES
// ============================================================

export interface WebhookEvent {
  id: string;
  entity: string;
  event: string;
  created_at: number;
  payload: {
    payment?: { entity: RazorpayPayment };
    order?: { entity: RazorpayOrder };
  };
}

// ============================================================
// FIRESTORE DOCUMENT TYPES
// ============================================================

export interface SubscriptionDoc {
  id: string;
  userId: string;
  planId: string;
  tier: 'free' | 'pro';
  status: 'active' | 'inactive' | 'past_due' | 'canceled' | 'expired';
  currentPeriodStart: string;
  currentPeriodEnd: string;
  cancelAtPeriodEnd: boolean;
  razorpayCustomerId?: string;
  paymentId?: string;
  orderId?: string;
  invoiceNumber?: string;
  createdAt: string;
  updatedAt: string;
  renewedAt?: string;
}

export interface OrderDoc {
  id: string;
  userId: string;
  planId: string;
  razorpayOrderId: string;
  amount: number;
  currency: string;
  status: 'created' | 'attempted' | 'captured' | 'failed' | 'refunded';
  paymentId?: string;
  couponCode?: string;
  createdAt: string;
  updatedAt: string;
}

export interface PaymentDoc {
  id: string;
  userId: string;
  orderId: string;
  razorpayPaymentId: string;
  razorpayOrderId: string;
  amount: number;
  currency: string;
  status: 'captured' | 'failed' | 'refunded' | 'pending';
  method?: string;
  refundId?: string;
  refundAmount?: number;
  createdAt: string;
}

export interface BillingHistoryDoc {
  id: string;
  userId: string;
  orderId: string;
  paymentId: string;
  amount: number;
  currency: string;
  status: 'paid' | 'failed' | 'refunded';
  description: string;
  invoiceNumber: string;
  invoiceUrl?: string;
  createdAt: string;
}

export interface PaymentLogDoc {
  eventId: string;
  event: string;
  payload: unknown;
  createdAt: FirebaseFirestore.FieldValue;
  processedAt: FirebaseFirestore.FieldValue;
}

export interface NotificationDoc {
  userId: string;
  title: string;
  body: string;
  type: string;
  data?: Record<string, string>;
  read: boolean;
  createdAt: FirebaseFirestore.FieldValue;
}

export interface CouponDoc {
  id: string;
  code: string;
  description: string;
  discountType: 'percentage' | 'fixed';
  discountValue: number;
  maxUses: number;
  usedCount: number;
  validFrom: string;
  validUntil: string;
  active: boolean;
  applicablePlans: string[];
  createdAt: string;
}

export interface UserDoc {
  uid: string;
  email: string;
  displayName: string;
  subscription: 'free' | 'pro';
  createdAt: string;
}

// ============================================================
// CLOUD FUNCTION INPUT/OUTPUT TYPES
// ============================================================

export interface CreateOrderInput {
  planId: string;
  couponCode?: string;
}

export interface CreateOrderOutput {
  orderId: string;
  amount: number;
  currency: string;
}

export interface VerifyPaymentInput {
  razorpayOrderId: string;
  razorpayPaymentId: string;
  razorpaySignature: string;
}

export interface VerifyPaymentOutput {
  success: boolean;
  subscriptionId: string;
}

export interface RenewSubscriptionInput {
  planId?: string;
  couponCode?: string;
}

export interface RefundPaymentInput {
  orderId: string;
  reason: string;
}

export interface RefundPaymentOutput {
  success: boolean;
  refundId: string;
}

export interface SyncSubscriptionInput {
  razorpayOrderId?: string;
}

export interface GenerateInvoiceInput {
  paymentId: string;
}

export interface GenerateInvoiceOutput {
  invoiceNumber: string;
  invoiceUrl?: string;
}

// ============================================================
// ADMIN API TYPES
// ============================================================

export interface RevenueStats {
  today: number;
  thisMonth: number;
  thisYear: number;
  total: number;
}

export interface PaymentStats {
  total: number;
  captured: number;
  failed: number;
  refunded: number;
  totalRefundAmount: number;
}

export interface SubscriptionStats {
  total: number;
  active: number;
  expired: number;
  canceled: number;
  expiringIn7Days: number;
  expiringIn30Days: number;
}
