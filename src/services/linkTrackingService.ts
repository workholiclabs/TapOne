import { v4 as uuidv4 } from 'uuid';
import { firebaseFirestore } from './firebase/firestore';
import { FIRESTORE_COLLECTIONS } from '../core/constants';

export interface LinkClickData {
  linkId: string;
  cardId: string;
  cardOwnerId: string;
  url: string;
  label?: string;
  position?: number;
}

export interface LinkClickEvent {
  id: string;
  linkId: string;
  cardId: string;
  cardOwnerId: string;
  url: string;
  label?: string;
  position?: number;
  viewerIp?: string;
  userAgent?: string;
  createdAt: string;
}

export interface LinkAnalytics {
  linkId: string;
  url: string;
  label: string;
  totalClicks: number;
  uniqueClicks: number;
  clicksToday: number;
  clicksThisWeek: number;
  clicksThisMonth: number;
  averageClicksPerDay: number;
}

export interface TopLink {
  linkId: string;
  url: string;
  label: string;
  clicks: number;
  percentage: number;
}

export async function trackLinkClickEvent(data: LinkClickData): Promise<void> {
  const id = uuidv4();
  await firebaseFirestore.setDocument(FIRESTORE_COLLECTIONS.CARD_LINKS, id, {
    id,
    linkId: data.linkId,
    cardId: data.cardId,
    cardOwnerId: data.cardOwnerId,
    url: data.url,
    label: data.label ?? '',
    position: data.position ?? 0,
    createdAt: new Date().toISOString(),
  } as Record<string, unknown>);
}

export async function getLinkClickAnalytics(
  cardId: string,
  linkId: string
): Promise<LinkAnalytics> {
  const { collection, query, getDocs, where } = await import('firebase/firestore');
  const config = await import('./firebase/config');

  const linksColl = collection(config.getFirestoreInstance(), FIRESTORE_COLLECTIONS.CARD_LINKS);
  const q = query(linksColl, where('cardId', '==', cardId), where('linkId', '==', linkId));
  const snapshot = await getDocs(q);

  const now = new Date();
  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate()).toISOString();
  const weekStart = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000).toISOString();
  const monthStart = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000).toISOString();

  let totalClicks = 0;
  let clicksToday = 0;
  let clicksThisWeek = 0;
  let clicksThisMonth = 0;
  const uniqueIps = new Set<string>();

  snapshot.docs.forEach((doc) => {
    const data = doc.data();
    totalClicks++;
    if (data.viewerIp) uniqueIps.add(data.viewerIp);
    if (data.createdAt >= todayStart) clicksToday++;
    if (data.createdAt >= weekStart) clicksThisWeek++;
    if (data.createdAt >= monthStart) clicksThisMonth++;
  });

  const firstClick = snapshot.docs.length > 0 ? snapshot.docs[0].data().createdAt : now.toISOString();
  const daysSinceFirst = Math.max(1, Math.ceil((now.getTime() - new Date(firstClick).getTime()) / (1000 * 60 * 60 * 24)));

  return {
    linkId,
    url: snapshot.docs.length > 0 ? snapshot.docs[0].data().url : '',
    label: snapshot.docs.length > 0 ? snapshot.docs[0].data().label : '',
    totalClicks,
    uniqueClicks: uniqueIps.size,
    clicksToday,
    clicksThisWeek,
    clicksThisMonth,
    averageClicksPerDay: Math.round((totalClicks / daysSinceFirst) * 10) / 10,
  };
}

export async function getTopLinks(
  cardId: string,
  limitCount: number = 10
): Promise<TopLink[]> {
  const { collection, query, getDocs, where } = await import('firebase/firestore');
  const config = await import('./firebase/config');

  const linksColl = collection(config.getFirestoreInstance(), FIRESTORE_COLLECTIONS.CARD_LINKS);
  const q = query(linksColl, where('cardId', '==', cardId));
  const snapshot = await getDocs(q);

  const linkClicks = new Map<string, { url: string; label: string; clicks: number }>();

  snapshot.docs.forEach((doc) => {
    const data = doc.data();
    const linkId = data.linkId || data.url;
    const existing = linkClicks.get(linkId);
    if (existing) {
      existing.clicks++;
    } else {
      linkClicks.set(linkId, {
        url: data.url,
        label: data.label || data.url,
        clicks: 1,
      });
    }
  });

  const totalClicks = Array.from(linkClicks.values()).reduce((sum, l) => sum + l.clicks, 0);

  return Array.from(linkClicks.entries())
    .map(([linkId, data]) => ({
      linkId,
      url: data.url,
      label: data.label,
      clicks: data.clicks,
      percentage: totalClicks > 0 ? Math.round((data.clicks / totalClicks) * 1000) / 10 : 0,
    }))
    .sort((a, b) => b.clicks - a.clicks)
    .slice(0, limitCount);
}

export async function getLinkClickTimeline(
  cardId: string,
  linkId: string,
  days: number = 30
): Promise<{ date: string; clicks: number }[]> {
  const { collection, query, getDocs, where, orderBy } = await import('firebase/firestore');
  const config = await import('./firebase/config');

  const startDate = new Date();
  startDate.setDate(startDate.getDate() - days);

  const linksColl = collection(config.getFirestoreInstance(), FIRESTORE_COLLECTIONS.CARD_LINKS);
  const q = query(
    linksColl,
    where('cardId', '==', cardId),
    where('linkId', '==', linkId),
    where('createdAt', '>=', startDate.toISOString()),
    orderBy('createdAt', 'asc')
  );
  const snapshot = await getDocs(q);

  const dateMap = new Map<string, number>();
  snapshot.docs.forEach((doc) => {
    const data = doc.data();
    const date = data.createdAt?.substring(0, 10) ?? '';
    dateMap.set(date, (dateMap.get(date) ?? 0) + 1);
  });

  const result: { date: string; clicks: number }[] = [];
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const dateStr = d.toISOString().substring(0, 10);
    result.push({
      date: dateStr,
      clicks: dateMap.get(dateStr) ?? 0,
    });
  }

  return result;
}
