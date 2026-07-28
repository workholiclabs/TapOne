import { useQuery } from '@tanstack/react-query';
import { firebaseFirestore } from '../../services/firebase/firestore';
import { FIRESTORE_COLLECTIONS } from '../constants';
import { Card } from '../../types/card';
import { Lead } from '../../types/leads';

export function useSearchCards(userId: string | undefined, searchQuery: string) {
  return useQuery({
    queryKey: ['searchCards', userId, searchQuery],
    queryFn: async (): Promise<Card[]> => {
      if (!userId || !searchQuery) return [];
      const { where } = await import('firebase/firestore');
      const allCards = await firebaseFirestore.getDocuments<Card>(
        FIRESTORE_COLLECTIONS.CARDS,
        [where('userId', '==', userId)]
      );
      const queryLower = searchQuery.toLowerCase();
      return allCards.filter(
        (card) =>
          card.title?.toLowerCase().includes(queryLower) ||
          card.profile?.name?.toLowerCase().includes(queryLower) ||
          card.profile?.company?.toLowerCase().includes(queryLower)
      );
    },
    enabled: !!userId && searchQuery.length > 0,
    staleTime: 10 * 1000,
  });
}

export function useSearchLeads(userId: string | undefined, searchQuery: string) {
  return useQuery({
    queryKey: ['searchLeadsList', userId, searchQuery],
    queryFn: async (): Promise<Lead[]> => {
      if (!userId || !searchQuery) return [];
      const { where } = await import('firebase/firestore');
      const allLeads = await firebaseFirestore.getDocuments<Lead>(
        FIRESTORE_COLLECTIONS.LEADS,
        [where('userId', '==', userId)]
      );
      const queryLower = searchQuery.toLowerCase();
      return allLeads.filter(
        (lead) =>
          lead.name.toLowerCase().includes(queryLower) ||
          lead.email.toLowerCase().includes(queryLower) ||
          lead.company?.toLowerCase().includes(queryLower)
      );
    },
    enabled: !!userId && searchQuery.length > 0,
    staleTime: 10 * 1000,
  });
}

export function useSearchAll(userId: string | undefined, searchQuery: string) {
  const cards = useSearchCards(userId, searchQuery);
  const leads = useSearchLeads(userId, searchQuery);

  return {
    cards: cards.data ?? [],
    leads: leads.data ?? [],
    isLoading: cards.isLoading || leads.isLoading,
  };
}
