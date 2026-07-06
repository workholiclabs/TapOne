import { useAuthStore } from '../../store/authStore';
import { User } from '../../types/user';

export const useAuth = () => {
  const { user, isLoading, isAuthenticated } = useAuthStore();

  const signUp = async (email: string, password: string, displayName: string) => {
    // Mock sign up - in production, replace with Firebase
    const mockUser: User = {
      uid: 'mock-uid-' + Date.now(),
      email,
      displayName,
      photoURL: null,
      phoneNumber: null,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      onboardingCompleted: false,
    };
    useAuthStore.getState().setUser(mockUser);
    return mockUser;
  };

  const signIn = async (email: string, password: string) => {
    // Mock sign in - in production, replace with Firebase
    const mockUser: User = {
      uid: 'mock-uid-' + Date.now(),
      email,
      displayName: email.split('@')[0],
      photoURL: null,
      phoneNumber: null,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      onboardingCompleted: false,
    };
    useAuthStore.getState().setUser(mockUser);
    return mockUser;
  };

  const signOut = async () => {
    // Mock sign out - in production, replace with Firebase
    useAuthStore.getState().logout();
  };

  const resetPassword = async (email: string) => {
    // Mock reset password - in production, replace with Firebase
    console.log('Password reset email sent to:', email);
  };

  return {
    user,
    isLoading,
    isAuthenticated,
    signUp,
    signIn,
    signOut,
    resetPassword,
  };
};
