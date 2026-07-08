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
  SETTINGS: 'Settings',
  NOTIFICATIONS: 'Notifications',
  TEMPLATES: 'Templates',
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
  SUBSCRIPTIONS: 'subscriptions',
  ORDERS: 'orders',
  LEADS: 'leads',
  NOTIFICATIONS: 'notifications',
  ANALYTICS: 'analytics',
  TEMPLATES: 'templates',
} as const;

export const ANALYTICS_EVENTS = {
  CARD_VIEWED: 'card_viewed',
  CARD_CREATED: 'card_created',
  CARD_SHARED: 'card_shared',
  QR_SCANNED: 'qr_scanned',
  LINK_CLICKED: 'link_clicked',
  PROFILE_UPDATED: 'profile_updated',
  SUBSCRIPTION_CHANGED: 'subscription_changed',
} as const;
