import React, { createContext, useContext, ReactNode } from 'react';
import { useAuthStore } from '../../store/authStore';

interface AuthContextType {
  isLoading: boolean;
}

const AuthContext = createContext<AuthContextType>({
  isLoading: true,
});

export const useAuthContext = () => useContext(AuthContext);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const isLoading = useAuthStore((state) => state.isLoading);

  // Firebase auth state listener removed - using mock auth
  // To enable Firebase, uncomment the code below:
  /*
  import { onAuthStateChanged } from 'firebase/auth';
  import { auth } from '../../services/firebase/config';

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (user) {
        setUser({
          uid: user.uid,
          email: user.email,
          displayName: user.displayName,
          photoURL: user.photoURL,
          phoneNumber: user.phoneNumber,
          createdAt: user.metadata.creationTime || new Date().toISOString(),
          updatedAt: user.metadata.lastSignInTime || new Date().toISOString(),
          onboardingCompleted: false,
        });
      } else {
        setUser(null);
      }
      setLoading(false);
    });
    return () => unsubscribe();
  }, [setUser, setLoading]);
  */

  const value: AuthContextType = {
    isLoading,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};
