import { appStorage, StorageKeys } from '../../utils/storage';
import { User } from '../../types';
import { ensureFirebase, getFirebaseEnabled } from './config';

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

function firebaseUserToUser(firebaseUser: any): User {
  const now = new Date().toISOString();
  return {
    uid: firebaseUser.uid,
    email: firebaseUser.email,
    displayName: firebaseUser.displayName,
    photoURL: firebaseUser.photoURL,
    phoneNumber: firebaseUser.phoneNumber,
    createdAt: now,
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
  const { doc, setDoc } = await import("firebase/firestore");
  const config = await import("./config");

  try {
    const userCredential = await createUserWithEmailAndPassword(
      config.auth,
      email.trim().toLowerCase(),
      password
    );

    await fbUpdateProfile(userCredential.user, {
      displayName,
    });

    const user = firebaseUserToUser(userCredential.user);

    await setDoc(doc(config.db, "users", user.uid), {
      ...user,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });

    return user;
  } catch (error: any) {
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
      config.auth,
      email.trim().toLowerCase(),
      password
    );

    return firebaseUserToUser(userCredential.user);
  } catch (error: any) {
    switch (error.code) {
      case "auth/invalid-credential":
        throw new Error("Invalid email or password.");

      case "auth/user-disabled":
        throw new Error("Your account has been disabled.");

      case "auth/too-many-requests":
        throw new Error(
          "Too many failed attempts. Please wait a few minutes and try again."
        );

      case "auth/network-request-failed":
        throw new Error(
          "No internet connection. Please check your internet."
        );

      default:
        throw new Error("Unable to sign in. Please try again.");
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
    await fbSignOut(config.auth);
  },

  resetPassword: async (email: string): Promise<void> => {
    const enabled = await ensureFirebase();
    if (!enabled) return;

    const { sendPasswordResetEmail } = await import('firebase/auth');
    const config = await import('./config');
    await sendPasswordResetEmail(config.auth, email);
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
    if (config.auth.currentUser) {
      await fbUpdateProfile(config.auth.currentUser, updates);
    }
  },

  onAuthStateChanged: (callback: (user: User | null) => void): (() => void) => {
    let unsubscribe: (() => void) | null = null;
    let cancelled = false;

    getMockUser().then((mockUser) => {
      if (!cancelled) {
        callback(mockUser);
      }
    });

    ensureFirebase().then((enabled) => {
      if (enabled && !cancelled) {
        import('firebase/auth').then(({ onAuthStateChanged: fbOnAuthStateChanged }) => {
          import('./config').then((config) => {
            if (!cancelled) {
              unsubscribe = fbOnAuthStateChanged(config.auth, (firebaseUser: any) => {
                if (firebaseUser) {
                  callback(firebaseUserToUser(firebaseUser));
                } else {
                  callback(null);
                }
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
};
