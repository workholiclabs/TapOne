import { v4 as uuidv4 } from 'uuid';
import { firebaseFirestore } from './firebase/firestore';
import { FIRESTORE_COLLECTIONS, PAGE_SIZE } from '../core/constants';
import { Notification, NotificationType } from '../types/notifications';
import type { QueryConstraint } from 'firebase/firestore';

export interface CreateNotificationData {
  userId: string;
  title: string;
  body: string;
  type: NotificationType;
  data?: Record<string, string>;
}

export interface NotificationsResponse {
  notifications: Notification[];
  lastDocId: string | null;
  hasMore: boolean;
}

export async function createNotification(data: CreateNotificationData): Promise<Notification> {
  const notification: Notification = {
    id: uuidv4(),
    userId: data.userId,
    title: data.title,
    body: data.body,
    type: data.type,
    data: data.data,
    read: false,
    createdAt: new Date().toISOString(),
  };

  await firebaseFirestore.setDocument(
    FIRESTORE_COLLECTIONS.NOTIFICATIONS,
    notification.id,
    notification as unknown as Record<string, unknown>
  );
  return notification;
}

export async function getUserNotifications(
  userId: string,
  options?: { limit?: number; lastDocId?: string }
): Promise<NotificationsResponse> {
  const { where, orderBy, limit: fbLimit, startAfter, getDocs, collection, query, doc, getDoc } =
    await import('firebase/firestore');
  const config = await import('./firebase/config');

  const coll = collection(config.getFirestoreInstance(), FIRESTORE_COLLECTIONS.NOTIFICATIONS);

  const constraints: QueryConstraint[] = [];
  constraints.push(where('userId', '==', userId));
  constraints.push(orderBy('createdAt', 'desc'));

  const pageSize = options?.limit ?? PAGE_SIZE;

  if (options?.lastDocId) {
    const lastDocSnap = await getDoc(doc(coll, options.lastDocId));
    if (lastDocSnap.exists()) {
      constraints.push(startAfter(lastDocSnap));
    }
  }

  constraints.push(fbLimit(pageSize + 1));

  const q = query(coll, ...constraints);
  const snapshot = await getDocs(q);
  const docs = snapshot.docs;
  const hasMore = docs.length > pageSize;
  const notifications = docs
    .slice(0, pageSize)
    .map((d) => ({ id: d.id, ...d.data() }) as Notification);
  const lastDocId = hasMore ? docs[pageSize - 1].id : null;

  return { notifications, lastDocId, hasMore };
}

export async function getUnreadCount(userId: string): Promise<number> {
  const { where, query, collection, getDocs } = await import('firebase/firestore');
  const config = await import('./firebase/config');

  const coll = collection(config.getFirestoreInstance(), FIRESTORE_COLLECTIONS.NOTIFICATIONS);
  const q = query(coll, where('userId', '==', userId), where('read', '==', false));
  const snapshot = await getDocs(q);
  return snapshot.size;
}

export async function markAsRead(notificationId: string): Promise<void> {
  await firebaseFirestore.updateDocument(
    FIRESTORE_COLLECTIONS.NOTIFICATIONS,
    notificationId,
    { read: true } as Record<string, unknown>
  );
}

export async function markAllAsRead(userId: string): Promise<void> {
  const { where, query, collection, getDocs, writeBatch, doc } = await import('firebase/firestore');
  const config = await import('./firebase/config');

  const coll = collection(config.getFirestoreInstance(), FIRESTORE_COLLECTIONS.NOTIFICATIONS);
  const q = query(coll, where('userId', '==', userId), where('read', '==', false));
  const snapshot = await getDocs(q);

  if (snapshot.empty) return;

  const batch = writeBatch(config.getFirestoreInstance());
  snapshot.docs.forEach((docSnap) => {
    batch.update(docSnap.ref, { read: true });
  });
  await batch.commit();
}

export async function deleteNotification(notificationId: string): Promise<void> {
  await firebaseFirestore.deleteDocument(FIRESTORE_COLLECTIONS.NOTIFICATIONS, notificationId);
}

export async function deleteAllNotifications(userId: string): Promise<void> {
  const { where, query, collection, getDocs, writeBatch } = await import('firebase/firestore');
  const config = await import('./firebase/config');

  const coll = collection(config.getFirestoreInstance(), FIRESTORE_COLLECTIONS.NOTIFICATIONS);
  const q = query(coll, where('userId', '==', userId));
  const snapshot = await getDocs(q);

  if (snapshot.empty) return;

  const batch = writeBatch(config.getFirestoreInstance());
  snapshot.docs.forEach((docSnap) => {
    batch.delete(docSnap.ref);
  });
  await batch.commit();
}
