import { appStorage } from '../../utils/storage';
import { ensureFirebase } from './config';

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
      const docRef = doc(config.db, collectionName, docId);
      const docSnap = await getDoc(docRef);
      return docSnap.exists() ? (docSnap.data() as T) : null;
    } catch (error: any) {
      console.error(`[Firestore] getDocument(${collectionName}/${docId}) FAILED:`, error?.code, error?.message);
      throw error;
    }
  },

  getDocuments: async <T>(
    collectionName: string,
    constraints: any[] = []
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
      const q = query(collection(config.db, collectionName), ...constraints);
      const querySnapshot = await getDocs(q);
      return querySnapshot.docs.map(
        (d: any) => ({ id: d.id, ...d.data() }) as T
      );
    } catch (error: any) {
      console.error(`[Firestore] getDocuments(${collectionName}) FAILED:`, error?.code, error?.message);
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

      console.log(`[Firestore] setDocument(${collectionName}/${docId})`);
      console.log('[Firestore] config.db:', !!config.db);
      console.log('[Firestore] config.auth:', !!config.auth);
      console.log('[Firestore] config.auth.currentUser:', config.auth?.currentUser ? { uid: config.auth.currentUser.uid } : null);

      const docRef = doc(config.db, collectionName, docId);
      await setDoc(docRef, {
        ...data,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      });
      console.log(`[Firestore] ✅ setDocument(${collectionName}/${docId}) SUCCESS`);
    } catch (error: any) {
      console.error(`[Firestore] ❌ setDocument(${collectionName}/${docId}) FAILED:`, error?.code, error?.message);
      console.error('[Firestore] Full error:', JSON.stringify(error, Object.getOwnPropertyNames(error), 2));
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
      const docRef = doc(config.db, collectionName, docId);
      await updateDoc(docRef, {
        ...data,
        updatedAt: new Date().toISOString(),
      } as any);
    } catch (error: any) {
      console.error(`[Firestore] updateDocument(${collectionName}/${docId}) FAILED:`, error?.code, error?.message);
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
      const docRef = doc(config.db, collectionName, docId);
      await deleteDoc(docRef);
    } catch (error: any) {
      console.error(`[Firestore] deleteDocument(${collectionName}/${docId}) FAILED:`, error?.code, error?.message);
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
              const docRef = doc(config.db, collectionName, docId);
              unsubscribe = onSnapshot(docRef, (docSnap: any) => {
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

  orderBy: async (field: string, direction: 'asc' | 'desc' = 'asc') => {
    const { orderBy: fbOrderBy } = await import('firebase/firestore');
    return fbOrderBy(field, direction);
  },
};
