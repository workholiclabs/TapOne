import { firebaseFirestore } from './firebase/firestore';
import { FIRESTORE_COLLECTIONS } from '../core/constants';
import { Lead } from '../types/leads';
import { Card } from '../types/card';
import { Notification } from '../types/notifications';

export interface DashboardData {
  totalCards: number;
  activeCards: number;
  archivedCards: number;
  totalViews: number;
  totalShares: number;
  totalLeads: number;
  recentActivity: DashboardActivity[];
}

export interface DashboardActivity {
  id: string;
  type: 'lead' | 'notification' | 'card_view';
  title: string;
  subtitle: string;
  timestamp: string;
  icon: string;
  color: string;
}

export async function getDashboardData(userId: string): Promise<DashboardData> {
  const { collection, query, getDocs, where, orderBy, limit } = await import('firebase/firestore');
  const config = await import('./firebase/config');

  const [cardsSnap, leadsSnap, viewsSnap, notificationsSnap] = await Promise.all([
    getDocs(
      query(
        collection(config.getFirestoreInstance(), FIRESTORE_COLLECTIONS.CARDS),
        where('userId', '==', userId)
      )
    ),
    getDocs(
      query(
        collection(config.getFirestoreInstance(), FIRESTORE_COLLECTIONS.LEADS),
        where('userId', '==', userId)
      )
    ),
    getDocs(
      query(
        collection(config.getFirestoreInstance(), FIRESTORE_COLLECTIONS.CARD_VIEWS),
        where('cardOwnerId', '==', userId)
      )
    ),
    getDocs(
      query(
        collection(config.getFirestoreInstance(), FIRESTORE_COLLECTIONS.NOTIFICATIONS),
        where('userId', '==', userId),
        orderBy('createdAt', 'desc'),
        limit(5)
      )
    ),
  ]);

  let activeCards = 0;
  let archivedCards = 0;
  cardsSnap.docs.forEach((doc) => {
    const data = doc.data() as Card;
    if (data.isArchived) archivedCards++;
    else activeCards++;
  });

  const recentActivity: DashboardActivity[] = [];

  notificationsSnap.docs.forEach((doc) => {
    const data = doc.data() as Notification;
    recentActivity.push({
      id: doc.id,
      type: 'notification',
      title: data.title,
      subtitle: data.body,
      timestamp: data.createdAt,
      icon: 'notifications-outline',
      color: '#2563EB',
    });
  });

  recentActivity.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

  return {
    totalCards: cardsSnap.size,
    activeCards,
    archivedCards,
    totalViews: viewsSnap.size,
    totalShares: 0,
    totalLeads: leadsSnap.size,
    recentActivity: recentActivity.slice(0, 5),
  };
}
