import { useEffect, useState } from 'react';
import { firebaseFirestore } from '../../services/firebase/firestore';
import { FIRESTORE_COLLECTIONS } from '../../core/constants';
import { where, orderBy } from 'firebase/firestore';
import { Lead } from '../../types/leads';

export function useRealtimeLeads(userId: string | undefined) {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!userId) {
      setLeads([]);
      setIsLoading(false);
      return;
    }

    setIsLoading(true);

    const unsubscribe = firebaseFirestore.subscribeToCollection<Lead>(
      FIRESTORE_COLLECTIONS.LEADS,
      [where('userId', '==', userId), orderBy('createdAt', 'desc')],
      (data) => {
        setLeads(data);
        setIsLoading(false);
      }
    );

    return () => {
      unsubscribe();
    };
  }, [userId]);

  return { leads, isLoading };
}

export function useRealtimeLead(leadId: string | undefined) {
  const [lead, setLead] = useState<Lead | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!leadId) {
      setLead(null);
      setIsLoading(false);
      return;
    }

    setIsLoading(true);

    const unsubscribe = firebaseFirestore.subscribe<Lead>(
      FIRESTORE_COLLECTIONS.LEADS,
      leadId,
      (data) => {
        setLead(data);
        setIsLoading(false);
      }
    );

    return () => {
      unsubscribe();
    };
  }, [leadId]);

  return { lead, isLoading };
}
