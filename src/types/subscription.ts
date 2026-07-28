export type SubscriptionTier = 'free' | 'pro';

export type SubscriptionStatus = 'active' | 'inactive' | 'past_due' | 'canceled' | 'expired';

export interface SubscriptionPlan {
  id: string;
  name: string;
  tier: SubscriptionTier;
  price: number;
  priceFormatted: string;
  currency: string;
  interval: 'year';
  features: string[];
  limits: PlanLimits;
  active: boolean;
}

export interface PlanLimits {
  maxCards: number;
  maxViews: number;
  maxStorage: number;
  customDomain: boolean;
  analytics: 'basic' | 'advanced';
  prioritySupport: boolean;
  removeBranding: boolean;
  nfcEnabled: boolean;
  leadManagement: boolean;
  exportLeads: boolean;
  customBranding: boolean;
}

export interface Subscription {
  id: string;
  userId: string;
  planId: string;
  tier: SubscriptionTier;
  status: SubscriptionStatus;
  currentPeriodStart: string;
  currentPeriodEnd: string;
  cancelAtPeriodEnd: boolean;
  razorpayCustomerId?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Payment {
  id: string;
  userId: string;
  orderId: string;
  razorpayPaymentId: string;
  razorpayOrderId: string;
  amount: number;
  currency: string;
  status: PaymentStatus;
  method?: string;
  refundId?: string;
  refundAmount?: number;
  invoiceId?: string;
  createdAt: string;
}

export type PaymentStatus = 'captured' | 'failed' | 'refunded' | 'pending';

export interface Order {
  id: string;
  userId: string;
  planId: string;
  razorpayOrderId: string;
  amount: number;
  currency: string;
  status: OrderStatus;
  paymentId?: string;
  invoiceId?: string;
  createdAt: string;
}

export type OrderStatus = 'created' | 'attempted' | 'captured' | 'failed';

export interface BillingHistory {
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

export interface PaymentLog {
  id: string;
  userId: string;
  orderId?: string;
  paymentId?: string;
  event: string;
  action: string;
  details: Record<string, unknown>;
  createdAt: string;
}

export interface Invoice {
  id: string;
  invoiceNumber: string;
  userId: string;
  orderId: string;
  paymentId: string;
  amount: number;
  currency: string;
  tax: number;
  total: number;
  status: 'paid' | 'pending' | 'failed' | 'refunded';
  description: string;
  billingPeriod: {
    start: string;
    end: string;
  };
  createdAt: string;
  pdfUrl?: string;
}

export interface Coupon {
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

export interface Referral {
  id: string;
  referrerUserId: string;
  referredUserId?: string;
  referralCode: string;
  status: 'pending' | 'completed' | 'expired';
  rewardDays?: number;
  createdAt: string;
  completedAt?: string;
}

export interface FeatureFlag {
  id: string;
  name: string;
  description: string;
  enabled: boolean;
  percentage: number;
  createdAt: string;
  updatedAt: string;
}

export interface SystemSetting {
  id: string;
  key: string;
  value: string;
  description: string;
  updatedAt: string;
}

export interface RazorpayOrderCreateParams {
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

export interface RazorpayPaymentVerifyParams {
  razorpayOrderId: string;
  razorpayPaymentId: string;
  razorpaySignature: string;
}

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

export interface RazorpayPayment {
  id: string;
  amount: number;
  currency: string;
  status: string;
  method?: string;
  order_id: string;
  created_at: number;
}

export interface SubscriptionCheckResult {
  active: boolean;
  tier: SubscriptionTier;
  daysRemaining: number;
  expiresAt: string | null;
}

export interface FeatureCheckResult {
  allowed: boolean;
  reason?: string;
  upgradeRequired?: SubscriptionTier;
  limit?: number;
  current?: number;
}
