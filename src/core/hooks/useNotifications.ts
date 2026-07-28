import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useEffect } from 'react';
import {
  getUserNotifications,
  getUnreadCount,
  markAsRead,
  markAllAsRead,
  deleteNotification,
  deleteAllNotifications,
  NotificationsResponse,
} from '../../services/notificationService';
import { useNotificationStore } from '../../store/notificationStore';
import { firebaseFirestore } from '../../services/firebase/firestore';
import { FIRESTORE_COLLECTIONS } from '../constants';

const NOTIFICATIONS_QUERY_KEY = 'notifications';
const UNREAD_COUNT_KEY = 'unreadCount';

export function useNotifications(userId: string | undefined, options?: { lastDocId?: string }) {
  const queryClient = useQueryClient();

  const query = useQuery({
    queryKey: [NOTIFICATIONS_QUERY_KEY, userId, options?.lastDocId],
    queryFn: async (): Promise<NotificationsResponse> => {
      if (!userId) return { notifications: [], lastDocId: null, hasMore: false };
      return getUserNotifications(userId, options);
    },
    enabled: !!userId,
    staleTime: 15 * 1000,
  });

  useEffect(() => {
    if (!userId) return;

    let cancelled = false;
    let unsubscribe: (() => void) | null = null;

    const subscribe = async () => {
      const { where, orderBy } = await import('firebase/firestore');
      if (cancelled) return;

      unsubscribe = firebaseFirestore.subscribeToCollection(
        FIRESTORE_COLLECTIONS.NOTIFICATIONS,
        [where('userId', '==', userId), orderBy('createdAt', 'desc')],
        () => {
          queryClient.invalidateQueries({ queryKey: [NOTIFICATIONS_QUERY_KEY, userId] });
          queryClient.invalidateQueries({ queryKey: [UNREAD_COUNT_KEY, userId] });
        }
      );
    };

    subscribe();

    return () => {
      cancelled = true;
      unsubscribe?.();
    };
  }, [userId, queryClient]);

  return {
    notifications: query.data?.notifications ?? [],
    lastDocId: query.data?.lastDocId ?? null,
    hasMore: query.data?.hasMore ?? false,
    isLoading: query.isLoading,
    refetch: query.refetch,
  };
}

export function useUnreadCount(userId: string | undefined) {
  const setUnreadCount = useNotificationStore((s) => s.setUnreadCount);

  const query = useQuery({
    queryKey: [UNREAD_COUNT_KEY, userId],
    queryFn: async (): Promise<number> => {
      if (!userId) return 0;
      return getUnreadCount(userId);
    },
    enabled: !!userId,
    staleTime: 15 * 1000,
    refetchInterval: 30 * 1000,
  });

  useEffect(() => {
    if (query.data !== undefined) {
      setUnreadCount(query.data);
    }
  }, [query.data, setUnreadCount]);

  return {
    count: query.data ?? 0,
    isLoading: query.isLoading,
  };
}

export function useMarkAsRead(userId: string | undefined) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (notificationId: string): Promise<void> => {
      return markAsRead(notificationId);
    },
    onMutate: async (notificationId) => {
      if (!userId) return {};
      await queryClient.cancelQueries({ queryKey: [NOTIFICATIONS_QUERY_KEY, userId] });
      const previous = queryClient.getQueryData([NOTIFICATIONS_QUERY_KEY, userId]);

      queryClient.setQueryData<NotificationsResponse>(
        [NOTIFICATIONS_QUERY_KEY, userId],
        (old) => {
          if (!old) return old;
          return {
            ...old,
            notifications: old.notifications.map((n) =>
              n.id === notificationId ? { ...n, read: true } : n
            ),
          };
        }
      );

      return { previous };
    },
    onError: (_err, _data, context) => {
      if (context?.previous) {
        queryClient.setQueryData([NOTIFICATIONS_QUERY_KEY, userId], context.previous);
      }
    },
    onSettled: () => {
      if (userId) {
        queryClient.invalidateQueries({ queryKey: [NOTIFICATIONS_QUERY_KEY, userId] });
        queryClient.invalidateQueries({ queryKey: [UNREAD_COUNT_KEY, userId] });
      }
    },
  });
}

export function useMarkAllAsRead(userId: string | undefined) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (): Promise<void> => {
      if (!userId) throw new Error('User ID is required');
      return markAllAsRead(userId);
    },
    onMutate: async () => {
      if (!userId) return {};
      await queryClient.cancelQueries({ queryKey: [NOTIFICATIONS_QUERY_KEY, userId] });
      const previous = queryClient.getQueryData([NOTIFICATIONS_QUERY_KEY, userId]);

      queryClient.setQueryData<NotificationsResponse>(
        [NOTIFICATIONS_QUERY_KEY, userId],
        (old) => {
          if (!old) return old;
          return {
            ...old,
            notifications: old.notifications.map((n) => ({ ...n, read: true })),
          };
        }
      );

      return { previous };
    },
    onError: (_err, _data, context) => {
      if (context?.previous) {
        queryClient.setQueryData([NOTIFICATIONS_QUERY_KEY, userId], context.previous);
      }
    },
    onSettled: () => {
      if (userId) {
        queryClient.invalidateQueries({ queryKey: [NOTIFICATIONS_QUERY_KEY, userId] });
        queryClient.invalidateQueries({ queryKey: [UNREAD_COUNT_KEY, userId] });
      }
    },
  });
}

export function useDeleteNotification(userId: string | undefined) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (notificationId: string): Promise<void> => {
      return deleteNotification(notificationId);
    },
    onMutate: async (notificationId) => {
      if (!userId) return {};
      await queryClient.cancelQueries({ queryKey: [NOTIFICATIONS_QUERY_KEY, userId] });
      const previous = queryClient.getQueryData([NOTIFICATIONS_QUERY_KEY, userId]);

      queryClient.setQueryData<NotificationsResponse>(
        [NOTIFICATIONS_QUERY_KEY, userId],
        (old) => {
          if (!old) return old;
          return {
            ...old,
            notifications: old.notifications.filter((n) => n.id !== notificationId),
          };
        }
      );

      return { previous };
    },
    onError: (_err, _data, context) => {
      if (context?.previous) {
        queryClient.setQueryData([NOTIFICATIONS_QUERY_KEY, userId], context.previous);
      }
    },
    onSettled: () => {
      if (userId) {
        queryClient.invalidateQueries({ queryKey: [NOTIFICATIONS_QUERY_KEY, userId] });
        queryClient.invalidateQueries({ queryKey: [UNREAD_COUNT_KEY, userId] });
      }
    },
  });
}
