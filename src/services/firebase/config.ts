import { Platform } from 'react-native';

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

let app: any = null;
let auth: any = null;
let db: any = null;
let storage: any = null;

async function initializeFirebase(): Promise<boolean> {
  if (!isConfigured) {
    console.error('[Firebase] NOT CONFIGURED — env vars missing:', {
      apiKey: !!firebaseConfig.apiKey,
      authDomain: !!firebaseConfig.authDomain,
      projectId: !!firebaseConfig.projectId,
    });
    return false;
  }
  if (app) return true;

  try {
    const { initializeApp } = await import('firebase/app');
    const authModule = await import('firebase/auth');
    const AsyncStorage = (await import('@react-native-async-storage/async-storage')).default;
    const { getFirestore } = await import('firebase/firestore');
    const { getStorage } = await import('firebase/storage');

    console.log('[Firebase] Initializing app...');
    app = initializeApp(firebaseConfig);
    console.log('[Firebase] app:', !!app, 'name:', app?.name);

    const getReactNativePersistence = (authModule as any).getReactNativePersistence;
    console.log('[Firebase] getReactNativePersistence available:', !!getReactNativePersistence);
    console.log('[Firebase] AsyncStorage type:', typeof AsyncStorage);

    if (getReactNativePersistence) {
      console.log('[Firebase] Using initializeAuth with getReactNativePersistence...');
      const persistence = getReactNativePersistence(AsyncStorage);
      console.log('[Firebase] persistence object:', !!persistence);
      auth = authModule.initializeAuth(app, { persistence });
    } else {
      console.log('[Firebase] Using getAuth(app)...');
      auth = authModule.getAuth(app);
    }

    console.log('[Firebase] auth:', !!auth, 'type:', typeof auth);
    console.log('[Firebase] auth.currentUser:', auth?.currentUser);
    console.log('[Firebase] auth.currentUser?.uid:', auth?.currentUser?.uid);

    db = getFirestore(app);
    storage = getStorage(app);

    console.log('[Firebase] db:', !!db);
    console.log('[Firebase] storage:', !!storage);
    console.log('[Firebase] ✅ Initialization SUCCESS');

    return true;
  } catch (error: any) {
    console.error('[Firebase] ❌ Initialization FAILED');
    console.error('[Firebase] Error name:', error?.name);
    console.error('[Firebase] Error message:', error?.message);
    console.error('[Firebase] Error code:', error?.code);
    console.error('[Firebase] Error stack:', error?.stack);
    console.error('[Firebase] Full error:', JSON.stringify(error, Object.getOwnPropertyNames(error), 2));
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
  try {
    console.log('');
    console.log('═══════════════════════════════════════════════');
    console.log('  FIREBASE DIAGNOSTICS');
    console.log('═══════════════════════════════════════════════');
    console.log('Platform.OS:', Platform.OS);
    console.log('isConfigured:', isConfigured);
    console.log('firebaseConfig.projectId:', firebaseConfig.projectId);
    console.log('ensureFirebase() result:', await ensureFirebase());
    console.log('app:', !!app, app?.name);
    console.log('auth:', !!auth, typeof auth);
    console.log('auth?.currentUser:', auth?.currentUser ? { uid: auth.currentUser.uid, email: auth.currentUser.email } : null);
    console.log('auth?.currentUser?.uid:', auth?.currentUser?.uid);
    console.log('db:', !!db);
    console.log('storage:', !!storage);
    console.log('═══════════════════════════════════════════════');
    console.log('');
  } catch (e: any) {
    console.error('[Diagnostics] Failed:', e?.message);
  }
}

export const isFirebaseEnabled = isConfigured;

export { app, auth, db, storage, firebaseConfig };
