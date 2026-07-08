import { useCallback } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useCardStore } from '../../store/cardStore';
import { Card } from '../../types/card';
import { generateId, generateSlug } from '../../utils/helpers';
import { firebaseFirestore } from '../../services/firebase/firestore';
import { firebaseAnalytics } from '../../services/firebase/analytics';
import { FIRESTORE_COLLECTIONS } from '../constants';
import { useAuthStore } from '../../store/authStore';

export const useCards = () => {
  const { cards, setCards, addCard, updateCard, removeCard } = useCardStore();
  const { user } = useAuthStore();
  const queryClient = useQueryClient();

  const { isLoading: isFetching } = useQuery({
    queryKey: ['cards', user?.uid],
    queryFn: async () => {
      if (!user?.uid) return [];
      try {
        const result = await firebaseFirestore.getDocuments<Card>(
          FIRESTORE_COLLECTIONS.CARDS
        );
        const userCards = result
          .filter((card: Card) => card.userId === user.uid)
          .sort((a: Card, b: Card) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
        setCards(userCards);
        return userCards;
      } catch {
        return [];
      }
    },
    enabled: !!user?.uid,
  });

  const createCardMutation = useMutation({
    mutationFn: async (cardData: Partial<Card>) => {
      const id = generateId();
      const slug = generateSlug(cardData.title || 'untitled');
      const newCard: Card = {
        id,
        userId: user?.uid || '',
        title: cardData.title || 'Untitled Card',
        slug,
        templateId: cardData.templateId || 'modern',
        isActive: true,
        isPublic: true,
        profile: cardData.profile || {
          name: user?.displayName || '',
          jobTitle: '',
          company: '',
          bio: '',
          avatar: null,
          coverImage: null,
          email: user?.email || '',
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
      await firebaseFirestore.setDocument(FIRESTORE_COLLECTIONS.CARDS, id, newCard);
      firebaseAnalytics.track.cardCreated(id);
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
      await firebaseFirestore.updateDocument(FIRESTORE_COLLECTIONS.CARDS, cardId, updatedData);
      return { cardId, updates: updatedData };
    },
    onSuccess: ({ cardId, updates }) => {
      updateCard(cardId, updates);
      queryClient.invalidateQueries({ queryKey: ['cards'] });
    },
  });

  const deleteCardMutation = useMutation({
    mutationFn: async (cardId: string) => {
      await firebaseFirestore.deleteDocument(FIRESTORE_COLLECTIONS.CARDS, cardId);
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
      title: card.title + ' (Copy)',
      slug,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    await firebaseFirestore.setDocument(FIRESTORE_COLLECTIONS.CARDS, id, duplicate);
    addCard(duplicate);
    queryClient.invalidateQueries({ queryKey: ['cards'] });
    return duplicate;
  }, [addCard, queryClient]);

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
