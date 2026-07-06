// Firebase Auth removed - using mock auth in useAuth hook
// To enable Firebase, uncomment the code below:

/*
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut as firebaseSignOut,
  updateProfile,
  sendPasswordResetEmail,
} from 'firebase/auth';
import { auth } from './config';

export const firebaseAuth = {
  signUp: async (email: string, password: string, displayName: string) => {
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    await updateProfile(userCredential.user, { displayName });
    return userCredential.user;
  },
  signIn: async (email: string, password: string) => {
    const userCredential = await signInWithEmailAndPassword(auth, email, password);
    return userCredential.user;
  },
  signOut: async () => {
    await firebaseSignOut(auth);
  },
  resetPassword: async (email: string) => {
    await sendPasswordResetEmail(auth, email);
  },
  updateProfile: async (updates: { displayName?: string; photoURL?: string }) => {
    if (auth.currentUser) {
      await updateProfile(auth.currentUser, updates);
    }
  },
};
*/

// Mock exports
export const firebaseAuth = {
  signUp: async () => ({}),
  signIn: async () => ({}),
  signOut: async () => {},
  resetPassword: async () => {},
  updateProfile: async () => {},
};
