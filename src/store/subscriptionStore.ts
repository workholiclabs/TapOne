import { create } from 'zustand';
import { Subscription, SubscriptionPlan, SubscriptionTier } from '../types/subscription';
import { SUBSCRIPTION_PLANS, getFreePlan } from '../services/subscriptionService';

interface SubscriptionState {
  subscription: Subscription | null;
  isLoading: boolean;
  error: string | null;
  setSubscription: (subscription: Subscription | null) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  getCurrentPlan: () => SubscriptionPlan;
  getTier: () => SubscriptionTier;
  isActive: () => boolean;
  daysRemaining: () => number;
  isExpiringSoon: (days?: number) => boolean;
  canCreateCard: (currentCount: number) => boolean;
  canUseNFC: () => boolean;
  canUseAdvancedAnalytics: () => boolean;
  canExportLeads: () => boolean;
  canRemoveBranding: () => boolean;
  canUseCustomBranding: () => boolean;
  canUseLeadManagement: () => boolean;
}

export const useSubscriptionStore = create<SubscriptionState>((set, get) => ({
  subscription: null,
  isLoading: false,
  error: null,

  setSubscription: (subscription) => set({ subscription }),
  setLoading: (isLoading) => set({ isLoading }),
  setError: (error) => set({ error }),

  getCurrentPlan: () => {
    const { subscription } = get();
    if (!subscription || subscription.status === 'canceled' || subscription.status === 'inactive' || subscription.status === 'expired') {
      return getFreePlan();
    }
    if (new Date(subscription.currentPeriodEnd) < new Date()) return getFreePlan();
    return SUBSCRIPTION_PLANS.find((p) => p.tier === subscription.tier) || getFreePlan();
  },

  getTier: () => {
    const { subscription } = get();
    if (!subscription || subscription.status === 'canceled' || subscription.status === 'inactive' || subscription.status === 'expired') {
      return 'free' as SubscriptionTier;
    }
    if (new Date(subscription.currentPeriodEnd) < new Date()) return 'free' as SubscriptionTier;
    return subscription.tier;
  },

  isActive: () => {
    const { subscription } = get();
    if (!subscription) return false;
    if (subscription.status === 'canceled' || subscription.status === 'inactive' || subscription.status === 'expired') return false;
    return new Date(subscription.currentPeriodEnd) > new Date();
  },

  daysRemaining: () => {
    const { subscription } = get();
    if (!subscription) return 0;
    const now = new Date();
    const expiry = new Date(subscription.currentPeriodEnd);
    const diff = expiry.getTime() - now.getTime();
    return Math.max(0, Math.ceil(diff / (1000 * 60 * 60 * 24)));
  },

  isExpiringSoon: (days: number = 30) => {
    const remaining = get().daysRemaining();
    return remaining > 0 && remaining <= days;
  },

  canCreateCard: (currentCount: number) => {
    const plan = get().getCurrentPlan();
    if (plan.limits.maxCards === -1) return true;
    return currentCount < plan.limits.maxCards;
  },

  canUseNFC: () => get().getCurrentPlan().limits.nfcEnabled,
  canUseAdvancedAnalytics: () => get().getCurrentPlan().limits.analytics === 'advanced',
  canExportLeads: () => get().getCurrentPlan().limits.exportLeads,
  canRemoveBranding: () => get().getCurrentPlan().limits.removeBranding,
  canUseCustomBranding: () => get().getCurrentPlan().limits.customBranding,
  canUseLeadManagement: () => get().getCurrentPlan().limits.leadManagement,
}));
