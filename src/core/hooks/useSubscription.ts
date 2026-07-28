import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import {
  getUserSubscription,
  createSubscription,
  updateSubscription,
  cancelSubscription,
  reactivateSubscription,
  getUserOrders,
  getSubscriptionTier,
  SUBSCRIPTION_PLANS,
} from '../../services/subscriptionService';
import { getPaymentHistory, getInvoices } from '../../services/paymentService';
import { Subscription, SubscriptionPlan, Order, Payment, Invoice } from '../../types/subscription';
import { firebaseFirestore } from '../../services/firebase/firestore';
import { FIRESTORE_COLLECTIONS } from '../../core/constants';

const SUBSCRIPTION_QUERY_KEY = 'subscription';
const ORDERS_QUERY_KEY = 'orders';
const PLANS_QUERY_KEY = 'plans';
const PAYMENTS_QUERY_KEY = 'payments';
const INVOICES_QUERY_KEY = 'invoices';

export function useSubscription(userId: string | undefined) {
  return useQuery({
    queryKey: [SUBSCRIPTION_QUERY_KEY, userId],
    queryFn: async (): Promise<Subscription | null> => {
      if (!userId) return null;
      return getUserSubscription(userId);
    },
    enabled: !!userId,
    staleTime: 60 * 1000,
  });
}

export function useSubscriptionTier(userId: string | undefined) {
  return useQuery({
    queryKey: ['subscriptionTier', userId],
    queryFn: async (): Promise<'free' | 'pro'> => {
      if (!userId) return 'free';
      return getSubscriptionTier(userId);
    },
    enabled: !!userId,
    staleTime: 60 * 1000,
  });
}

export function usePlans() {
  return useQuery({
    queryKey: [PLANS_QUERY_KEY],
    queryFn: async (): Promise<SubscriptionPlan[]> => {
      return SUBSCRIPTION_PLANS;
    },
    staleTime: 24 * 60 * 60 * 1000,
  });
}

export function useCreateSubscription(userId: string | undefined) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ planId }: { planId: string }) => {
      if (!userId) throw new Error('User ID required');
      return createSubscription(userId, planId);
    },
    onMutate: async ({ planId }) => {
      if (!userId) return {};
      await queryClient.cancelQueries({ queryKey: [SUBSCRIPTION_QUERY_KEY, userId] });
      const previous = queryClient.getQueryData([SUBSCRIPTION_QUERY_KEY, userId]);
      const plan = SUBSCRIPTION_PLANS.find((p) => p.id === planId);
      if (plan) {
        const now = new Date();
        const periodEnd = new Date(now);
        periodEnd.setFullYear(periodEnd.getFullYear() + 1);
        queryClient.setQueryData([SUBSCRIPTION_QUERY_KEY, userId], {
          id: userId,
          userId,
          planId: plan.id,
          tier: plan.tier,
          status: 'active',
          currentPeriodStart: now.toISOString(),
          currentPeriodEnd: periodEnd.toISOString(),
          cancelAtPeriodEnd: false,
          createdAt: now.toISOString(),
          updatedAt: now.toISOString(),
        });
      }
      return { previous };
    },
    onError: (_err, _data, context) => {
      if (context?.previous) {
        queryClient.setQueryData([SUBSCRIPTION_QUERY_KEY, userId], context.previous);
      }
    },
    onSettled: () => {
      if (userId) {
        queryClient.invalidateQueries({ queryKey: [SUBSCRIPTION_QUERY_KEY, userId] });
        queryClient.invalidateQueries({ queryKey: ['subscriptionTier', userId] });
      }
    },
  });
}

export function useCancelSubscription(userId: string | undefined) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async () => {
      if (!userId) throw new Error('User ID required');
      return cancelSubscription(userId);
    },
    onMutate: async () => {
      if (!userId) return {};
      await queryClient.cancelQueries({ queryKey: [SUBSCRIPTION_QUERY_KEY, userId] });
      const previous = queryClient.getQueryData([SUBSCRIPTION_QUERY_KEY, userId]);
      queryClient.setQueryData([SUBSCRIPTION_QUERY_KEY, userId], (old: Subscription | null) => {
        if (!old) return old;
        return { ...old, cancelAtPeriodEnd: true };
      });
      return { previous };
    },
    onError: (_err, _data, context) => {
      if (context?.previous) {
        queryClient.setQueryData([SUBSCRIPTION_QUERY_KEY, userId], context.previous);
      }
    },
    onSettled: () => {
      if (userId) {
        queryClient.invalidateQueries({ queryKey: [SUBSCRIPTION_QUERY_KEY, userId] });
      }
    },
  });
}

export function useReactivateSubscription(userId: string | undefined) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async () => {
      if (!userId) throw new Error('User ID required');
      return reactivateSubscription(userId);
    },
    onMutate: async () => {
      if (!userId) return {};
      await queryClient.cancelQueries({ queryKey: [SUBSCRIPTION_QUERY_KEY, userId] });
      const previous = queryClient.getQueryData([SUBSCRIPTION_QUERY_KEY, userId]);
      queryClient.setQueryData([SUBSCRIPTION_QUERY_KEY, userId], (old: Subscription | null) => {
        if (!old) return old;
        return { ...old, cancelAtPeriodEnd: false };
      });
      return { previous };
    },
    onError: (_err, _data, context) => {
      if (context?.previous) {
        queryClient.setQueryData([SUBSCRIPTION_QUERY_KEY, userId], context.previous);
      }
    },
    onSettled: () => {
      if (userId) {
        queryClient.invalidateQueries({ queryKey: [SUBSCRIPTION_QUERY_KEY, userId] });
      }
    },
  });
}

export function useOrders(userId: string | undefined) {
  return useQuery({
    queryKey: [ORDERS_QUERY_KEY, userId],
    queryFn: async (): Promise<Order[]> => {
      if (!userId) return [];
      return getUserOrders(userId);
    },
    enabled: !!userId,
    staleTime: 30 * 1000,
  });
}

export function usePaymentHistory(userId: string | undefined) {
  return useQuery({
    queryKey: [PAYMENTS_QUERY_KEY, userId],
    queryFn: async (): Promise<Payment[]> => {
      if (!userId) return [];
      return getPaymentHistory(userId);
    },
    enabled: !!userId,
    staleTime: 30 * 1000,
  });
}

export function useInvoices(userId: string | undefined) {
  return useQuery({
    queryKey: [INVOICES_QUERY_KEY, userId],
    queryFn: async (): Promise<Invoice[]> => {
      if (!userId) return [];
      return getInvoices(userId);
    },
    enabled: !!userId,
    staleTime: 30 * 1000,
  });
}

export function useRealtimeSubscription(userId: string | undefined) {
  const [subscription, setSubscription] = useState<Subscription | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!userId) {
      setSubscription(null);
      setIsLoading(false);
      return;
    }

    setIsLoading(true);

    const unsubscribe = firebaseFirestore.subscribe<Subscription>(
      FIRESTORE_COLLECTIONS.SUBSCRIPTIONS,
      userId,
      (data) => {
        setSubscription(data);
        setIsLoading(false);
      }
    );

    return () => {
      unsubscribe();
    };
  }, [userId]);

  return { subscription, isLoading };
}
