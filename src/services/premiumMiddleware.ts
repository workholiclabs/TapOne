import { SubscriptionCheckResult, SubscriptionTier } from '../types/subscription';
import { getUserSubscription, getDaysUntilExpiry } from './subscriptionService';

export async function checkSubscription(userId: string): Promise<SubscriptionCheckResult> {
  const subscription = await getUserSubscription(userId);

  if (!subscription) {
    return { active: false, tier: 'free', daysRemaining: 0, expiresAt: null };
  }

  if (subscription.status === 'canceled' || subscription.status === 'inactive' || subscription.status === 'expired') {
    return { active: false, tier: 'free', daysRemaining: 0, expiresAt: null };
  }

  const now = new Date();
  const expiry = new Date(subscription.currentPeriodEnd);

  if (expiry < now) {
    return { active: false, tier: 'free', daysRemaining: 0, expiresAt: subscription.currentPeriodEnd };
  }

  const daysRemaining = Math.ceil((expiry.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));

  return {
    active: true,
    tier: subscription.tier,
    daysRemaining,
    expiresAt: subscription.currentPeriodEnd,
  };
}

export async function checkPremium(userId: string): Promise<boolean> {
  const result = await checkSubscription(userId);
  return result.active && result.tier === 'pro';
}

export async function isExpired(userId: string): Promise<boolean> {
  const result = await checkSubscription(userId);
  return !result.active && result.tier === 'free';
}

export async function daysRemaining(userId: string): Promise<number> {
  const result = await checkSubscription(userId);
  return result.daysRemaining;
}

export async function isExpiringSoon(userId: string, days: number = 30): Promise<boolean> {
  const remaining = await daysRemaining(userId);
  return remaining > 0 && remaining <= days;
}

export async function ensureActiveSubscription(userId: string): Promise<void> {
  const result = await checkSubscription(userId);
  if (!result.active) {
    throw new Error('Active subscription required');
  }
}

export async function ensurePremium(userId: string): Promise<void> {
  const result = await checkSubscription(userId);
  if (!result.active || result.tier !== 'pro') {
    throw new Error('Pro subscription required');
  }
}
