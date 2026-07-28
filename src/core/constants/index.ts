export const APP_CONFIG = {
  name: 'TapOne',
  version: '1.0.0',
  buildNumber: '1',
  bundleIdentifier: 'com.tapone.app',
  scheme: 'tapone',
  apiBaseUrl: 'https://api.tapone.app',
  websiteUrl: 'https://tapone.app',
  supportEmail: 'support@tapone.app',
  privacyPolicyUrl: 'https://tapone.app/privacy',
  termsOfServiceUrl: 'https://tapone.app/terms',
} as const;

export const RAZORPAY_CONFIG = {
  keyId: process.env.EXPO_PUBLIC_RAZORPAY_KEY_ID || '',
  currency: 'INR',
  amount: 200000,
  amountFormatted: '₹2,000',
} as const;

export const ROUTES = {
  SPLASH: 'Splash',
  AUTH: 'Auth',
  MAIN: 'Main',
  LOGIN: 'Login',
  REGISTER: 'Register',
  ONBOARDING: 'Onboarding',
  HOME: 'Home',
  CARDS: 'Cards',
  CREATE: 'Create',
  LEADS: 'Leads',
  LEAD_DETAIL: 'LeadDetail',
  PROFILE: 'Profile',
  EDIT_CARD: 'EditCard',
  SHARE_CARD: 'ShareCard',
  PUBLIC_CARD: 'PublicCard',
  SETTINGS: 'Settings',
  NOTIFICATIONS: 'Notifications',
  TEMPLATES: 'Templates',
  SUBSCRIPTION: 'Subscription',
  PRICING: 'Pricing',
  MANAGE_SUBSCRIPTION: 'ManageSubscription',
  BILLING_HISTORY: 'BillingHistory',
} as const;

export const STORAGE_KEYS = {
  AUTH_TOKEN: 'auth_token',
  USER_DATA: 'user_data',
  ONBOARDING_COMPLETED: 'onboarding_completed',
  THEME_PREFERENCE: 'theme_preference',
  LAST_CARD_ID: 'last_card_id',
  SEARCH_HISTORY: 'search_history',
  NOTIFICATION_SETTINGS: 'notification_settings',
} as const;

export const FIRESTORE_COLLECTIONS = {
  USERS: 'users',
  CARDS: 'cards',
  CARD_VIEWS: 'card_views',
  CARD_SAVES: 'card_saves',
  CARD_LINKS: 'card_links',
  PLANS: 'plans',
  SUBSCRIPTIONS: 'subscriptions',
  ORDERS: 'orders',
  PAYMENTS: 'payments',
  BILLING_HISTORY: 'billing_history',
  PAYMENT_LOGS: 'payment_logs',
  COUPONS: 'coupons',
  REFERRALS: 'referrals',
  FEATURE_FLAGS: 'feature_flags',
  SYSTEM_SETTINGS: 'system_settings',
  LEADS: 'leads',
  NOTIFICATIONS: 'notifications',
  ANALYTICS: 'analytics',
  TEMPLATES: 'templates',
  ANNOUNCEMENTS: 'announcements',
} as const;

export const FEATURE_IDS = {
  CARDS: 'cards',
  TEMPLATES: 'templates',
  ANALYTICS: 'analytics',
  QR: 'qr',
  NFC: 'nfc',
  PRIORITY_SUPPORT: 'priority_support',
  REMOVE_BRANDING: 'remove_branding',
  ADVANCED_ANALYTICS: 'advanced_analytics',
  LEAD_MANAGEMENT: 'lead_management',
  LEAD_EXPORT: 'lead_export',
  CUSTOM_BRANDING: 'custom_branding',
  CUSTOM_DOMAIN: 'custom_domain',
} as const;

export const FEATURE_TIER_MAP: Record<string, 'free' | 'pro'> = {
  [FEATURE_IDS.CARDS]: 'free',
  [FEATURE_IDS.TEMPLATES]: 'free',
  [FEATURE_IDS.ANALYTICS]: 'free',
  [FEATURE_IDS.QR]: 'free',
  [FEATURE_IDS.NFC]: 'pro',
  [FEATURE_IDS.PRIORITY_SUPPORT]: 'pro',
  [FEATURE_IDS.REMOVE_BRANDING]: 'pro',
  [FEATURE_IDS.ADVANCED_ANALYTICS]: 'pro',
  [FEATURE_IDS.LEAD_MANAGEMENT]: 'pro',
  [FEATURE_IDS.LEAD_EXPORT]: 'pro',
  [FEATURE_IDS.CUSTOM_BRANDING]: 'pro',
  [FEATURE_IDS.CUSTOM_DOMAIN]: 'pro',
} as const;

export const RENEWAL_REMINDER_DAYS = [30, 15, 7, 3, 1] as const;

export const ANALYTICS_EVENTS = {
  CARD_VIEWED: 'card_viewed',
  CARD_CREATED: 'card_created',
  CARD_SHARED: 'card_shared',
  QR_SCANNED: 'qr_scanned',
  LINK_CLICKED: 'link_clicked',
  PROFILE_UPDATED: 'profile_updated',
  SUBSCRIPTION_CHANGED: 'subscription_changed',
  PAYMENT_COMPLETED: 'payment_completed',
  PAYMENT_FAILED: 'payment_failed',
  PLAN_UPGRADED: 'plan_upgraded',
  PLAN_DOWNGRADED: 'plan_downgraded',
} as const;

export const LEAD_STATUSES = ['new', 'interested', 'negotiation', 'converted', 'lost'] as const;

export const LEAD_SOURCES = ['qr', 'nfc', 'link', 'manual', 'other'] as const;

export const NOTIFICATION_TYPES = [
  'card_view',
  'card_share',
  'subscription',
  'system',
  'lead',
  'analytics',
] as const;

export const TEMPLATE_CATEGORIES = [
  'professional',
  'creative',
  'minimal',
  'bold',
  'modern',
] as const;

export const ANALYTICS_PERIODS = ['7d', '30d', '90d', '1y'] as const;

export const PAGE_SIZE = 20;
