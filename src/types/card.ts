import { SocialLinks } from './user';

export interface Card {
  id: string;
  userId: string;
  title: string;
  slug: string;
  templateId: string;
  isActive: boolean;
  isArchived: boolean;
  isPublic: boolean;
  profile: CardProfile;
  sections: CardSection[];
  socialLinks: SocialLinks;
  settings: CardSettings;
  createdAt: string;
  updatedAt: string;
}

export interface CardProfile {
  name: string;
  jobTitle: string;
  company: string;
  bio: string;
  avatar: string | null;
  coverImage: string | null;
  email: string;
  phone: string;
  website: string;
  location: string;
}

export interface CardSection {
  id: string;
  type: CardSectionType;
  title: string;
  content: string;
  url?: string;
  items?: CardSectionItem[];
  order: number;
  isVisible: boolean;
}

export type CardSectionType =
  | 'text'
  | 'links'
  | 'portfolio'
  | 'testimonials'
  | 'services'
  | 'certifications'
  | 'custom';

export interface CardSectionItem {
  id: string;
  title: string;
  description?: string;
  url?: string;
  image?: string;
}

export interface CardLink {
  id: string;
  type: string;
  url: string;
}

export interface CardSocial {
  platform: string;
  url: string;
}

export interface CardSettings {
  theme: CardTheme;
  domain?: string;
  showAnalytics: boolean;
  enableNFC: boolean;
  enableQR: boolean;
  enableLink: boolean;
  links?: CardLink[];
  socials?: CardSocial[];
}

export interface CardTheme {
  primaryColor: string;
  backgroundColor: string;
  textColor: string;
  fontFamily: string;
  style: 'modern' | 'minimal' | 'bold' | 'creative' | 'rounded' | 'square' | 'glass';
}

export interface CardView {
  id: string;
  cardId: string;
  viewerIp?: string;
  viewerLocation?: string;
  referrer?: string;
  device: string;
  browser?: string;
  os: string;
  viewedAt: string;
}

export interface CardShare {
  id: string;
  cardId: string;
  userId: string;
  type: 'link' | 'qr' | 'nfc';
  url: string;
  scans: number;
  clicks: number;
  saves: number;
  createdAt: string;
}

export interface CardTemplate {
  id: string;
  name: string;
  description: string;
  category: string;
  thumbnail: string;
  theme: CardTheme;
  isPremium: boolean;
  previewUrl: string;
}
