import { firebaseFirestore } from './firebase/firestore';
import { FIRESTORE_COLLECTIONS } from '../core/constants';
import { User } from '../types/user';
import { Card } from '../types/card';
import { Subscription, Order } from '../types/subscription';

export interface AdminDashboardStats {
  totalUsers: number;
  activeUsers: number;
  totalCards: number;
  activeCards: number;
  totalSubscriptions: number;
  activeSubscriptions: number;
  totalRevenue: number;
  monthlyRevenue: number;
  storageUsed: number;
  storageLimit: number;
  totalPayments: number;
  capturedPayments: number;
  failedPayments: number;
  refundedPayments: number;
  totalRefundAmount: number;
  averageOrderValue: number;
  conversionRate: number;
  expiringSubscriptions: number;
}

export interface AdminUser {
  uid: string;
  email: string;
  displayName: string;
  createdAt: string;
  lastLogin: string;
  subscription: string;
  cardCount: number;
  isActive: boolean;
}

export interface AdminSubscription {
  id: string;
  userId: string;
  plan: string;
  status: string;
  amount: number;
  createdAt: string;
  expiresAt: string;
}

export interface AdminFeatureFlag {
  id: string;
  name: string;
  description: string;
  enabled: boolean;
  percentage: number;
  createdAt: string;
  updatedAt: string;
}

export interface AdminAnnouncement {
  id: string;
  title: string;
  message: string;
  type: 'info' | 'warning' | 'success' | 'error';
  active: boolean;
  createdAt: string;
  expiresAt: string;
}

export async function getAdminDashboardStats(): Promise<AdminDashboardStats> {
  const { collection, getDocs } = await import('firebase/firestore');
  const config = await import('./firebase/config');

  const usersSnapshot = await getDocs(collection(config.getFirestoreInstance(), FIRESTORE_COLLECTIONS.USERS));
  const cardsSnapshot = await getDocs(collection(config.getFirestoreInstance(), FIRESTORE_COLLECTIONS.CARDS));
  const subsSnapshot = await getDocs(collection(config.getFirestoreInstance(), FIRESTORE_COLLECTIONS.SUBSCRIPTIONS));
  const ordersSnapshot = await getDocs(collection(config.getFirestoreInstance(), FIRESTORE_COLLECTIONS.ORDERS));
  const paymentsSnapshot = await getDocs(collection(config.getFirestoreInstance(), FIRESTORE_COLLECTIONS.PAYMENTS));

  let totalRevenue = 0;
  let monthlyRevenue = 0;
  let totalPayments = 0;
  let capturedPayments = 0;
  let failedPayments = 0;
  let refundedPayments = 0;
  let totalRefundAmount = 0;
  const now = new Date();
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1).toISOString();
  const thirtyDaysMs = 30 * 24 * 60 * 60 * 1000;

  ordersSnapshot.docs.forEach((doc) => {
    const data = doc.data();
    if (data.status === 'completed') {
      totalRevenue += data.amount || 0;
      if (data.createdAt >= monthStart) {
        monthlyRevenue += data.amount || 0;
      }
    }
  });

  paymentsSnapshot.docs.forEach((doc) => {
    const data = doc.data();
    totalPayments++;
    if (data.status === 'captured') capturedPayments++;
    else if (data.status === 'failed') failedPayments++;
    else if (data.status === 'refunded') {
      refundedPayments++;
      totalRefundAmount += data.amount || 0;
    }
  });

  let activeSubscriptions = 0;
  let expiringSubscriptions = 0;
  subsSnapshot.docs.forEach((doc) => {
    const data = doc.data();
    if (data.status === 'active') {
      activeSubscriptions++;
      const expiresAt = new Date(data.expiresAt);
      const nowMs = Date.now();
      if (expiresAt.getTime() - nowMs < thirtyDaysMs && expiresAt.getTime() > nowMs) {
        expiringSubscriptions++;
      }
    }
  });

  const totalUsersCount = usersSnapshot.size;
  const conversionRate = totalUsersCount > 0 ? Math.round((activeSubscriptions / totalUsersCount) * 100) : 0;
  const averageOrderValue = capturedPayments > 0 ? Math.round(totalRevenue / capturedPayments) : 0;

  return {
    totalUsers: totalUsersCount,
    activeUsers: usersSnapshot.size,
    totalCards: cardsSnapshot.size,
    activeCards: cardsSnapshot.size,
    totalSubscriptions: subsSnapshot.size,
    activeSubscriptions,
    totalRevenue,
    monthlyRevenue,
    storageUsed: 0,
    storageLimit: 0,
    totalPayments,
    capturedPayments,
    failedPayments,
    refundedPayments,
    totalRefundAmount,
    averageOrderValue,
    conversionRate,
    expiringSubscriptions,
  };
}

export async function getAdminUsers(
  page: number = 1,
  limit: number = 20
): Promise<AdminUser[]> {
  const { collection, getDocs, orderBy: fbOrderBy, limit: fbLimit, query } = await import('firebase/firestore');
  const config = await import('./firebase/config');

  const usersColl = collection(config.getFirestoreInstance(), FIRESTORE_COLLECTIONS.USERS);
  const q = query(usersColl, fbOrderBy('createdAt', 'desc'), fbLimit(limit));
  const snapshot = await getDocs(q);

  return snapshot.docs.map((doc) => {
    const data = doc.data() as Record<string, unknown>;
    return {
      uid: doc.id,
      email: (data.email as string) || '',
      displayName: (data.displayName as string) || '',
      createdAt: (data.createdAt as string) || '',
      lastLogin: (data.lastLogin as string) || '',
      subscription: (data.subscription as string) || 'free',
      cardCount: (data.cardCount as number) || 0,
      isActive: data.isActive !== false,
    };
  });
}

export async function getAdminSubscriptions(): Promise<AdminSubscription[]> {
  const { collection, getDocs, orderBy: fbOrderBy, query } = await import('firebase/firestore');
  const config = await import('./firebase/config');

  const subsColl = collection(config.getFirestoreInstance(), FIRESTORE_COLLECTIONS.SUBSCRIPTIONS);
  const q = query(subsColl, fbOrderBy('createdAt', 'desc'));
  const snapshot = await getDocs(q);

  return snapshot.docs.map((doc) => {
    const data = doc.data() as Record<string, unknown>;
    const plan = data.plan as Record<string, unknown> | undefined;
    return {
      id: doc.id,
      userId: (data.userId as string) || '',
      plan: (plan?.name as string) || 'Free',
      status: (data.status as string) || 'active',
      amount: (plan?.price as number) || 0,
      createdAt: (data.createdAt as string) || '',
      expiresAt: (data.currentPeriodEnd as string) || '',
    };
  });
}

export async function getFeatureFlags(): Promise<AdminFeatureFlag[]> {
  const { collection, getDocs } = await import('firebase/firestore');
  const config = await import('./firebase/config');

  const flagsColl = collection(config.getFirestoreInstance(), 'feature_flags');
  const snapshot = await getDocs(flagsColl);

  return snapshot.docs.map((doc) => ({
    id: doc.id,
    ...(doc.data() as Omit<AdminFeatureFlag, 'id'>),
  })) as AdminFeatureFlag[];
}

export async function updateFeatureFlag(
  flagId: string,
  updates: Partial<Pick<AdminFeatureFlag, 'enabled' | 'percentage'>>
): Promise<void> {
  await firebaseFirestore.updateDocument(
    'feature_flags',
    flagId,
    { ...updates, updatedAt: new Date().toISOString() } as Record<string, unknown>
  );
}

export async function createFeatureFlag(
  name: string,
  description: string,
  enabled: boolean = false,
  percentage: number = 0
): Promise<AdminFeatureFlag> {
  const id = `flag_${Date.now()}`;
  const now = new Date().toISOString();

  const flag: AdminFeatureFlag = {
    id,
    name,
    description,
    enabled,
    percentage,
    createdAt: now,
    updatedAt: now,
  };

  await firebaseFirestore.setDocument(
    'feature_flags',
    id,
    flag as unknown as Record<string, unknown>
  );

  return flag;
}

export async function getAnnouncements(): Promise<AdminAnnouncement[]> {
  const { collection, getDocs, orderBy: fbOrderBy, query } = await import('firebase/firestore');
  const config = await import('./firebase/config');

  const announcementsColl = collection(config.getFirestoreInstance(), 'announcements');
  const q = query(announcementsColl, fbOrderBy('createdAt', 'desc'));
  const snapshot = await getDocs(q);

  return snapshot.docs.map((doc) => ({
    id: doc.id,
    ...(doc.data() as Omit<AdminAnnouncement, 'id'>),
  })) as AdminAnnouncement[];
}

export async function createAnnouncement(
  title: string,
  message: string,
  type: 'info' | 'warning' | 'success' | 'error',
  expiresAt: string
): Promise<AdminAnnouncement> {
  const id = `ann_${Date.now()}`;
  const now = new Date().toISOString();

  const announcement: AdminAnnouncement = {
    id,
    title,
    message,
    type,
    active: true,
    createdAt: now,
    expiresAt,
  };

  await firebaseFirestore.setDocument(
    'announcements',
    id,
    announcement as unknown as Record<string, unknown>
  );

  return announcement;
}

export async function deleteAnnouncement(announcementId: string): Promise<void> {
  await firebaseFirestore.deleteDocument('announcements', announcementId);
}

export async function updateAnnouncement(
  announcementId: string,
  updates: Partial<Pick<AdminAnnouncement, 'active' | 'message'>>
): Promise<void> {
  await firebaseFirestore.updateDocument(
    'announcements',
    announcementId,
    updates as Record<string, unknown>
  );
}

export async function isFeatureEnabled(
  flagName: string,
  userId: string
): Promise<boolean> {
  try {
    const { collection, query, where, getDocs } = await import('firebase/firestore');
    const config = await import('./firebase/config');

    const flagsColl = collection(config.getFirestoreInstance(), 'feature_flags');
    const q = query(flagsColl, where('name', '==', flagName));
    const snapshot = await getDocs(q);

    if (snapshot.empty) return false;

    const flag = snapshot.docs[0].data() as Record<string, unknown>;
    if (!flag.enabled) return false;

    if ((flag.percentage as number) >= 100) return true;

    const hash = userId.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
    return (hash % 100) < (flag.percentage as number);
  } catch {
    return false;
  }
}

export interface AdminPayment {
  id: string;
  userId: string;
  orderId: string;
  amount: number;
  currency: string;
  status: string;
  method: string;
  createdAt: string;
}

export async function getAdminPayments(
  status?: string
): Promise<AdminPayment[]> {
  const { collection, getDocs, where, orderBy: fbOrderBy, query, limit: fbLimit } = await import('firebase/firestore');
  const config = await import('./firebase/config');

  const paymentsColl = collection(config.getFirestoreInstance(), FIRESTORE_COLLECTIONS.PAYMENTS);
  let q;
  if (status) {
    q = query(paymentsColl, where('status', '==', status), fbOrderBy('createdAt', 'desc'), fbLimit(100));
  } else {
    q = query(paymentsColl, fbOrderBy('createdAt', 'desc'), fbLimit(100));
  }
  const snapshot = await getDocs(q);

  return snapshot.docs.map((doc) => {
    const data = doc.data() as Record<string, unknown>;
    return {
      id: doc.id,
      userId: (data.userId as string) || '',
      orderId: (data.orderId as string) || '',
      amount: (data.amount as number) || 0,
      currency: (data.currency as string) || 'INR',
      status: (data.status as string) || '',
      method: (data.method as string) || '',
      createdAt: (data.createdAt as string) || '',
    };
  });
}

export async function getRenewalMetrics(): Promise<{
  expiring30Days: number;
  expiring7Days: number;
  expired: number;
  renewedLast30Days: number;
}> {
  const { collection, getDocs, where, query } = await import('firebase/firestore');
  const config = await import('./firebase/config');

  const subsColl = collection(config.getFirestoreInstance(), FIRESTORE_COLLECTIONS.SUBSCRIPTIONS);
  const snapshot = await getDocs(subsColl);

  const now = new Date();
  const nowMs = now.getTime();
  const d30 = new Date(nowMs + 30 * 24 * 60 * 60 * 1000);
  const d7 = new Date(nowMs + 7 * 24 * 60 * 60 * 1000);
  const d30Ago = new Date(nowMs - 30 * 24 * 60 * 60 * 1000);

  let expiring30Days = 0;
  let expiring7Days = 0;
  let expired = 0;
  let renewedLast30Days = 0;

  snapshot.docs.forEach((doc) => {
    const data = doc.data() as Record<string, unknown>;
    const expiresAt = new Date(data.expiresAt as string);
    const expiresMs = expiresAt.getTime();

    if (expiresMs > nowMs && expiresMs <= d30.getTime()) expiring30Days++;
    if (expiresMs > nowMs && expiresMs <= d7.getTime()) expiring7Days++;
    if (expiresMs < nowMs) expired++;
    const renewedAt = data.renewedAt as string | undefined;
    if (renewedAt && new Date(renewedAt) >= d30Ago) renewedLast30Days++;
  });

  return { expiring30Days, expiring7Days, expired, renewedLast30Days };
}

export async function getAdminRevenue(
  period: '7d' | '30d' | '90d' | '1y'
): Promise<{ date: string; revenue: number }[]> {
  const { collection, getDocs, where, orderBy: fbOrderBy, query } = await import('firebase/firestore');
  const config = await import('./firebase/config');

  const startDate = getStartDate(period);

  const ordersColl = collection(config.getFirestoreInstance(), FIRESTORE_COLLECTIONS.ORDERS);
  const q = query(ordersColl, where('createdAt', '>=', startDate), fbOrderBy('createdAt', 'asc'));
  const snapshot = await getDocs(q);

  const dateMap = new Map<string, number>();
  snapshot.docs.forEach((doc) => {
    const data = doc.data() as Record<string, unknown>;
    if (data.status === 'completed') {
      const date = (data.createdAt as string)?.substring(0, 10) ?? '';
      dateMap.set(date, (dateMap.get(date) || 0) + ((data.amount as number) || 0));
    }
  });

  const result: { date: string; revenue: number }[] = [];
  const days = period === '7d' ? 7 : period === '30d' ? 30 : period === '90d' ? 90 : 365;

  for (let i = days - 1; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const dateStr = d.toISOString().substring(0, 10);
    result.push({
      date: dateStr,
      revenue: dateMap.get(dateStr) || 0,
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
