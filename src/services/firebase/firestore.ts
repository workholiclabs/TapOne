// Firebase Firestore removed - using mock data in hooks
// To enable Firebase, uncomment the code below:

/*
import {
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  updateDoc,
  deleteDoc,
  query,
  orderBy,
  onSnapshot,
  DocumentData,
  QueryConstraint,
} from 'firebase/firestore';
import { db } from './config';

export const firebaseFirestore = {
  getDocument: async <T>(collectionName: string, docId: string): Promise<T | null> => {
    const docRef = doc(db, collectionName, docId);
    const docSnap = await getDoc(docRef);
    return docSnap.exists() ? (docSnap.data() as T) : null;
  },
  getDocuments: async <T>(collectionName: string, constraints: QueryConstraint[] = []): Promise<T[]> => {
    const q = query(collection(db, collectionName), ...constraints);
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }) as T);
  },
  setDocument: async <T extends DocumentData>(collectionName: string, docId: string, data: T): Promise<void> => {
    await setDoc(doc(db, collectionName, docId), {
      ...data,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });
  },
  updateDocument: async <T extends DocumentData>(collectionName: string, docId: string, data: Partial<T>): Promise<void> => {
    await updateDoc(doc(db, collectionName, docId), {
      ...data,
      updatedAt: new Date().toISOString(),
    });
  },
  deleteDocument: async (collectionName: string, docId: string): Promise<void> => {
    await deleteDoc(doc(db, collectionName, docId));
  },
  subscribe: <T>(collectionName: string, docId: string, callback: (data: T | null) => void) => {
    const docRef = doc(db, collectionName, docId);
    return onSnapshot(docRef, (docSnap) => {
      callback(docSnap.exists() ? (docSnap.data() as T) : null);
    });
  },
  queries: { orderBy },
};
*/

// Mock exports
export const firebaseFirestore = {
  getDocument: async () => null,
  getDocuments: async () => [],
  setDocument: async () => {},
  updateDocument: async () => {},
  deleteDocument: async () => {},
  subscribe: () => () => {},
  queries: { orderBy: () => ({}) },
};
