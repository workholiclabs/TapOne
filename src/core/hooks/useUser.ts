import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useCallback } from 'react';
import { firebaseFirestore } from '../../services/firebase/firestore';
import { FIRESTORE_COLLECTIONS } from '../constants';
import { User } from '../../types/user';
import { useAuthStore } from '../../store/authStore';

const USER_QUERY_KEY = 'user';

export function useUser(userId: string | undefined) {
  const query = useQuery({
    queryKey: [USER_QUERY_KEY, userId],
    queryFn: async (): Promise<User | null> => {
      if (!userId) return null;
      return firebaseFirestore.getDocument<User>(FIRESTORE_COLLECTIONS.USERS, userId);
    },
    enabled: !!userId,
    staleTime: 5 * 60 * 1000,
    gcTime: 10 * 60 * 1000,
  });

  return {
    user: query.data ?? null,
    isLoading: query.isLoading,
    isError: query.isError,
    refetch: query.refetch,
  };
}

export function useUpdateUser(userId: string | undefined) {
  const queryClient = useQueryClient();
  const setUser = useAuthStore((s) => s.setUser);

  const mutation = useMutation({
    mutationFn: async (data: Partial<User>): Promise<void> => {
      if (!userId) throw new Error('User ID is required');
      await firebaseFirestore.updateDocument<User>(
        FIRESTORE_COLLECTIONS.USERS,
        userId,
        data
      );
    },
    onMutate: async (data) => {
      if (!userId) return {};
      await queryClient.cancelQueries({ queryKey: [USER_QUERY_KEY, userId] });
      const previous = queryClient.getQueryData<User>([USER_QUERY_KEY, userId]);
      queryClient.setQueryData<User>([USER_QUERY_KEY, userId], (old) => {
        if (!old) return old;
        return { ...old, ...data, updatedAt: new Date().toISOString() };
      });
      const currentUser = useAuthStore.getState().user;
      if (currentUser) {
        setUser({ ...currentUser, ...data, updatedAt: new Date().toISOString() });
      }
      return { previous };
    },
    onError: (_err, _data, context) => {
      if (context?.previous) {
        queryClient.setQueryData([USER_QUERY_KEY, userId], context.previous);
      }
      const originalUser = queryClient.getQueryData<User>([USER_QUERY_KEY, userId]);
      if (originalUser) {
        useAuthStore.getState().setUser(originalUser);
      }
    },
    onSettled: () => {
      if (userId) {
        queryClient.invalidateQueries({ queryKey: [USER_QUERY_KEY, userId] });
      }
    },
  });

  const updateUser = useCallback(
    (data: Partial<User>) => mutation.mutate(data),
    [mutation]
  );

  const updateUserAsync = useCallback(
    (data: Partial<User>) => mutation.mutateAsync(data),
    [mutation]
  );

  return {
    updateUser,
    updateUserAsync,
    isUpdating: mutation.isPending,
    error: mutation.error,
  };
}
