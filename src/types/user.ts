export interface User {
  uid: string;
  email: string | null;
  displayName: string | null;
  photoURL: string | null;
  phoneNumber: string | null;
  bio?: string;
  company?: string;
  jobTitle?: string;
  website?: string;
  socialLinks?: SocialLinks;
  createdAt: string;
  updatedAt: string;
  subscription?: SubscriptionTier;
  onboardingCompleted: boolean;
}

export interface SocialLinks {
  linkedin?: string;
  twitter?: string;
  instagram?: string;
  github?: string;
  youtube?: string;
  tiktok?: string;
}

export type SubscriptionTier = 'free' | 'pro' | 'enterprise';

export interface UserProfile extends User {
  cardCount: number;
  totalViews: number;
  totalSaves: number;
}
