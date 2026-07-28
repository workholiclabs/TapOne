import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Card } from '../../types/card';
import { useAuthStore } from '../../store/authStore';
import {
  createCardDocument,
  updateCardDocument,
  deleteCardDocument,
  archiveCardDocument,
  duplicateCardDocument,
  getUserCards,
  getUserArchivedCards,
} from '../../services/cardService';

const CARDS_KEY = 'cards';
const ARCHIVED_CARDS_KEY = 'archivedCards';

function getQueryKey(userId: string) {
  return [CARDS_KEY, userId];
}

function getArchivedQueryKey(userId: string) {
  return [ARCHIVED_CARDS_KEY, userId];
}

export const useCards = () => {
  const queryClient = useQueryClient();
  const { user } = useAuthStore();
  const userId = user?.uid || '';

  const { data: cards = [], isLoading: isFetching } = useQuery({
    queryKey: getQueryKey(userId),
    queryFn: () => getUserCards(userId),
    enabled: !!userId,
    staleTime: 30_000,
    gcTime: 5 * 60_000,
  });

  const { data: archivedCards = [] } = useQuery({
    queryKey: getArchivedQueryKey(userId),
    queryFn: () => getUserArchivedCards(userId),
    enabled: !!userId,
    staleTime: 30_000,
    gcTime: 5 * 60_000,
  });

  const allCards = [...cards, ...archivedCards];

  const createCardMutation = useMutation({
    mutationFn: (cardData: Partial<Card>) => createCardDocument(cardData, userId),
    onMutate: async (cardData) => {
      await queryClient.cancelQueries({ queryKey: getQueryKey(userId) });
      const previous = queryClient.getQueryData<Card[]>(getQueryKey(userId));

      const optimisticCard: Card = {
        id: `temp-${Date.now()}`,
        userId,
        title: cardData.title || 'Untitled Card',
        slug: `temp-${Date.now()}`,
        templateId: cardData.templateId || 'modern',
        isActive: true,
        isArchived: false,
        isPublic: cardData.isPublic ?? true,
        profile: cardData.profile || {
          name: '',
          jobTitle: '',
          company: '',
          bio: '',
          avatar: null,
          coverImage: null,
          email: '',
          phone: '',
          website: '',
          location: '',
        },
        sections: cardData.sections || [],
        socialLinks: cardData.socialLinks || {},
        settings: cardData.settings || {
          theme: {
            primaryColor: '#632CCE',
            backgroundColor: '#FFFFFF',
            textColor: '#1A1A1A',
            fontFamily: 'Inter',
            style: 'modern',
          },
          showAnalytics: true,
          enableNFC: true,
          enableQR: true,
          enableLink: true,
        },
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      queryClient.setQueryData<Card[]>(getQueryKey(userId), (old) => [
        optimisticCard,
        ...(old || []),
      ]);

      return { previous };
    },
    onError: (_error, _variables, context) => {
      if (context?.previous) {
        queryClient.setQueryData(getQueryKey(userId), context.previous);
      }
    },
    onSuccess: (newCard) => {
      queryClient.setQueryData<Card[]>(getQueryKey(userId), (old) =>
        (old || []).map((c) => (c.id.startsWith('temp-') ? newCard : c))
      );
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: getQueryKey(userId) });
      queryClient.invalidateQueries({ queryKey: getArchivedQueryKey(userId) });
    },
  });

  const updateCardMutation = useMutation({
    mutationFn: ({ cardId, updates }: { cardId: string; updates: Partial<Card> }) =>
      updateCardDocument(cardId, updates, userId),
    onMutate: async ({ cardId, updates }) => {
      await queryClient.cancelQueries({ queryKey: getQueryKey(userId) });
      await queryClient.cancelQueries({ queryKey: getArchivedQueryKey(userId) });

      const previousActive = queryClient.getQueryData<Card[]>(getQueryKey(userId));
      const previousArchived = queryClient.getQueryData<Card[]>(getArchivedQueryKey(userId));

      queryClient.setQueryData<Card[]>(getQueryKey(userId), (old) =>
        (old || []).map((c) => (c.id === cardId ? { ...c, ...updates } : c))
      );
      queryClient.setQueryData<Card[]>(getArchivedQueryKey(userId), (old) =>
        (old || []).map((c) => (c.id === cardId ? { ...c, ...updates } : c))
      );

      return { previousActive, previousArchived };
    },
    onError: (_error, _variables, context) => {
      if (context?.previousActive) {
        queryClient.setQueryData(getQueryKey(userId), context.previousActive);
      }
      if (context?.previousArchived) {
        queryClient.setQueryData(getArchivedQueryKey(userId), context.previousArchived);
      }
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: getQueryKey(userId) });
      queryClient.invalidateQueries({ queryKey: getArchivedQueryKey(userId) });
    },
  });

  const deleteCardMutation = useMutation({
    mutationFn: (cardId: string) => deleteCardDocument(cardId, userId),
    onMutate: async (cardId) => {
      await queryClient.cancelQueries({ queryKey: getQueryKey(userId) });
      await queryClient.cancelQueries({ queryKey: getArchivedQueryKey(userId) });

      const previousActive = queryClient.getQueryData<Card[]>(getQueryKey(userId));
      const previousArchived = queryClient.getQueryData<Card[]>(getArchivedQueryKey(userId));

      queryClient.setQueryData<Card[]>(getQueryKey(userId), (old) =>
        (old || []).filter((c) => c.id !== cardId)
      );
      queryClient.setQueryData<Card[]>(getArchivedQueryKey(userId), (old) =>
        (old || []).filter((c) => c.id !== cardId)
      );

      return { previousActive, previousArchived };
    },
    onError: (_error, _variables, context) => {
      if (context?.previousActive) {
        queryClient.setQueryData(getQueryKey(userId), context.previousActive);
      }
      if (context?.previousArchived) {
        queryClient.setQueryData(getArchivedQueryKey(userId), context.previousArchived);
      }
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: getQueryKey(userId) });
      queryClient.invalidateQueries({ queryKey: getArchivedQueryKey(userId) });
    },
  });

  const archiveCardMutation = useMutation({
    mutationFn: ({ cardId, isArchived }: { cardId: string; isArchived: boolean }) =>
      archiveCardDocument(cardId, isArchived, userId),
    onMutate: async ({ cardId, isArchived }) => {
      await queryClient.cancelQueries({ queryKey: getQueryKey(userId) });
      await queryClient.cancelQueries({ queryKey: getArchivedQueryKey(userId) });

      const previousActive = queryClient.getQueryData<Card[]>(getQueryKey(userId));
      const previousArchived = queryClient.getQueryData<Card[]>(getArchivedQueryKey(userId));

      if (isArchived) {
        const card = previousActive?.find((c) => c.id === cardId);
        if (card) {
          queryClient.setQueryData<Card[]>(getQueryKey(userId), (old) =>
            (old || []).filter((c) => c.id !== cardId)
          );
          queryClient.setQueryData<Card[]>(getArchivedQueryKey(userId), (old) => [
            { ...card, isArchived: true },
            ...(old || []),
          ]);
        }
      } else {
        const card = previousArchived?.find((c) => c.id === cardId);
        if (card) {
          queryClient.setQueryData<Card[]>(getArchivedQueryKey(userId), (old) =>
            (old || []).filter((c) => c.id !== cardId)
          );
          queryClient.setQueryData<Card[]>(getQueryKey(userId), (old) => [
            { ...card, isArchived: false },
            ...(old || []),
          ]);
        }
      }

      return { previousActive, previousArchived };
    },
    onError: (_error, _variables, context) => {
      if (context?.previousActive) {
        queryClient.setQueryData(getQueryKey(userId), context.previousActive);
      }
      if (context?.previousArchived) {
        queryClient.setQueryData(getArchivedQueryKey(userId), context.previousArchived);
      }
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: getQueryKey(userId) });
      queryClient.invalidateQueries({ queryKey: getArchivedQueryKey(userId) });
    },
  });

  const duplicateCardMutation = useMutation({
    mutationFn: (card: Card) => duplicateCardDocument(card, userId),
    onMutate: async (card) => {
      await queryClient.cancelQueries({ queryKey: getQueryKey(userId) });
      const previous = queryClient.getQueryData<Card[]>(getQueryKey(userId));

      const now = new Date().toISOString();
      const optimisticDuplicate: Card = {
        ...card,
        id: `temp-dup-${Date.now()}`,
        userId,
        title: card.title + ' (Copy)',
        slug: `temp-dup-${Date.now()}`,
        isActive: true,
        isArchived: false,
        createdAt: now,
        updatedAt: now,
      };

      queryClient.setQueryData<Card[]>(getQueryKey(userId), (old) => [
        optimisticDuplicate,
        ...(old || []),
      ]);

      return { previous };
    },
    onError: (_error, _variables, context) => {
      if (context?.previous) {
        queryClient.setQueryData(getQueryKey(userId), context.previous);
      }
    },
    onSuccess: (newCard) => {
      queryClient.setQueryData<Card[]>(getQueryKey(userId), (old) =>
        (old || []).map((c) => (c.id.startsWith('temp-dup-') ? newCard : c))
      );
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: getQueryKey(userId) });
    },
  });

  const toggleCardStatus = (cardId: string) => {
    const card = allCards.find((c) => c.id === cardId);
    if (!card) return;
    updateCardMutation.mutate({
      cardId,
      updates: { isActive: !card.isActive, updatedAt: new Date().toISOString() },
    });
  };

  const archiveCard = (cardId: string) => {
    archiveCardMutation.mutate({ cardId, isArchived: true });
  };

  const unarchiveCard = (cardId: string) => {
    archiveCardMutation.mutate({ cardId, isArchived: false });
  };

  const refreshCards = () => {
    queryClient.invalidateQueries({ queryKey: getQueryKey(userId) });
    queryClient.invalidateQueries({ queryKey: getArchivedQueryKey(userId) });
  };

  return {
    cards,
    archivedCards,
    allCards,
    isLoading: isFetching,
    refreshCards,
    createCard: createCardMutation.mutate,
    createCardAsync: createCardMutation.mutateAsync,
    updateCard: updateCardMutation.mutate,
    updateCardAsync: updateCardMutation.mutateAsync,
    deleteCard: deleteCardMutation.mutate,
    deleteCardAsync: deleteCardMutation.mutateAsync,
    archiveCard,
    unarchiveCard,
    duplicateCard: duplicateCardMutation.mutate,
    duplicateCardAsync: duplicateCardMutation.mutateAsync,
    toggleCardStatus,
    isCreating: createCardMutation.isPending,
    isUpdating: updateCardMutation.isPending,
    isDeleting: deleteCardMutation.isPending,
    isDuplicating: duplicateCardMutation.isPending,
    isArchiving: archiveCardMutation.isPending,
  };
};
