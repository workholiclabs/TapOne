import { FirebaseApp } from 'firebase/app';
import { Auth } from 'firebase/auth';
import { Firestore } from 'firebase/firestore';
import { FirebaseStorage } from 'firebase/storage';

const firebaseConfig = {
  apiKey: process.env.EXPO_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.EXPO_PUBLIC_FIREBASE_APP_ID,
  measurementId: process.env.EXPO_PUBLIC_FIREBASE_MEASUREMENT_ID,
};

const isConfigured =
  !!firebaseConfig.apiKey &&
  !!firebaseConfig.authDomain &&
  !!firebaseConfig.projectId;

let app: FirebaseApp | null = null;
let auth: Auth | null = null;
let db: Firestore | null = null;
let storage: FirebaseStorage | null = null;

async function initializeFirebase(): Promise<boolean> {
  if (!isConfigured) {
    if (__DEV__) {
      console.warn('[Firebase] Not configured — env vars missing');
    }
    return false;
  }
  if (app) return true;

  try {
    const { initializeApp } = await import('firebase/app');
    const authModule = await import('firebase/auth');
    const AsyncStorage = (await import('@react-native-async-storage/async-storage')).default;
    const { getFirestore } = await import('firebase/firestore');
    const { getStorage } = await import('firebase/storage');

    app = initializeApp(firebaseConfig);

    const getReactNativePersistence = (authModule as any).getReactNativePersistence;

    if (getReactNativePersistence) {
      const persistence = getReactNativePersistence(AsyncStorage);
      auth = authModule.initializeAuth(app, { persistence });
    } else {
      auth = authModule.getAuth(app);
    }

    db = getFirestore(app);
    storage = getStorage(app);

    return true;
  } catch (error) {
    if (__DEV__) {
      console.error('[Firebase] Initialization failed:', error);
    }
    app = null;
    auth = null;
    db = null;
    storage = null;
    return false;
  }
}

let initPromise: Promise<boolean> | null = null;

export function getFirebaseEnabled(): boolean {
  return !!app;
}

export async function ensureFirebase(): Promise<boolean> {
  if (app) return true;
  if (!isConfigured) return false;
  if (!initPromise) {
    initPromise = initializeFirebase();
  }
  return initPromise;
}

export async function printDiagnostics(): Promise<void> {
  if (!__DEV__) return;
  try {
    const configured = await ensureFirebase();
    console.log('[Firebase] configured:', configured);
  } catch (e: unknown) {
    console.error('[Firebase] Diagnostics failed:', e instanceof Error ? e.message : e);
  }
}

export const isFirebaseEnabled = isConfigured;

export function getAuthInstance(): Auth {
  if (!auth) throw new Error('Firebase Auth not initialized. Call ensureFirebase() first.');
  return auth;
}

export function getFirestoreInstance(): Firestore {
  if (!db) throw new Error('Firebase Firestore not initialized. Call ensureFirebase() first.');
  return db;
}

export function getStorageInstance(): FirebaseStorage {
  if (!storage) throw new Error('Firebase Storage not initialized. Call ensureFirebase() first.');
  return storage;
}

export { app, auth, db, storage, firebaseConfig };
