import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useCardStore } from '../../store/cardStore';
import { Card } from '../../types/card';
import { generateId, generateSlug } from '../../utils/helpers';
import { dummyCards } from '../../data/cards';

export const useCards = () => {
  const { cards, setCards, addCard, updateCard, removeCard, setLoading } = useCardStore();
  const queryClient = useQueryClient();

  const { isLoading: isFetching } = useQuery({
    queryKey: ['cards'],
    queryFn: async () => {
      // Mock fetch - in production, replace with Firebase Firestore
      await new Promise((resolve) => setTimeout(resolve, 300));
      setCards(dummyCards);
      return dummyCards;
    },
  });

  const createCardMutation = useMutation({
    mutationFn: async (cardData: Partial<Card>) => {
      // Mock create - in production, replace with Firebase Firestore
      await new Promise((resolve) => setTimeout(resolve, 500));
      const id = generateId();
      const slug = generateSlug(cardData.title || 'untitled');
      const newCard: Card = {
        id,
        userId: cardData.userId || '',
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
            primaryColor: '#7C3AED',
            backgroundColor: '#FFFFFF',
            textColor: '#111827',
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
      return newCard;
    },
    onSuccess: (newCard) => {
      addCard(newCard);
      queryClient.invalidateQueries({ queryKey: ['cards'] });
    },
  });

  const updateCardMutation = useMutation({
    mutationFn: async ({ cardId, updates }: { cardId: string; updates: Partial<Card> }) => {
      // Mock update - in production, replace with Firebase Firestore
      await new Promise((resolve) => setTimeout(resolve, 300));
      return { cardId, updates };
    },
    onSuccess: ({ cardId, updates }) => {
      updateCard(cardId, updates);
      queryClient.invalidateQueries({ queryKey: ['cards'] });
    },
  });

  const deleteCardMutation = useMutation({
    mutationFn: async (cardId: string) => {
      // Mock delete - in production, replace with Firebase Firestore
      await new Promise((resolve) => setTimeout(resolve, 300));
      return cardId;
    },
    onSuccess: (cardId) => {
      removeCard(cardId);
      queryClient.invalidateQueries({ queryKey: ['cards'] });
    },
  });

  return {
    cards,
    isLoading: isFetching,
    createCard: createCardMutation.mutate,
    updateCard: updateCardMutation.mutate,
    deleteCard: deleteCardMutation.mutate,
    isCreating: createCardMutation.isPending,
    isUpdating: updateCardMutation.isPending,
    isDeleting: deleteCardMutation.isPending,
  };
};
