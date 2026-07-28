import { appStorage, StorageKeys } from '../../utils/storage';
import { User } from '../../types';
import { ensureFirebase, getFirebaseEnabled } from './config';
import type { User as FirebaseUser } from 'firebase/auth';

async function getMockUser(): Promise<User | null> {
  const stored = await appStorage.getObject<User>(StorageKeys.USER_DATA);
  return stored ?? null;
}

async function setMockUser(user: User | null): Promise<void> {
  if (user) {
    await appStorage.setObject(StorageKeys.USER_DATA, user);
  } else {
    await appStorage.delete(StorageKeys.USER_DATA);
  }
}

function firebaseUserToUser(firebaseUser: FirebaseUser): User {
  const now = new Date().toISOString();
  return {
    uid: firebaseUser.uid,
    email: firebaseUser.email,
    displayName: firebaseUser.displayName,
    photoURL: firebaseUser.photoURL,
    phoneNumber: firebaseUser.phoneNumber,
    createdAt: firebaseUser.metadata?.creationTime || now,
    updatedAt: now,
    onboardingCompleted: false,
  };
}

export const firebaseAuth = {
 signUp: async (
  email: string,
  password: string,
  displayName: string
): Promise<User> => {
  const enabled = await ensureFirebase();

  if (!enabled) {
    throw new Error("Firebase is not configured.");
  }

  const { createUserWithEmailAndPassword, updateProfile: fbUpdateProfile } =
    await import("firebase/auth");
  const config = await import("./config");

  try {
    const userCredential = await createUserWithEmailAndPassword(
      config.getAuthInstance(),
      email.trim().toLowerCase(),
      password
    );

    await fbUpdateProfile(userCredential.user, {
      displayName,
    });

    const user = firebaseUserToUser(userCredential.user);

    return user;
  } catch (error: unknown) {
    throw error;
  }
},


signIn: async (email: string, password: string): Promise<User> => {
  const enabled = await ensureFirebase();

  if (!enabled) {
    throw new Error("Firebase is not configured.");
  }

  const { signInWithEmailAndPassword } = await import("firebase/auth");
  const config = await import("./config");

  try {
    const userCredential = await signInWithEmailAndPassword(
      config.getAuthInstance(),
      email.trim().toLowerCase(),
      password
    );

    return firebaseUserToUser(userCredential.user);
  } catch (error: unknown) {
    const code = (error as { code?: string })?.code;
    switch (code) {
      case "auth/invalid-credential":
        throw Object.assign(new Error("Invalid email or password."), { code });

      case "auth/user-disabled":
        throw Object.assign(new Error("Your account has been disabled."), { code });

      case "auth/too-many-requests":
        throw Object.assign(
          new Error("Too many failed attempts. Please wait a few minutes and try again."),
          { code }
        );

      case "auth/network-request-failed":
        throw Object.assign(
          new Error("No internet connection. Please check your internet."),
          { code }
        );

      default:
        throw Object.assign(new Error("Unable to sign in. Please try again."), { code });
    }
  }
},

  signInWithGoogle: async (): Promise<User> => {
    const enabled = await ensureFirebase();

    if (!enabled) {
      throw new Error("Firebase is not configured.");
    }

    const { signInWithGoogle: googleSignIn } = await import('../../utils/googleAuth');
    const result = await googleSignIn();

    if (!result) {
      throw new Error('Google sign-in was cancelled or failed');
    }

    const now = new Date().toISOString();
    const user: User = {
      uid: result.id,
      email: result.email,
      displayName: result.displayName,
      photoURL: result.photoURL,
      phoneNumber: null,
      createdAt: now,
      updatedAt: now,
      onboardingCompleted: false,
    };
    await setMockUser(user);
    return user;
  },

  signOut: async (): Promise<void> => {
    await setMockUser(null);
    const enabled = await ensureFirebase();
    if (!enabled) return;

    const { signOut: fbSignOut } = await import('firebase/auth');
    const config = await import('./config');
    await fbSignOut(config.getAuthInstance());
  },

  resetPassword: async (email: string): Promise<void> => {
    const enabled = await ensureFirebase();
    if (!enabled) return;

    const { sendPasswordResetEmail } = await import('firebase/auth');
    const config = await import('./config');
    await sendPasswordResetEmail(config.getAuthInstance(), email);
  },

  updateProfile: async (updates: {
    displayName?: string;
    photoURL?: string;
  }): Promise<void> => {
    const current = await getMockUser();
    if (current) {
      await setMockUser({
        ...current,
        ...updates,
        updatedAt: new Date().toISOString(),
      });
    }

    const enabled = await ensureFirebase();
    if (!enabled) return;

    const { updateProfile: fbUpdateProfile } = await import('firebase/auth');
    const config = await import('./config');
    const currentUser = config.getAuthInstance().currentUser;
    if (currentUser) {
      await fbUpdateProfile(currentUser, updates);
    }
  },

  onAuthStateChanged: (callback: (user: User | null) => void): (() => void) => {
    let unsubscribe: (() => void) | null = null;
    let cancelled = false;

    ensureFirebase().then((enabled) => {
      if (cancelled) return;

      if (!enabled) {
        callback(null);
        return;
      }

      import('firebase/auth').then(({ onAuthStateChanged: fbOnAuthStateChanged }) => {
        import('./config').then((config) => {
          if (!cancelled) {
            unsubscribe = fbOnAuthStateChanged(config.getAuthInstance(), (firebaseUser) => {
              if (firebaseUser) {
                callback(firebaseUserToUser(firebaseUser));
              } else {
                callback(null);
              }
            });
          }
        });
      });
    });

    return () => {
      cancelled = true;
      unsubscribe?.();
    };
  },
};
