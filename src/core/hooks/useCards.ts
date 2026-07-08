import { useCallback } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useCardStore } from '../../store/cardStore';
import { Card } from '../../types/card';
import { generateId, generateSlug } from '../../utils/helpers';
import { firebaseFirestore } from '../../services/firebase/firestore';
import { firebaseAnalytics } from '../../services/firebase/analytics';
import { FIRESTORE_COLLECTIONS } from '../constants';
import { useAuthStore } from '../../store/authStore';

const LOCAL_USER_ID = 'local-user';

export const useCards = () => {
  const { cards, setCards, addCard, updateCard, removeCard } = useCardStore();
  const { user } = useAuthStore();
  const queryClient = useQueryClient();

  const userId = user?.uid || LOCAL_USER_ID;

  const { isLoading: isFetching } = useQuery({
    queryKey: ['cards', userId],
    queryFn: async () => {
      try {
        const result = await firebaseFirestore.getDocuments<Card>(
          FIRESTORE_COLLECTIONS.CARDS
        );
        const userCards = result
          .filter((card: Card) => card.userId === userId)
          .sort((a: Card, b: Card) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

        const currentCards = useCardStore.getState().cards;
        const localOnlyCards = currentCards.filter(
          (local) => !userCards.some((remote) => remote.id === local.id)
        );
        const merged = [...userCards, ...localOnlyCards];
        setCards(merged);
        return merged;
      } catch {
        return useCardStore.getState().cards;
      }
    },
  });

  const createCardMutation = useMutation({
    mutationFn: async (cardData: Partial<Card>) => {
      const id = generateId();
      const slug = generateSlug(cardData.title || 'untitled');
      const newCard: Card = {
        id,
        userId,
        title: cardData.title || 'Untitled Card',
        slug,
        templateId: cardData.templateId || 'modern',
        isActive: true,
        isPublic: true,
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

      try {
        await firebaseFirestore.setDocument(FIRESTORE_COLLECTIONS.CARDS, id, newCard);
        firebaseAnalytics.track.cardCreated(id);
      } catch (error) {
        console.log('[useCards] Firestore save failed, saving locally:', error);
      }

      return newCard;
    },
    onSuccess: (newCard) => {
      addCard(newCard);
      queryClient.invalidateQueries({ queryKey: ['cards'] });
    },
  });

  const updateCardMutation = useMutation({
    mutationFn: async ({ cardId, updates }: { cardId: string; updates: Partial<Card> }) => {
      const updatedData = { ...updates, updatedAt: new Date().toISOString() };

      try {
        await firebaseFirestore.updateDocument(FIRESTORE_COLLECTIONS.CARDS, cardId, updatedData);
      } catch (error) {
        console.log('[useCards] Firestore update failed, updating locally:', error);
      }

      return { cardId, updates: updatedData };
    },
    onSuccess: ({ cardId, updates }) => {
      updateCard(cardId, updates);
      queryClient.invalidateQueries({ queryKey: ['cards'] });
    },
  });

  const deleteCardMutation = useMutation({
    mutationFn: async (cardId: string) => {
      try {
        await firebaseFirestore.deleteDocument(FIRESTORE_COLLECTIONS.CARDS, cardId);
      } catch (error) {
        console.log('[useCards] Firestore delete failed, deleting locally:', error);
      }
      return cardId;
    },
    onSuccess: (cardId) => {
      removeCard(cardId);
      queryClient.invalidateQueries({ queryKey: ['cards'] });
    },
  });

  const duplicateCard = useCallback(async (card: Card) => {
    const id = generateId();
    const slug = generateSlug(card.title + ' copy');
    const duplicate: Card = {
      ...card,
      id,
      userId,
      title: card.title + ' (Copy)',
      slug,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    try {
      await firebaseFirestore.setDocument(FIRESTORE_COLLECTIONS.CARDS, id, duplicate);
    } catch (error) {
      console.log('[useCards] Firestore duplicate failed, saving locally:', error);
    }

    addCard(duplicate);
    queryClient.invalidateQueries({ queryKey: ['cards'] });
    return duplicate;
  }, [addCard, queryClient, userId]);

  const toggleCardStatus = useCallback(async (cardId: string) => {
    const card = cards.find(c => c.id === cardId);
    if (card) {
      updateCardMutation.mutate({ cardId, updates: { isActive: !card.isActive } });
    }
  }, [cards, updateCardMutation]);

  return {
    cards,
    isLoading: isFetching,
    createCard: createCardMutation.mutate,
    updateCard: updateCardMutation.mutate,
    deleteCard: deleteCardMutation.mutate,
    duplicateCard,
    toggleCardStatus,
    isCreating: createCardMutation.isPending,
    isUpdating: updateCardMutation.isPending,
    isDeleting: deleteCardMutation.isPending,
  };
};
