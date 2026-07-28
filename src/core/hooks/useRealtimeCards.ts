import { useEffect, useState } from 'react';
import { firebaseFirestore } from '../../services/firebase/firestore';
import { FIRESTORE_COLLECTIONS } from '../../core/constants';
import { where, orderBy } from 'firebase/firestore';
import { Card } from '../../types/card';

export function useRealtimeCards(userId: string | undefined) {
  const [cards, setCards] = useState<Card[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!userId) {
      setCards([]);
      setIsLoading(false);
      return;
    }

    setIsLoading(true);

    const unsubscribe = firebaseFirestore.subscribeToCollection<Card>(
      FIRESTORE_COLLECTIONS.CARDS,
      [where('userId', '==', userId), orderBy('createdAt', 'desc')],
      (data) => {
        setCards(data.filter((c) => !c.isArchived));
        setIsLoading(false);
      }
    );

    return () => {
      unsubscribe();
    };
  }, [userId]);

  return { cards, isLoading };
}

export function useRealtimeArchivedCards(userId: string | undefined) {
  const [cards, setCards] = useState<Card[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!userId) {
      setCards([]);
      setIsLoading(false);
      return;
    }

    setIsLoading(true);

    const unsubscribe = firebaseFirestore.subscribeToCollection<Card>(
      FIRESTORE_COLLECTIONS.CARDS,
      [where('userId', '==', userId), orderBy('createdAt', 'desc')],
      (data) => {
        setCards(data.filter((c) => c.isArchived));
        setIsLoading(false);
      }
    );

    return () => {
      unsubscribe();
    };
  }, [userId]);

  return { cards, isLoading };
}

export function useRealtimeCard(cardId: string | undefined) {
  const [card, setCard] = useState<Card | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!cardId) {
      setCard(null);
      setIsLoading(false);
      return;
    }

    setIsLoading(true);

    const unsubscribe = firebaseFirestore.subscribe<Card>(
      FIRESTORE_COLLECTIONS.CARDS,
      cardId,
      (data) => {
        setCard(data);
        setIsLoading(false);
      }
    );

    return () => {
      unsubscribe();
    };
  }, [cardId]);

  return { card, isLoading };
}
