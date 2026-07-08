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
  if (!isConfigured) return false;
  if (app) return true;

  try {
    const { initializeApp } = await import('firebase/app');
    const { getAuth } = await import('firebase/auth');
    const { getFirestore } = await import('firebase/firestore');
    const { getStorage } = await import('firebase/storage');

    app = initializeApp(firebaseConfig);
    auth = getAuth(app);
    db = getFirestore(app);
    storage = getStorage(app);

    return true;
  } catch (error) {
    console.warn('[Firebase] Initialization failed:', error);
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

export const isFirebaseEnabled = isConfigured;

export { app, auth, db, storage, firebaseConfig };
