import { useEffect, useState } from 'react';
import { firebaseFirestore } from '../../services/firebase/firestore';
import { FIRESTORE_COLLECTIONS } from '../../core/constants';
import { where, orderBy } from 'firebase/firestore';

export interface RealtimeAnalyticsEvent {
  id: string;
  cardId: string;
  cardOwnerId: string;
  eventType: string;
  createdAt: string;
  [key: string]: unknown;
}

export function useRealtimeAnalytics(userId: string | undefined) {
  const [events, setEvents] = useState<RealtimeAnalyticsEvent[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!userId) {
      setEvents([]);
      setIsLoading(false);
      return;
    }

    setIsLoading(true);

    const unsubscribe = firebaseFirestore.subscribeToCollection<RealtimeAnalyticsEvent>(
      FIRESTORE_COLLECTIONS.CARD_VIEWS,
      [where('cardOwnerId', '==', userId), orderBy('createdAt', 'desc')],
      (data) => {
        setEvents(data.slice(0, 100));
        setIsLoading(false);
      }
    );

    return () => {
      unsubscribe();
    };
  }, [userId]);

  return { events, isLoading };
}

export function useRealtimeCardAnalytics(cardId: string | undefined) {
  const [events, setEvents] = useState<RealtimeAnalyticsEvent[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!cardId) {
      setEvents([]);
      setIsLoading(false);
      return;
    }

    setIsLoading(true);

    const unsubscribe = firebaseFirestore.subscribeToCollection<RealtimeAnalyticsEvent>(
      FIRESTORE_COLLECTIONS.CARD_VIEWS,
      [where('cardId', '==', cardId), orderBy('createdAt', 'desc')],
      (data) => {
        setEvents(data.slice(0, 50));
        setIsLoading(false);
      }
    );

    return () => {
      unsubscribe();
    };
  }, [cardId]);

  return { events, isLoading };
}
