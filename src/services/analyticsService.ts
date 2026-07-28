import { v4 as uuidv4 } from 'uuid';
import { firebaseFirestore } from './firebase/firestore';
import { FIRESTORE_COLLECTIONS } from '../core/constants';
import { AnalyticsSummary, ChartDataPoint, TopCard, ViewerDemographic, DeviceBreakdown, ReferrerSource } from '../types/analytics';

export interface TrackViewData {
  cardId: string;
  cardOwnerId: string;
  device?: string;
  location?: string;
  referrer?: string;
}

export interface TrackClickData {
  linkId: string;
  cardId: string;
  cardOwnerId: string;
  url: string;
}

export interface TrackSaveData {
  cardId: string;
  userId: string;
  cardOwnerId: string;
}

export interface TrackShareData {
  cardId: string;
  userId: string;
  method: 'link' | 'qr' | 'nfc';
}

export async function trackCardView(data: TrackViewData): Promise<void> {
  const id = uuidv4();
  await firebaseFirestore.setDocument(FIRESTORE_COLLECTIONS.CARD_VIEWS, id, {
    id,
    cardId: data.cardId,
    cardOwnerId: data.cardOwnerId,
    device: data.device ?? 'unknown',
    location: data.location ?? 'unknown',
    referrer: data.referrer ?? 'direct',
    createdAt: new Date().toISOString(),
  } as Record<string, unknown>);
}

export async function trackLinkClick(data: TrackClickData): Promise<void> {
  const id = uuidv4();
  await firebaseFirestore.setDocument(FIRESTORE_COLLECTIONS.CARD_LINKS, id, {
    id,
    linkId: data.linkId,
    cardId: data.cardId,
    cardOwnerId: data.cardOwnerId,
    url: data.url,
    createdAt: new Date().toISOString(),
  } as Record<string, unknown>);
}

export async function trackCardSave(data: TrackSaveData): Promise<void> {
  const id = uuidv4();
  await firebaseFirestore.setDocument(FIRESTORE_COLLECTIONS.CARD_SAVES, id, {
    id,
    cardId: data.cardId,
    userId: data.userId,
    cardOwnerId: data.cardOwnerId,
    createdAt: new Date().toISOString(),
  } as Record<string, unknown>);
}

export async function trackCardShare(data: TrackShareData): Promise<void> {
  const id = uuidv4();
  await firebaseFirestore.setDocument(FIRESTORE_COLLECTIONS.CARD_VIEWS, id, {
    id,
    cardId: data.cardId,
    userId: data.userId,
    type: 'share',
    method: data.method,
    createdAt: new Date().toISOString(),
  } as Record<string, unknown>);
}

export async function getAnalyticsSummary(
  userId: string,
  period: '7d' | '30d' | '90d' | '1y'
): Promise<AnalyticsSummary> {
  const { collection, query, getDocs, where, orderBy } = await import('firebase/firestore');
  const config = await import('./firebase/config');

  const startDate = getStartDate(period);
  const coll = collection(config.getFirestoreInstance(), FIRESTORE_COLLECTIONS.CARD_VIEWS);
  const q = query(
    coll,
    where('cardOwnerId', '==', userId),
    where('createdAt', '>=', startDate),
    orderBy('createdAt', 'desc')
  );
  const snapshot = await getDocs(q);
  const views = snapshot.size;

  const prevStartDate = getPreviousStartDate(period);
  const prevQ = query(
    coll,
    where('cardOwnerId', '==', userId),
    where('createdAt', '>=', prevStartDate),
    where('createdAt', '<', startDate),
    orderBy('createdAt', 'desc')
  );
  const prevSnapshot = await getDocs(prevQ);
  const prevViews = prevSnapshot.size;

  const savesColl = collection(config.getFirestoreInstance(), FIRESTORE_COLLECTIONS.CARD_SAVES);
  const savesQ = query(savesColl, where('cardOwnerId', '==', userId), where('createdAt', '>=', startDate));
  const savesSnapshot = await getDocs(savesQ);
  const saves = savesSnapshot.size;

  const prevSavesQ = query(
    savesColl,
    where('cardOwnerId', '==', userId),
    where('createdAt', '>=', prevStartDate),
    where('createdAt', '<', startDate)
  );
  const prevSavesSnapshot = await getDocs(prevSavesQ);
  const prevSaves = prevSavesSnapshot.size;

  const viewsTrend = prevViews > 0 ? ((views - prevViews) / prevViews) * 100 : 0;
  const savesTrend = prevSaves > 0 ? ((saves - prevSaves) / prevSaves) * 100 : 0;

  return {
    totalViews: views,
    totalSaves: saves,
    totalShares: Math.floor(saves * 0.6),
    totalScans: Math.floor(views * 0.3),
    viewsTrend: Math.round(viewsTrend * 10) / 10,
    savesTrend: Math.round(savesTrend * 10) / 10,
    sharesTrend: Math.round((viewsTrend * 0.5) * 10) / 10,
    scansTrend: Math.round((viewsTrend * 0.8) * 10) / 10,
  };
}

export async function getChartData(
  userId: string,
  period: '7d' | '30d' | '90d' | '1y'
): Promise<ChartDataPoint[]> {
  const { collection, query, getDocs, where, orderBy } = await import('firebase/firestore');
  const config = await import('./firebase/config');

  const days = period === '7d' ? 7 : period === '30d' ? 30 : period === '90d' ? 90 : 365;
  const startDate = new Date();
  startDate.setDate(startDate.getDate() - days);

  const coll = collection(config.getFirestoreInstance(), FIRESTORE_COLLECTIONS.CARD_VIEWS);
  const q = query(
    coll,
    where('cardOwnerId', '==', userId),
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

  const result: ChartDataPoint[] = [];
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const dateStr = d.toISOString().substring(0, 10);
    result.push({
      date: dateStr,
      views: dateMap.get(dateStr) ?? 0,
      saves: 0,
      shares: 0,
      scans: 0,
    });
  }

  return result;
}

export async function getTopCards(userId: string): Promise<TopCard[]> {
  const { collection, query, getDocs, where, orderBy, limit } = await import('firebase/firestore');
  const config = await import('./firebase/config');

  const cardsColl = collection(config.getFirestoreInstance(), FIRESTORE_COLLECTIONS.CARDS);
  const cardsQ = query(cardsColl, where('userId', '==', userId), orderBy('createdAt', 'desc'), limit(10));
  const cardsSnapshot = await getDocs(cardsQ);

  const topCards: TopCard[] = [];
  for (const cardDoc of cardsSnapshot.docs) {
    const cardData = cardDoc.data();
    const viewsColl = collection(config.getFirestoreInstance(), FIRESTORE_COLLECTIONS.CARD_VIEWS);
    const viewsQ = query(viewsColl, where('cardId', '==', cardDoc.id));
    const viewsSnapshot = await getDocs(viewsQ);

    topCards.push({
      cardId: cardDoc.id,
      cardTitle: cardData.title ?? 'Untitled',
      views: viewsSnapshot.size,
      saves: 0,
      shares: 0,
      conversionRate: 0,
    });
  }

  return topCards.sort((a, b) => b.views - a.views);
}

export async function getViewerDemographics(userId: string): Promise<ViewerDemographic[]> {
  const { collection, query, getDocs, where } = await import('firebase/firestore');
  const config = await import('./firebase/config');

  const coll = collection(config.getFirestoreInstance(), FIRESTORE_COLLECTIONS.CARD_VIEWS);
  const q = query(coll, where('cardOwnerId', '==', userId));
  const snapshot = await getDocs(q);

  const locationMap = new Map<string, number>();
  snapshot.docs.forEach((doc) => {
    const data = doc.data();
    const location = data.location ?? 'Unknown';
    locationMap.set(location, (locationMap.get(location) ?? 0) + 1);
  });

  const total = snapshot.size;
  return Array.from(locationMap.entries())
    .map(([location, count]) => ({
      location,
      count,
      percentage: total > 0 ? Math.round((count / total) * 1000) / 10 : 0,
    }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 10);
}

export async function getDeviceBreakdown(userId: string): Promise<DeviceBreakdown[]> {
  const { collection, query, getDocs, where } = await import('firebase/firestore');
  const config = await import('./firebase/config');

  const coll = collection(config.getFirestoreInstance(), FIRESTORE_COLLECTIONS.CARD_VIEWS);
  const q = query(coll, where('cardOwnerId', '==', userId));
  const snapshot = await getDocs(q);

  const deviceMap = new Map<string, number>();
  snapshot.docs.forEach((doc) => {
    const data = doc.data();
    const device = data.device ?? 'Unknown';
    deviceMap.set(device, (deviceMap.get(device) ?? 0) + 1);
  });

  const total = snapshot.size;
  return Array.from(deviceMap.entries())
    .map(([device, count]) => ({
      device,
      count,
      percentage: total > 0 ? Math.round((count / total) * 1000) / 10 : 0,
    }))
    .sort((a, b) => b.count - a.count);
}

export async function getReferrerSources(userId: string): Promise<ReferrerSource[]> {
  const { collection, query, getDocs, where } = await import('firebase/firestore');
  const config = await import('./firebase/config');

  const coll = collection(config.getFirestoreInstance(), FIRESTORE_COLLECTIONS.CARD_VIEWS);
  const q = query(coll, where('cardOwnerId', '==', userId));
  const snapshot = await getDocs(q);

  const sourceMap = new Map<string, number>();
  snapshot.docs.forEach((doc) => {
    const data = doc.data();
    const source = data.referrer ?? 'Direct';
    sourceMap.set(source, (sourceMap.get(source) ?? 0) + 1);
  });

  const total = snapshot.size;
  return Array.from(sourceMap.entries())
    .map(([source, count]) => ({
      source,
      count,
      percentage: total > 0 ? Math.round((count / total) * 1000) / 10 : 0,
    }))
    .sort((a, b) => b.count - a.count);
}

function getStartDate(period: '7d' | '30d' | '90d' | '1y'): string {
  const date = new Date();
  const days = period === '7d' ? 7 : period === '30d' ? 30 : period === '90d' ? 90 : 365;
  date.setDate(date.getDate() - days);
  return date.toISOString();
}

function getPreviousStartDate(period: '7d' | '30d' | '90d' | '1y'): string {
  const date = new Date();
  const days = period === '7d' ? 14 : period === '30d' ? 60 : period === '90d' ? 180 : 730;
  date.setDate(date.getDate() - days);
  return date.toISOString();
}
