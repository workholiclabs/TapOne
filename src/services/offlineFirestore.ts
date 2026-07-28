import { firebaseFirestore } from './firebase/firestore';
import { isOnline, waitForOnline } from './networkService';
import { addToQueue, processQueue, PendingOperation } from './offlineQueue';
import { appStorage } from '../utils/storage';

const OFFLINE_CACHE_PREFIX = 'offline_cache_';
const CACHE_EXPIRY_MS = 24 * 60 * 60 * 1000;

interface CachedDocument<T> {
  data: T;
  timestamp: number;
  collection: string;
  documentId: string;
}

async function getCachedDocument<T>(collection: string, documentId: string): Promise<T | null> {
  try {
    const key = `${OFFLINE_CACHE_PREFIX}${collection}_${documentId}`;
    const cached = await appStorage.getObject<CachedDocument<T>>(key);
    if (!cached) return null;
    if (Date.now() - cached.timestamp > CACHE_EXPIRY_MS) {
      await appStorage.delete(key);
      return null;
    }
    return cached.data;
  } catch {
    return null;
  }
}

async function setCachedDocument<T>(
  collection: string,
  documentId: string,
  data: T
): Promise<void> {
  try {
    const key = `${OFFLINE_CACHE_PREFIX}${collection}_${documentId}`;
    const cached: CachedDocument<T> = {
      data,
      timestamp: Date.now(),
      collection,
      documentId,
    };
    await appStorage.setObject(key, cached);
  } catch {}
}

async function removeCachedDocument(collection: string, documentId: string): Promise<void> {
  try {
    const key = `${OFFLINE_CACHE_PREFIX}${collection}_${documentId}`;
    await appStorage.delete(key);
  } catch {}
}

export async function offlineGetDocument<T>(
  collection: string,
  documentId: string
): Promise<T | null> {
  if (isOnline()) {
    try {
      const data = await firebaseFirestore.getDocument<T>(collection, documentId);
      if (data) {
        await setCachedDocument(collection, documentId, data);
      }
      return data;
    } catch {
      return getCachedDocument<T>(collection, documentId);
    }
  }

  return getCachedDocument<T>(collection, documentId);
}

export async function offlineSetDocument<T extends Record<string, unknown>>(
  collection: string,
  documentId: string,
  data: T
): Promise<void> {
  await setCachedDocument(collection, documentId, data);

  if (isOnline()) {
    try {
      await firebaseFirestore.setDocument(collection, documentId, data);
      return;
    } catch {}
  }

  addToQueue('create', collection, documentId, data);
}

export async function offlineUpdateDocument<T extends Record<string, unknown>>(
  collection: string,
  documentId: string,
  data: Partial<T>
): Promise<void> {
  const cached = await getCachedDocument<T>(collection, documentId);
  if (cached) {
    await setCachedDocument(collection, documentId, { ...cached, ...data } as T);
  }

  if (isOnline()) {
    try {
      await firebaseFirestore.updateDocument(collection, documentId, data);
      return;
    } catch {}
  }

  addToQueue('update', collection, documentId, data as Record<string, unknown>);
}

export async function offlineDeleteDocument(
  collection: string,
  documentId: string
): Promise<void> {
  await removeCachedDocument(collection, documentId);

  if (isOnline()) {
    try {
      await firebaseFirestore.deleteDocument(collection, documentId);
      return;
    } catch {}
  }

  addToQueue('delete', collection, documentId);
}

export async function processOfflineQueue(
  processor: (operation: PendingOperation) => Promise<boolean>
): Promise<{ processed: number; failed: number }> {
  if (!isOnline()) {
    return { processed: 0, failed: 0 };
  }

  return processQueue(processor);
}

export async function syncOnReconnect(): Promise<void> {
  if (!isOnline()) return;

  const { processed, failed } = await processOfflineQueue(async (operation) => {
    try {
      switch (operation.type) {
        case 'create':
          await firebaseFirestore.setDocument(
            operation.collection,
            operation.documentId,
            operation.data as Record<string, unknown>
          );
          return true;
        case 'update':
          await firebaseFirestore.updateDocument(
            operation.collection,
            operation.documentId,
            operation.data as Record<string, unknown>
          );
          return true;
        case 'delete':
          await firebaseFirestore.deleteDocument(operation.collection, operation.documentId);
          return true;
        default:
          return false;
      }
    } catch {
      return false;
    }
  });

  if (__DEV__ && (processed > 0 || failed > 0)) {
    console.log(`[OfflineSync] Processed: ${processed}, Failed: ${failed}`);
  }
}
