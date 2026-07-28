import { useQuery } from '@tanstack/react-query';
import { firebaseFirestore } from '../../services/firebase/firestore';
import { FIRESTORE_COLLECTIONS } from '../constants';
import { CardTemplate } from '../../types/card';

const TEMPLATES_QUERY_KEY = 'templates';

export function useTemplates() {
  return useQuery({
    queryKey: [TEMPLATES_QUERY_KEY],
    queryFn: async (): Promise<CardTemplate[]> => {
      const templates = await firebaseFirestore.getDocuments<CardTemplate>(
        FIRESTORE_COLLECTIONS.TEMPLATES
      );
      return templates;
    },
    staleTime: 60 * 60 * 1000,
    gcTime: 2 * 60 * 60 * 1000,
  });
}

export function useTemplatesByCategory(category: string | undefined) {
  return useQuery({
    queryKey: [TEMPLATES_QUERY_KEY, 'category', category],
    queryFn: async (): Promise<CardTemplate[]> => {
      if (!category) return [];
      const { where } = await import('firebase/firestore');
      const templates = await firebaseFirestore.getDocuments<CardTemplate>(
        FIRESTORE_COLLECTIONS.TEMPLATES,
        [where('category', '==', category)]
      );
      return templates;
    },
    enabled: !!category,
    staleTime: 60 * 60 * 1000,
  });
}

export function useFeaturedTemplates() {
  return useQuery({
    queryKey: [TEMPLATES_QUERY_KEY, 'featured'],
    queryFn: async (): Promise<CardTemplate[]> => {
      const { where } = await import('firebase/firestore');
      const templates = await firebaseFirestore.getDocuments<CardTemplate>(
        FIRESTORE_COLLECTIONS.TEMPLATES,
        [where('isPremium', '==', false)]
      );
      return templates;
    },
    staleTime: 60 * 60 * 1000,
  });
}
