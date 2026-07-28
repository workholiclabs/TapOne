import { v4 as uuidv4 } from 'uuid';
import { firebaseFirestore } from './firebase/firestore';
import { FIRESTORE_COLLECTIONS } from '../core/constants';

export interface EngagementEvent {
  id: string;
  cardId: string;
  cardOwnerId: string;
  eventType: 'view' | 'save' | 'share' | 'link_click' | 'contact_save' | 'qr_scan' | 'nfc_tap';
  metadata?: Record<string, unknown>;
  createdAt: string;
}

export interface EngagementMetrics {
  totalViews: number;
  totalSaves: number;
  totalShares: number;
  totalLinkClicks: number;
  totalContactSaves: number;
  totalQRScans: number;
  totalNFCTaps: number;
  conversionRate: number;
  avgEngagementPerView: number;
}

export interface EngagementTimelineEntry {
  date: string;
  views: number;
  saves: number;
  shares: number;
  linkClicks: number;
}

export async function trackEngagement(data: Omit<EngagementEvent, 'id' | 'createdAt'>): Promise<void> {
  const id = uuidv4();
  await firebaseFirestore.setDocument(FIRESTORE_COLLECTIONS.CARD_VIEWS, id, {
    id,
    ...data,
    createdAt: new Date().toISOString(),
  } as Record<string, unknown>);
}

export async function trackContactSave(cardId: string, cardOwnerId: string, viewerIp?: string): Promise<void> {
  const id = uuidv4();
  await firebaseFirestore.setDocument(FIRESTORE_COLLECTIONS.CARD_SAVES, id, {
    id,
    cardId,
    cardOwnerId,
    eventType: 'contact_save',
    viewerIp: viewerIp ?? 'unknown',
    createdAt: new Date().toISOString(),
  } as Record<string, unknown>);
}

export async function trackQRScan(cardId: string, cardOwnerId: string, scannedBy?: string): Promise<void> {
  const id = uuidv4();
  await firebaseFirestore.setDocument(FIRESTORE_COLLECTIONS.CARD_VIEWS, id, {
    id,
    cardId,
    cardOwnerId,
    eventType: 'qr_scan',
    scannedBy: scannedBy ?? 'unknown',
    createdAt: new Date().toISOString(),
  } as Record<string, unknown>);
}

export async function trackNFCTap(cardId: string, cardOwnerId: string, tappedBy?: string): Promise<void> {
  const id = uuidv4();
  await firebaseFirestore.setDocument(FIRESTORE_COLLECTIONS.CARD_VIEWS, id, {
    id,
    cardId,
    cardOwnerId,
    eventType: 'nfc_tap',
    tappedBy: tappedBy ?? 'unknown',
    createdAt: new Date().toISOString(),
  } as Record<string, unknown>);
}

export async function getEngagementMetrics(
  userId: string,
  period: '7d' | '30d' | '90d' | '1y'
): Promise<EngagementMetrics> {
  const { collection, query, getDocs, where } = await import('firebase/firestore');
  const config = await import('./firebase/config');

  const startDate = getStartDate(period);

  const viewsColl = collection(config.getFirestoreInstance(), FIRESTORE_COLLECTIONS.CARD_VIEWS);
  const viewsQ = query(viewsColl, where('cardOwnerId', '==', userId), where('createdAt', '>=', startDate));
  const viewsSnapshot = await getDocs(viewsQ);

  let totalViews = 0;
  let totalSaves = 0;
  let totalShares = 0;
  let totalLinkClicks = 0;
  let totalContactSaves = 0;
  let totalQRScans = 0;
  let totalNFCTaps = 0;

  viewsSnapshot.docs.forEach((doc) => {
    const data = doc.data();
    const eventType = data.eventType || 'view';
    switch (eventType) {
      case 'view': totalViews++; break;
      case 'share': totalShares++; break;
      case 'qr_scan': totalQRScans++; break;
      case 'nfc_tap': totalNFCTaps++; break;
      default: totalViews++;
    }
  });

  const savesColl = collection(config.getFirestoreInstance(), FIRESTORE_COLLECTIONS.CARD_SAVES);
  const savesQ = query(savesColl, where('cardOwnerId', '==', userId), where('createdAt', '>=', startDate));
  const savesSnapshot = await getDocs(savesQ);
  totalSaves = savesSnapshot.size;
  totalContactSaves = savesSnapshot.docs.filter((d) => d.data().eventType === 'contact_save').length;

  const linksColl = collection(config.getFirestoreInstance(), FIRESTORE_COLLECTIONS.CARD_LINKS);
  const linksQ = query(linksColl, where('cardOwnerId', '==', userId), where('createdAt', '>=', startDate));
  const linksSnapshot = await getDocs(linksQ);
  totalLinkClicks = linksSnapshot.size;

  const totalEngagements = totalViews + totalSaves + totalShares + totalLinkClicks + totalContactSaves + totalQRScans + totalNFCTaps;
  const conversionRate = totalViews > 0 ? ((totalSaves + totalContactSaves) / totalViews) * 100 : 0;
  const avgEngagementPerView = totalViews > 0 ? totalEngagements / totalViews : 0;

  return {
    totalViews,
    totalSaves,
    totalShares,
    totalLinkClicks,
    totalContactSaves,
    totalQRScans,
    totalNFCTaps,
    conversionRate: Math.round(conversionRate * 10) / 10,
    avgEngagementPerView: Math.round(avgEngagementPerView * 100) / 100,
  };
}

export async function getEngagementTimeline(
  userId: string,
  period: '7d' | '30d' | '90d' | '1y'
): Promise<EngagementTimelineEntry[]> {
  const { collection, query, getDocs, where, orderBy } = await import('firebase/firestore');
  const config = await import('./firebase/config');

  const days = period === '7d' ? 7 : period === '30d' ? 30 : period === '90d' ? 90 : 365;
  const startDate = new Date();
  startDate.setDate(startDate.getDate() - days);

  const viewsColl = collection(config.getFirestoreInstance(), FIRESTORE_COLLECTIONS.CARD_VIEWS);
  const viewsQ = query(
    viewsColl,
    where('cardOwnerId', '==', userId),
    where('createdAt', '>=', startDate.toISOString()),
    orderBy('createdAt', 'asc')
  );
  const snapshot = await getDocs(viewsQ);

  const dateMap = new Map<string, { views: number; saves: number; shares: number; linkClicks: number }>();

  snapshot.docs.forEach((doc) => {
    const data = doc.data();
    const date = data.createdAt?.substring(0, 10) ?? '';
    if (!dateMap.has(date)) {
      dateMap.set(date, { views: 0, saves: 0, shares: 0, linkClicks: 0 });
    }
    const entry = dateMap.get(date)!;
    const eventType = data.eventType || 'view';
    switch (eventType) {
      case 'view': entry.views++; break;
      case 'share': entry.shares++; break;
      default: entry.views++;
    }
  });

  const linksColl = collection(config.getFirestoreInstance(), FIRESTORE_COLLECTIONS.CARD_LINKS);
  const linksQ = query(
    linksColl,
    where('cardOwnerId', '==', userId),
    where('createdAt', '>=', startDate.toISOString()),
    orderBy('createdAt', 'asc')
  );
  const linksSnapshot = await getDocs(linksQ);
  linksSnapshot.docs.forEach((doc) => {
    const data = doc.data();
    const date = data.createdAt?.substring(0, 10) ?? '';
    if (!dateMap.has(date)) {
      dateMap.set(date, { views: 0, saves: 0, shares: 0, linkClicks: 0 });
    }
    dateMap.get(date)!.linkClicks++;
  });

  const result: EngagementTimelineEntry[] = [];
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const dateStr = d.toISOString().substring(0, 10);
    const entry = dateMap.get(dateStr);
    result.push({
      date: dateStr,
      views: entry?.views ?? 0,
      saves: entry?.saves ?? 0,
      shares: entry?.shares ?? 0,
      linkClicks: entry?.linkClicks ?? 0,
    });
  }

  return result;
}

function getStartDate(period: '7d' | '30d' | '90d' | '1y'): string {
  const date = new Date();
  const days = period === '7d' ? 7 : period === '30d' ? 30 : period === '90d' ? 90 : 365;
  date.setDate(date.getDate() - days);
  return date.toISOString();
}
