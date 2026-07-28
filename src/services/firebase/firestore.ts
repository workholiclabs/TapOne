import { appStorage } from '../../utils/storage';
import { ensureFirebase } from './config';
import type { QueryConstraint, DocumentData } from 'firebase/firestore';

const MOCK_COLLECTIONS: Record<string, Record<string, unknown>> = {};

async function getMockCollection(collectionName: string): Promise<Record<string, unknown>> {
  if (!MOCK_COLLECTIONS[collectionName]) {
    const stored = await appStorage.getObject<Record<string, unknown>>(
      `_mock_fs_${collectionName}`
    );
    MOCK_COLLECTIONS[collectionName] = stored ?? {};
  }
  return MOCK_COLLECTIONS[collectionName];
}

async function persistMockCollection(collectionName: string): Promise<void> {
  await appStorage.setObject(`_mock_fs_${collectionName}`, MOCK_COLLECTIONS[collectionName] ?? {});
}

export const firebaseFirestore = {
  getDocument: async <T>(
    collectionName: string,
    docId: string
  ): Promise<T | null> => {
    const enabled = await ensureFirebase();
    if (!enabled) {
      const col = await getMockCollection(collectionName);
      const data = col[docId] as T | undefined;
      return data ?? null;
    }

    try {
      const { doc, getDoc } = await import('firebase/firestore');
      const config = await import('./config');
      const docRef = doc(config.getFirestoreInstance(), collectionName, docId);
      const docSnap = await getDoc(docRef);
      return docSnap.exists() ? (docSnap.data() as T) : null;
    } catch (error: unknown) {
      if (__DEV__) {
        console.error(`[Firestore] getDocument(${collectionName}/${docId}) failed:`, (error as { code?: string })?.code);
      }
      throw error;
    }
  },

  getDocuments: async <T>(
    collectionName: string,
    constraints: QueryConstraint[] = []
  ): Promise<T[]> => {
    const enabled = await ensureFirebase();
    if (!enabled) {
      const col = await getMockCollection(collectionName);
      return Object.entries(col).map(
        ([id, data]) => ({ id, ...(data as Record<string, unknown>) }) as T
      );
    }

    try {
      const { collection, query, getDocs } = await import('firebase/firestore');
      const config = await import('./config');
      const q = query(collection(config.getFirestoreInstance(), collectionName), ...constraints);
      const querySnapshot = await getDocs(q);
      return querySnapshot.docs.map(
        (d) => ({ id: d.id, ...d.data() }) as T
      );
    } catch (error: unknown) {
      if (__DEV__) {
        console.error(`[Firestore] getDocuments(${collectionName}) failed:`, (error as { code?: string })?.code);
      }
      throw error;
    }
  },

  setDocument: async <T extends Record<string, any>>(
    collectionName: string,
    docId: string,
    data: T
  ): Promise<void> => {
    const enabled = await ensureFirebase();
    if (!enabled) {
      const col = await getMockCollection(collectionName);
      col[docId] = {
        ...data,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      await persistMockCollection(collectionName);
      return;
    }

    try {
      const { doc, setDoc } = await import('firebase/firestore');
      const config = await import('./config');
      const docRef = doc(config.getFirestoreInstance(), collectionName, docId);
      await setDoc(docRef, {
        ...data,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      });
    } catch (error: unknown) {
      if (__DEV__) {
        console.error(`[Firestore] setDocument(${collectionName}/${docId}) failed:`, (error as { code?: string })?.code);
      }
      throw error;
    }
  },

  updateDocument: async <T extends Record<string, any>>(
    collectionName: string,
    docId: string,
    data: Partial<T>
  ): Promise<void> => {
    const enabled = await ensureFirebase();
    if (!enabled) {
      const col = await getMockCollection(collectionName);
      if (col[docId]) {
        col[docId] = {
          ...(col[docId] as Record<string, unknown>),
          ...data,
          updatedAt: new Date().toISOString(),
        };
        await persistMockCollection(collectionName);
      }
      return;
    }

    try {
      const { doc, updateDoc } = await import('firebase/firestore');
      const config = await import('./config');
      const docRef = doc(config.getFirestoreInstance(), collectionName, docId);
      await updateDoc(docRef, {
        ...data,
        updatedAt: new Date().toISOString(),
      } as DocumentData);
    } catch (error: unknown) {
      if (__DEV__) {
        console.error(`[Firestore] updateDocument(${collectionName}/${docId}) failed:`, (error as { code?: string })?.code);
      }
      throw error;
    }
  },

  deleteDocument: async (collectionName: string, docId: string): Promise<void> => {
    const enabled = await ensureFirebase();
    if (!enabled) {
      const col = await getMockCollection(collectionName);
      delete col[docId];
      await persistMockCollection(collectionName);
      return;
    }

    try {
      const { doc, deleteDoc } = await import('firebase/firestore');
      const config = await import('./config');
      const docRef = doc(config.getFirestoreInstance(), collectionName, docId);
      await deleteDoc(docRef);
    } catch (error: unknown) {
      if (__DEV__) {
        console.error(`[Firestore] deleteDocument(${collectionName}/${docId}) failed:`, (error as { code?: string })?.code);
      }
      throw error;
    }
  },

  subscribe: <T>(
    collectionName: string,
    docId: string,
    callback: (data: T | null) => void
  ): (() => void) => {
    let unsubscribe: (() => void) | null = null;
    let cancelled = false;

    getMockCollection(collectionName).then((col) => {
      if (!cancelled) {
        const data = col[docId] as T | undefined;
        callback(data ?? null);
      }
    });

    ensureFirebase().then((enabled) => {
      if (enabled && !cancelled) {
        import('firebase/firestore').then(({ doc, onSnapshot }) => {
          import('./config').then((config) => {
            if (!cancelled) {
              const docRef = doc(config.getFirestoreInstance(), collectionName, docId);
              unsubscribe = onSnapshot(docRef, (docSnap) => {
                callback(docSnap.exists() ? (docSnap.data() as T) : null);
              });
            }
          });
        });
      }
    });

    return () => {
      cancelled = true;
      unsubscribe?.();
    };
  },

  subscribeToCollection: <T>(
    collectionName: string,
    constraints: QueryConstraint[],
    callback: (data: T[]) => void
  ): (() => void) => {
    let unsubscribe: (() => void) | null = null;
    let cancelled = false;

    getMockCollection(collectionName).then((col) => {
      if (!cancelled) {
        callback(Object.entries(col).map(([id, data]) => ({ id, ...(data as Record<string, unknown>) }) as T));
      }
    });

    ensureFirebase().then((enabled) => {
      if (enabled && !cancelled) {
        import('firebase/firestore').then(({ collection, query, onSnapshot }) => {
          import('./config').then((config) => {
            if (!cancelled) {
              const coll = collection(config.getFirestoreInstance(), collectionName);
              const q = query(coll, ...constraints);
              unsubscribe = onSnapshot(q, (querySnap) => {
                const results = querySnap.docs.map((d) => ({ id: d.id, ...d.data() }) as T);
                callback(results);
              });
            }
          });
        });
      }
    });

    return () => {
      cancelled = true;
      unsubscribe?.();
    };
  },

  orderBy: async (field: string, direction: 'asc' | 'desc' = 'asc') => {
    const { orderBy: fbOrderBy } = await import('firebase/firestore');
    return fbOrderBy(field, direction);
  },
};
