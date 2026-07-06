import { create } from 'zustand';
import { User } from '../types/user';

interface AuthState {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  setUser: (user: User | null) => void;
  setLoading: (isLoading: boolean) => void;
  logout: () => void;
}

// Mock user for development (remove when Firebase is enabled)
const mockUser: User = {
  uid: 'mock-uid-123',
  email: 'arjun@tapconnect.com',
  displayName: 'Arjun Mehta',
  photoURL: null,
  phoneNumber: '+91 98765 43210',
  company: 'TapConnect',
  jobTitle: 'Product Designer',
  bio: 'I help brands design digital experiences that are intuitive, meaningful and impactful.',
  createdAt: '2026-01-15T10:00:00Z',
  updatedAt: '2026-06-20T14:30:00Z',
  onboardingCompleted: true,
  subscription: 'free',
};

export const useAuthStore = create<AuthState>((set) => ({
  user: mockUser,
  isLoading: false,
  isAuthenticated: true,
  setUser: (user) =>
    set({
      user,
      isAuthenticated: !!user,
      isLoading: false,
    }),
  setLoading: (isLoading) => set({ isLoading }),
  logout: () =>
    set({
      user: null,
      isAuthenticated: false,
      isLoading: false,
    }),
}));
