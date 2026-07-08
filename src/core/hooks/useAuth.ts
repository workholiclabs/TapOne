import { useState, useEffect, useCallback } from 'react';
import { useAuthStore } from '../../store/authStore';
import { User } from '../../types/user';
import { firebaseAuth } from '../../services/firebase/auth';
import { firebaseFirestore } from '../../services/firebase/firestore';
import { appStorage, StorageKeys } from '../../utils/storage';

export const useAuth = () => {
  const { user, isLoading, isAuthenticated, setUser, setLoading, logout } = useAuthStore();
  const [error, setError] = useState<string | null>(null);

  const signUp = useCallback(async (email: string, password: string, displayName: string) => {
    try {
      setLoading(true);
      setError(null);
      const newUser = await firebaseAuth.signUp(email, password, displayName);

      try {
        await firebaseFirestore.setDocument('users', newUser.uid, newUser);
      } catch {}

      setUser(newUser);
      await appStorage.setObject(StorageKeys.USER_DATA, newUser);
      return newUser;
    } catch (err: any) {
      setError(err.message || 'Sign up failed');
      throw err;
    } finally {
      setLoading(false);
    }
  }, [setUser, setLoading]);

  const signIn = useCallback(async (email: string, password: string) => {
    try {
      setLoading(true);
      setError(null);
      const userData = await firebaseAuth.signIn(email, password);

      if (userData) {
        try {
          const existingUser = await firebaseFirestore.getDocument<User>('users', userData.uid);
          if (!existingUser) {
            await firebaseFirestore.setDocument('users', userData.uid, userData);
          }
        } catch {}
      }

      setUser(userData);
      await appStorage.setObject(StorageKeys.USER_DATA, userData);
      return userData;
    } catch (err: any) {
      setError(err.message || 'Sign in failed');
      throw err;
    } finally {
      setLoading(false);
    }
  }, [setUser, setLoading]);

  const signOut = useCallback(async () => {
    try {
      await firebaseAuth.signOut();
      logout();
      await appStorage.delete(StorageKeys.USER_DATA);
      await appStorage.delete(StorageKeys.AUTH_TOKEN);
    } catch (err: any) {
      setError(err.message || 'Sign out failed');
    }
  }, [logout]);

  const resetPassword = useCallback(async (email: string) => {
    try {
      setError(null);
      await firebaseAuth.resetPassword(email);
    } catch (err: any) {
      setError(err.message || 'Password reset failed');
      throw err;
    }
  }, []);

  const updateProfile = useCallback(async (updates: Partial<User>) => {
    try {
      setLoading(true);
      if (user) {
        await firebaseAuth.updateProfile({
          displayName: updates.displayName ?? undefined,
          photoURL: updates.photoURL ?? undefined,
        });

        try {
          await firebaseFirestore.updateDocument('users', user.uid, updates);
        } catch {}

        const updatedUser = { ...user, ...updates, updatedAt: new Date().toISOString() };
        setUser(updatedUser);
        await appStorage.setObject(StorageKeys.USER_DATA, updatedUser);
      }
    } catch (err: any) {
      setError(err.message || 'Profile update failed');
      throw err;
    } finally {
      setLoading(false);
    }
  }, [user, setUser, setLoading]);

  useEffect(() => {
    appStorage.getObject<User>(StorageKeys.USER_DATA).then((storedUser) => {
      if (storedUser && !user) {
        setUser(storedUser);
      }
    });
  }, []);

  return {
    user,
    isLoading,
    isAuthenticated,
    error,
    signUp,
    signIn,
    signOut,
    resetPassword,
    updateProfile,
  };
};
