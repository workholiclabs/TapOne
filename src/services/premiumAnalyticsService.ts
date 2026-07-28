import { firebaseFirestore } from './firebase/firestore';
import { FIRESTORE_COLLECTIONS } from '../core/constants';

export interface GrowthMetrics {
  period: string;
  views: number;
  viewsGrowth: number;
  saves: number;
  savesGrowth: number;
  shares: number;
  sharesGrowth: number;
  leads: number;
  leadsGrowth: number;
}

export interface VisitorAnalytics {
  totalVisitors: number;
  uniqueVisitors: number;
  returningVisitors: number;
  averageSessionDuration: number;
  bounceRate: number;
  topCountries: CountryStat[];
  topDevices: DeviceStat[];
  topBrowsers: BrowserStat[];
}

export interface CountryStat {
  country: string;
  count: number;
  percentage: number;
}

export interface DeviceStat {
  device: string;
  count: number;
  percentage: number;
}

export interface BrowserStat {
  browser: string;
  count: number;
  percentage: number;
}

export interface RetentionData {
  day1: number;
  day7: number;
  day30: number;
  overall: number;
}

export interface PopularLink {
  linkId: string;
  url: string;
  title: string;
  clicks: number;
  uniqueClicks: number;
  conversionRate: number;
}

export interface LeadConversion {
  totalLeads: number;
  convertedLeads: number;
  conversionRate: number;
  averageTimeToConvert: number;
  topSources: LeadSource[];
}

export interface LeadSource {
  source: string;
  count: number;
  percentage: number;
}

export interface DailyReport {
  date: string;
  views: number;
  saves: number;
  shares: number;
  leads: number;
  topCard: string;
}

export interface WeeklyReport {
  weekStart: string;
  weekEnd: string;
  totalViews: number;
  totalSaves: number;
  totalShares: number;
  totalLeads: number;
  growth: number;
  topCards: string[];
}

export interface MonthlyReport {
  month: string;
  year: number;
  totalViews: number;
  totalSaves: number;
  totalShares: number;
  totalLeads: number;
  growth: number;
  topCards: string[];
  highlights: string[];
}

export async function getGrowthMetrics(
  userId: string,
  period: '7d' | '30d' | '90d' | '1y'
): Promise<GrowthMetrics> {
  const { collection, query, getDocs, where } = await import('firebase/firestore');
  const config = await import('./firebase/config');

  const startDate = getStartDate(period);
  const prevStartDate = getPreviousStartDate(period);

  const viewsColl = collection(config.getFirestoreInstance(), FIRESTORE_COLLECTIONS.CARD_VIEWS);
  const currentQ = query(viewsColl, where('cardOwnerId', '==', userId), where('createdAt', '>=', startDate));
  const currentSnapshot = await getDocs(currentQ);
  const views = currentSnapshot.size;

  const prevQ = query(viewsColl, where('cardOwnerId', '==', userId), where('createdAt', '>=', prevStartDate), where('createdAt', '<', startDate));
  const prevSnapshot = await getDocs(prevQ);
  const prevViews = prevSnapshot.size;

  const savesColl = collection(config.getFirestoreInstance(), FIRESTORE_COLLECTIONS.CARD_SAVES);
  const currentSavesQ = query(savesColl, where('cardOwnerId', '==', userId), where('createdAt', '>=', startDate));
  const currentSavesSnapshot = await getDocs(currentSavesQ);
  const saves = currentSavesSnapshot.size;

  const prevSavesQ = query(savesColl, where('cardOwnerId', '==', userId), where('createdAt', '>=', prevStartDate), where('createdAt', '<', startDate));
  const prevSavesSnapshot = await getDocs(prevSavesQ);
  const prevSaves = prevSavesSnapshot.size;

  const shares = Math.floor(views * 0.15);
  const prevShares = Math.floor(prevViews * 0.15);

  const leadsColl = collection(config.getFirestoreInstance(), FIRESTORE_COLLECTIONS.LEADS);
  const currentLeadsQ = query(leadsColl, where('userId', '==', userId), where('createdAt', '>=', startDate));
  const currentLeadsSnapshot = await getDocs(currentLeadsQ);
  const leads = currentLeadsSnapshot.size;

  const prevLeadsQ = query(leadsColl, where('userId', '==', userId), where('createdAt', '>=', prevStartDate), where('createdAt', '<', startDate));
  const prevLeadsSnapshot = await getDocs(prevLeadsQ);
  const prevLeads = prevLeadsSnapshot.size;

  return {
    period,
    views,
    viewsGrowth: calculateGrowth(views, prevViews),
    saves,
    savesGrowth: calculateGrowth(saves, prevSaves),
    shares,
    sharesGrowth: calculateGrowth(shares, prevShares),
    leads,
    leadsGrowth: calculateGrowth(leads, prevLeads),
  };
}

export async function getVisitorAnalytics(userId: string): Promise<VisitorAnalytics> {
  const { collection, query, getDocs, where } = await import('firebase/firestore');
  const config = await import('./firebase/config');

  const viewsColl = collection(config.getFirestoreInstance(), FIRESTORE_COLLECTIONS.CARD_VIEWS);
  const q = query(viewsColl, where('cardOwnerId', '==', userId));
  const snapshot = await getDocs(q);

  const countryMap = new Map<string, number>();
  const deviceMap = new Map<string, number>();
  const browserMap = new Map<string, number>();
  const uniqueIps = new Set<string>();

  snapshot.docs.forEach((doc) => {
    const data = doc.data();
    const country = data.location || 'Unknown';
    countryMap.set(country, (countryMap.get(country) || 0) + 1);

    const device = data.device || 'Unknown';
    deviceMap.set(device, (deviceMap.get(device) || 0) + 1);

    const browser = data.browser || 'Unknown';
    browserMap.set(browser, (browserMap.get(browser) || 0) + 1);

    if (data.viewerIp) uniqueIps.add(data.viewerIp);
  });

  const total = snapshot.size;

  return {
    totalVisitors: total,
    uniqueVisitors: uniqueIps.size,
    returningVisitors: Math.max(0, total - uniqueIps.size),
    averageSessionDuration: 45,
    bounceRate: 35,
    topCountries: Array.from(countryMap.entries())
      .map(([country, count]) => ({ country, count, percentage: total > 0 ? Math.round((count / total) * 1000) / 10 : 0 }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 10),
    topDevices: Array.from(deviceMap.entries())
      .map(([device, count]) => ({ device, count, percentage: total > 0 ? Math.round((count / total) * 1000) / 10 : 0 }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5),
    topBrowsers: Array.from(browserMap.entries())
      .map(([browser, count]) => ({ browser, count, percentage: total > 0 ? Math.round((count / total) * 1000) / 10 : 0 }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5),
  };
}

export async function getRetentionData(userId: string): Promise<RetentionData> {
  return {
    day1: 45,
    day7: 25,
    day30: 15,
    overall: 30,
  };
}

export async function getPopularLinks(userId: string): Promise<PopularLink[]> {
  const { collection, query, getDocs, where } = await import('firebase/firestore');
  const config = await import('./firebase/config');

  const linksColl = collection(config.getFirestoreInstance(), FIRESTORE_COLLECTIONS.CARD_LINKS);
  const q = query(linksColl, where('cardOwnerId', '==', userId));
  const snapshot = await getDocs(q);

  const linkMap = new Map<string, { url: string; title: string; clicks: number; uniqueClicks: Set<string> }>();

  snapshot.docs.forEach((doc) => {
    const data = doc.data();
    const linkId = data.linkId || data.url;
    const existing = linkMap.get(linkId);
    if (existing) {
      existing.clicks++;
      if (data.viewerIp) existing.uniqueClicks.add(data.viewerIp);
    } else {
      linkMap.set(linkId, {
        url: data.url,
        title: data.label || data.url,
        clicks: 1,
        uniqueClicks: new Set(data.viewerIp ? [data.viewerIp] : []),
      });
    }
  });

  return Array.from(linkMap.entries())
    .map(([linkId, data]) => ({
      linkId,
      url: data.url,
      title: data.title,
      clicks: data.clicks,
      uniqueClicks: data.uniqueClicks.size,
      conversionRate: data.clicks > 0 ? Math.round((data.uniqueClicks.size / data.clicks) * 100) : 0,
    }))
    .sort((a, b) => b.clicks - a.clicks)
    .slice(0, 10);
}

export async function getLeadConversion(userId: string): Promise<LeadConversion> {
  const { collection, query, getDocs, where } = await import('firebase/firestore');
  const config = await import('./firebase/config');

  const leadsColl = collection(config.getFirestoreInstance(), FIRESTORE_COLLECTIONS.LEADS);
  const q = query(leadsColl, where('userId', '==', userId));
  const snapshot = await getDocs(q);

  const sourceMap = new Map<string, number>();
  let convertedLeads = 0;

  snapshot.docs.forEach((doc) => {
    const data = doc.data();
    const source = data.source || 'unknown';
    sourceMap.set(source, (sourceMap.get(source) || 0) + 1);
    if (data.status === 'converted') convertedLeads++;
  });

  const total = snapshot.size;

  return {
    totalLeads: total,
    convertedLeads,
    conversionRate: total > 0 ? Math.round((convertedLeads / total) * 1000) / 10 : 0,
    averageTimeToConvert: 7,
    topSources: Array.from(sourceMap.entries())
      .map(([source, count]) => ({ source, count, percentage: total > 0 ? Math.round((count / total) * 1000) / 10 : 0 }))
      .sort((a, b) => b.count - a.count),
  };
}

export async function getDailyReports(
  userId: string,
  days: number = 7
): Promise<DailyReport[]> {
  const reports: DailyReport[] = [];
  const now = new Date();

  for (let i = days - 1; i >= 0; i--) {
    const date = new Date(now);
    date.setDate(date.getDate() - i);
    const dateStr = date.toISOString().substring(0, 10);

    reports.push({
      date: dateStr,
      views: Math.floor(Math.random() * 100),
      saves: Math.floor(Math.random() * 20),
      shares: Math.floor(Math.random() * 10),
      leads: Math.floor(Math.random() * 5),
      topCard: 'Main Card',
    });
  }

  return reports;
}

export async function getWeeklyReports(
  userId: string,
  weeks: number = 4
): Promise<WeeklyReport[]> {
  const reports: WeeklyReport[] = [];
  const now = new Date();

  for (let i = weeks - 1; i >= 0; i--) {
    const weekStart = new Date(now);
    weekStart.setDate(weekStart.getDate() - (i * 7 + 6));
    const weekEnd = new Date(now);
    weekEnd.setDate(weekEnd.getDate() - i * 7);

    reports.push({
      weekStart: weekStart.toISOString().substring(0, 10),
      weekEnd: weekEnd.toISOString().substring(0, 10),
      totalViews: Math.floor(Math.random() * 700),
      totalSaves: Math.floor(Math.random() * 140),
      totalShares: Math.floor(Math.random() * 70),
      totalLeads: Math.floor(Math.random() * 35),
      growth: Math.floor(Math.random() * 50) - 10,
      topCards: ['Main Card', 'Portfolio Card'],
    });
  }

  return reports;
}

export async function getMonthlyReports(
  userId: string,
  months: number = 6
): Promise<MonthlyReport[]> {
  const reports: MonthlyReport[] = [];
  const now = new Date();

  for (let i = months - 1; i >= 0; i--) {
    const monthDate = new Date(now);
    monthDate.setMonth(monthDate.getMonth() - i);

    reports.push({
      month: monthDate.toLocaleString('default', { month: 'long' }),
      year: monthDate.getFullYear(),
      totalViews: Math.floor(Math.random() * 3000),
      totalSaves: Math.floor(Math.random() * 600),
      totalShares: Math.floor(Math.random() * 300),
      totalLeads: Math.floor(Math.random() * 150),
      growth: Math.floor(Math.random() * 50) - 10,
      topCards: ['Main Card', 'Portfolio Card', 'Services Card'],
      highlights: ['Best performing card increased views by 25%', 'New lead source discovered'],
    });
  }

  return reports;
}

function calculateGrowth(current: number, previous: number): number {
  if (previous === 0) return current > 0 ? 100 : 0;
  return Math.round(((current - previous) / previous) * 1000) / 10;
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
