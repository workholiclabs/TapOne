import { useEffect, useState } from 'react';
import { firebaseFirestore } from '../../services/firebase/firestore';

export function useRealtimeDoc<T>(collectionName: string, docId: string | undefined) {
  const [data, setData] = useState<T | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    if (!docId) {
      setData(null);
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    setError(null);

    const unsubscribe = firebaseFirestore.subscribe<T>(
      collectionName,
      docId,
      (docData) => {
        setData(docData);
        setIsLoading(false);
      }
    );

    return () => {
      unsubscribe();
    };
  }, [collectionName, docId]);

  return { data, isLoading, error };
}
