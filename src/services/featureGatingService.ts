import { SubscriptionPlan, SubscriptionTier, FeatureCheckResult } from '../types/subscription';
import { SUBSCRIPTION_PLANS, getUserSubscription, getFreePlan } from './subscriptionService';
import { FEATURE_TIER_MAP } from '../core/constants';

export type FeatureId = keyof typeof FEATURE_TIER_MAP;

const TIER_HIERARCHY: Record<SubscriptionTier, number> = {
  free: 0,
  pro: 1,
};

function getRequiredTier(featureId: string): SubscriptionTier {
  return FEATURE_TIER_MAP[featureId] || 'pro';
}

function meetsTier(userTier: SubscriptionTier, requiredTier: SubscriptionTier): boolean {
  return TIER_HIERARCHY[userTier] >= TIER_HIERARCHY[requiredTier];
}

export function hasFeatureAccess(
  plan: SubscriptionPlan,
  featureId: string
): FeatureCheckResult {
  if (!plan.features.includes(featureId)) {
    const required = getRequiredTier(featureId);
    return {
      allowed: false,
      reason: `This feature requires ${required} plan`,
      upgradeRequired: required,
    };
  }
  return { allowed: true };
}

export function checkCardLimit(
  plan: SubscriptionPlan,
  currentCardCount: number
): FeatureCheckResult {
  const max = plan.limits.maxCards;
  if (max === -1) return { allowed: true, current: currentCardCount, limit: -1 };
  if (currentCardCount < max) return { allowed: true, current: currentCardCount, limit: max };
  return {
    allowed: false,
    reason: `You've reached the ${max} card limit. Upgrade to Pro for unlimited cards.`,
    upgradeRequired: 'pro',
    current: currentCardCount,
    limit: max,
  };
}

export function getFeatureGatingMessage(plan: SubscriptionPlan, featureId: string): string {
  const check = hasFeatureAccess(plan, featureId);
  if (check.allowed) return '';
  return `Upgrade to Pro to unlock ${featureId.replace(/_/g, ' ')}`;
}

export function getLockedFeatures(plan: SubscriptionPlan): string[] {
  return plan.features.filter((f) => !plan.features.includes(f));
}

export async function canUseFeature(userId: string, featureId: string): Promise<FeatureCheckResult> {
  const subscription = await getUserSubscription(userId);
  const tier = (!subscription || subscription.status === 'canceled' || subscription.status === 'inactive' || subscription.status === 'expired')
    ? 'free' : subscription.tier;

  const required = getRequiredTier(featureId);
  if (meetsTier(tier, required)) return { allowed: true };
  return {
    allowed: false,
    reason: `This feature requires ${required} plan`,
    upgradeRequired: required,
  };
}

export async function canCreateCard(userId: string, currentCount: number): Promise<FeatureCheckResult> {
  const subscription = await getUserSubscription(userId);
  const tier = (!subscription || subscription.status === 'canceled' || subscription.status === 'inactive' || subscription.status === 'expired')
    ? 'free' : subscription.tier;
  const plan = SUBSCRIPTION_PLANS.find((p) => p.tier === tier) || getFreePlan();
  return checkCardLimit(plan, currentCount);
}

export async function canUseNFC(userId: string): Promise<FeatureCheckResult> {
  return canUseFeature(userId, 'nfc');
}

export async function canUseAdvancedAnalytics(userId: string): Promise<FeatureCheckResult> {
  return canUseFeature(userId, 'advanced_analytics');
}

export async function canExportLeads(userId: string): Promise<FeatureCheckResult> {
  return canUseFeature(userId, 'lead_export');
}

export async function canRemoveBranding(userId: string): Promise<FeatureCheckResult> {
  return canUseFeature(userId, 'remove_branding');
}

export async function canUseCustomBranding(userId: string): Promise<FeatureCheckResult> {
  return canUseFeature(userId, 'custom_branding');
}

export async function canUseLeadManagement(userId: string): Promise<FeatureCheckResult> {
  return canUseFeature(userId, 'lead_management');
}

export function getTierDisplayInfo(tier: SubscriptionTier): {
  name: string;
  color: string;
  description: string;
} {
  switch (tier) {
    case 'free':
      return { name: 'Free', color: '#6B7280', description: 'Get started with basic features' };
    case 'pro':
      return { name: 'TapOne Pro', color: '#632CCE', description: 'Unlock unlimited cards and premium features' };
  }
}
