import { firebaseFirestore } from './firebase/firestore';
import { FIRESTORE_COLLECTIONS } from '../core/constants';
import { Subscription, SubscriptionPlan, SubscriptionTier, Order } from '../types/subscription';
import { where, orderBy } from 'firebase/firestore';

export const SUBSCRIPTION_PLANS: SubscriptionPlan[] = [
  {
    id: 'free',
    name: 'Free',
    tier: 'free',
    price: 0,
    priceFormatted: '₹0',
    currency: 'INR',
    interval: 'year',
    features: [
      'cards',
      'templates',
      'analytics',
      'qr',
    ],
    limits: {
      maxCards: 1,
      maxViews: 1000,
      maxStorage: 100,
      customDomain: false,
      analytics: 'basic',
      prioritySupport: false,
      removeBranding: false,
      nfcEnabled: false,
      leadManagement: false,
      exportLeads: false,
      customBranding: false,
    },
    active: true,
  },
  {
    id: 'pro',
    name: 'TapOne Pro',
    tier: 'pro',
    price: 200000,
    priceFormatted: '₹2,000',
    currency: 'INR',
    interval: 'year',
    features: [
      'cards',
      'templates',
      'analytics',
      'qr',
      'nfc',
      'priority_support',
      'remove_branding',
      'advanced_analytics',
      'lead_management',
      'lead_export',
      'custom_branding',
    ],
    limits: {
      maxCards: -1,
      maxViews: -1,
      maxStorage: 10240,
      customDomain: false,
      analytics: 'advanced',
      prioritySupport: true,
      removeBranding: true,
      nfcEnabled: true,
      leadManagement: true,
      exportLeads: true,
      customBranding: true,
    },
    active: true,
  },
];

export function getPlanById(planId: string): SubscriptionPlan | undefined {
  return SUBSCRIPTION_PLANS.find((p) => p.id === planId);
}

export function getFreePlan(): SubscriptionPlan {
  return SUBSCRIPTION_PLANS[0];
}

export function getProPlan(): SubscriptionPlan {
  return SUBSCRIPTION_PLANS[1];
}

export async function getUserSubscription(userId: string): Promise<Subscription | null> {
  return firebaseFirestore.getDocument<Subscription>(
    FIRESTORE_COLLECTIONS.SUBSCRIPTIONS,
    userId
  );
}

export async function createSubscription(
  userId: string,
  planId: string
): Promise<Subscription> {
  const plan = getPlanById(planId);
  if (!plan) throw new Error('Invalid plan');

  const now = new Date();
  const periodEnd = new Date(now);
  periodEnd.setFullYear(periodEnd.getFullYear() + 1);

  const subscription: Subscription = {
    id: userId,
    userId,
    planId: plan.id,
    tier: plan.tier,
    status: plan.tier === 'free' ? 'active' : 'inactive',
    currentPeriodStart: now.toISOString(),
    currentPeriodEnd: periodEnd.toISOString(),
    cancelAtPeriodEnd: false,
    createdAt: now.toISOString(),
    updatedAt: now.toISOString(),
  };

  await firebaseFirestore.setDocument(
    FIRESTORE_COLLECTIONS.SUBSCRIPTIONS,
    userId,
    subscription as unknown as Record<string, unknown>
  );

  return subscription;
}

export async function updateSubscription(
  userId: string,
  updates: Partial<Pick<Subscription, 'tier' | 'status' | 'cancelAtPeriodEnd' | 'razorpayCustomerId' | 'currentPeriodEnd'>>
): Promise<void> {
  await firebaseFirestore.updateDocument(
    FIRESTORE_COLLECTIONS.SUBSCRIPTIONS,
    userId,
    { ...updates, updatedAt: new Date().toISOString() } as Record<string, unknown>
  );
}

export async function cancelSubscription(userId: string): Promise<void> {
  await updateSubscription(userId, { cancelAtPeriodEnd: true });
}

export async function reactivateSubscription(userId: string): Promise<void> {
  await updateSubscription(userId, { cancelAtPeriodEnd: false });
}

export async function getUserOrders(userId: string): Promise<Order[]> {
  return firebaseFirestore.getDocuments<Order>(
    FIRESTORE_COLLECTIONS.ORDERS,
    [where('userId', '==', userId), orderBy('createdAt', 'desc')]
  );
}

export async function isSubscriptionActive(userId: string): Promise<boolean> {
  const subscription = await getUserSubscription(userId);
  if (!subscription) return false;
  if (subscription.status === 'canceled' || subscription.status === 'inactive' || subscription.status === 'expired') return false;
  if (new Date(subscription.currentPeriodEnd) < new Date()) return false;
  return true;
}

export async function getSubscriptionTier(userId: string): Promise<SubscriptionTier> {
  const subscription = await getUserSubscription(userId);
  if (!subscription || subscription.status === 'canceled' || subscription.status === 'inactive' || subscription.status === 'expired') {
    return 'free';
  }
  if (new Date(subscription.currentPeriodEnd) < new Date()) return 'free';
  return subscription.tier;
}

export async function getDaysUntilExpiry(userId: string): Promise<number> {
  const subscription = await getUserSubscription(userId);
  if (!subscription) return 0;
  const now = new Date();
  const expiry = new Date(subscription.currentPeriodEnd);
  const diff = expiry.getTime() - now.getTime();
  return Math.max(0, Math.ceil(diff / (1000 * 60 * 60 * 24)));
}

export async function isExpiringSoon(userId: string, days: number = 30): Promise<boolean> {
  const remaining = await getDaysUntilExpiry(userId);
  return remaining > 0 && remaining <= days;
}
