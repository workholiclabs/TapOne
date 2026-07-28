export type SupportedLocale = 'en' | 'es' | 'fr' | 'de' | 'ja' | 'ko' | 'zh' | 'pt' | 'ar';

export interface LocaleConfig {
  code: SupportedLocale;
  name: string;
  nativeName: string;
  direction: 'ltr' | 'rtl';
  dateFormat: string;
  timeFormat: string;
  numberFormat: {
    decimal: string;
    thousands: string;
  };
}

export const LOCALES: Record<SupportedLocale, LocaleConfig> = {
  en: {
    code: 'en',
    name: 'English',
    nativeName: 'English',
    direction: 'ltr',
    dateFormat: 'MM/DD/YYYY',
    timeFormat: 'hh:mm A',
    numberFormat: { decimal: '.', thousands: ',' },
  },
  es: {
    code: 'es',
    name: 'Spanish',
    nativeName: 'Español',
    direction: 'ltr',
    dateFormat: 'DD/MM/YYYY',
    timeFormat: 'HH:mm',
    numberFormat: { decimal: ',', thousands: '.' },
  },
  fr: {
    code: 'fr',
    name: 'French',
    nativeName: 'Français',
    direction: 'ltr',
    dateFormat: 'DD/MM/YYYY',
    timeFormat: 'HH:mm',
    numberFormat: { decimal: ',', thousands: ' ' },
  },
  de: {
    code: 'de',
    name: 'German',
    nativeName: 'Deutsch',
    direction: 'ltr',
    dateFormat: 'DD.MM.YYYY',
    timeFormat: 'HH:mm',
    numberFormat: { decimal: ',', thousands: '.' },
  },
  ja: {
    code: 'ja',
    name: 'Japanese',
    nativeName: '日本語',
    direction: 'ltr',
    dateFormat: 'YYYY年MM月DD日',
    timeFormat: 'HH:mm',
    numberFormat: { decimal: '.', thousands: ',' },
  },
  ko: {
    code: 'ko',
    name: 'Korean',
    nativeName: '한국어',
    direction: 'ltr',
    dateFormat: 'YYYY년 MM월 DD일',
    timeFormat: 'HH:mm',
    numberFormat: { decimal: '.', thousands: ',' },
  },
  zh: {
    code: 'zh',
    name: 'Chinese',
    nativeName: '中文',
    direction: 'ltr',
    dateFormat: 'YYYY年MM月DD日',
    timeFormat: 'HH:mm',
    numberFormat: { decimal: '.', thousands: ',' },
  },
  pt: {
    code: 'pt',
    name: 'Portuguese',
    nativeName: 'Português',
    direction: 'ltr',
    dateFormat: 'DD/MM/YYYY',
    timeFormat: 'HH:mm',
    numberFormat: { decimal: ',', thousands: '.' },
  },
  ar: {
    code: 'ar',
    name: 'Arabic',
    nativeName: 'العربية',
    direction: 'rtl',
    dateFormat: 'DD/MM/YYYY',
    timeFormat: 'HH:mm',
    numberFormat: { decimal: '٫', thousands: '٬' },
  },
};

export interface TranslationKeys {
  common: {
    loading: string;
    error: string;
    retry: string;
    cancel: string;
    save: string;
    delete: string;
    edit: string;
    close: string;
    back: string;
    next: string;
    done: string;
    yes: string;
    no: string;
    ok: string;
  };
  auth: {
    login: string;
    logout: string;
    signup: string;
    forgotPassword: string;
    resetPassword: string;
    email: string;
    password: string;
    confirmPassword: string;
  };
  card: {
    title: string;
    subtitle: string;
    share: string;
    edit: string;
    delete: string;
    preview: string;
    download: string;
    customize: string;
  };
  profile: {
    name: string;
    email: string;
    phone: string;
    bio: string;
    avatar: string;
    settings: string;
  };
  dashboard: {
    title: string;
    analytics: string;
    leads: string;
    cards: string;
    views: string;
    shares: string;
  };
  settings: {
    title: string;
    account: string;
    notifications: string;
    privacy: string;
    appearance: string;
    language: string;
  };
  errors: {
    network: string;
    unauthorized: string;
    forbidden: string;
    notFound: string;
    serverError: string;
  };
  time: {
    now: string;
    today: string;
    yesterday: string;
    daysAgo: (days: number) => string;
    hoursAgo: (hours: number) => string;
    minutesAgo: (minutes: number) => string;
  };
}

const enTranslations: TranslationKeys = {
  common: {
    loading: 'Loading...',
    error: 'Error',
    retry: 'Retry',
    cancel: 'Cancel',
    save: 'Save',
    delete: 'Delete',
    edit: 'Edit',
    close: 'Close',
    back: 'Back',
    next: 'Next',
    done: 'Done',
    yes: 'Yes',
    no: 'No',
    ok: 'OK',
  },
  auth: {
    login: 'Log In',
    logout: 'Log Out',
    signup: 'Sign Up',
    forgotPassword: 'Forgot Password?',
    resetPassword: 'Reset Password',
    email: 'Email',
    password: 'Password',
    confirmPassword: 'Confirm Password',
  },
  card: {
    title: 'Card',
    subtitle: 'Subtitle',
    share: 'Share',
    edit: 'Edit',
    delete: 'Delete',
    preview: 'Preview',
    download: 'Download',
    customize: 'Customize',
  },
  profile: {
    name: 'Name',
    email: 'Email',
    phone: 'Phone',
    bio: 'Bio',
    avatar: 'Avatar',
    settings: 'Settings',
  },
  dashboard: {
    title: 'Dashboard',
    analytics: 'Analytics',
    leads: 'Leads',
    cards: 'Cards',
    views: 'Views',
    shares: 'Shares',
  },
  settings: {
    title: 'Settings',
    account: 'Account',
    notifications: 'Notifications',
    privacy: 'Privacy',
    appearance: 'Appearance',
    language: 'Language',
  },
  errors: {
    network: 'Network error. Please check your connection.',
    unauthorized: 'You are not authorized.',
    forbidden: 'Access denied.',
    notFound: 'Resource not found.',
    serverError: 'Server error. Please try again later.',
  },
  time: {
    now: 'Just now',
    today: 'Today',
    yesterday: 'Yesterday',
    daysAgo: (days) => `${days} day${days === 1 ? '' : 's'} ago`,
    hoursAgo: (hours) => `${hours} hour${hours === 1 ? '' : 's'} ago`,
    minutesAgo: (minutes) => `${minutes} minute${minutes === 1 ? '' : 's'} ago`,
  },
};

const translations: Partial<Record<SupportedLocale, TranslationKeys>> = {
  en: enTranslations,
};

let currentLocale: SupportedLocale = 'en';

export function setLocale(locale: SupportedLocale): void {
  currentLocale = locale;
}

export function getLocale(): SupportedLocale {
  return currentLocale;
}

export function getLocaleConfig(): LocaleConfig {
  return LOCALES[currentLocale];
}

export function t<K extends keyof TranslationKeys>(
  section: K,
  key: keyof TranslationKeys[K],
  params?: Record<string, unknown>
): string {
  const localeTranslations = translations[currentLocale] || translations.en;
  if (!localeTranslations) return String(key);

  const sectionTranslations = localeTranslations[section];
  if (!sectionTranslations) return String(key);

  const value = sectionTranslations[key];
  if (typeof value === 'function') {
    return (value as (params: Record<string, unknown>) => string)(params || {});
  }

  return String(value || key);
}

export function addTranslations(locale: SupportedLocale, localeTranslations: TranslationKeys): void {
  translations[locale] = localeTranslations;
}

export function getSupportedLocales(): SupportedLocale[] {
  return Object.keys(LOCALES) as SupportedLocale[];
}

export function isRTL(): boolean {
  return LOCALES[currentLocale].direction === 'rtl';
}

export function formatDate(date: Date, format?: string): string {
  const config = LOCALES[currentLocale];
  const fmt = format || config.dateFormat;

  const day = date.getDate().toString().padStart(2, '0');
  const month = (date.getMonth() + 1).toString().padStart(2, '0');
  const year = date.getFullYear().toString();

  return fmt
    .replace('DD', day)
    .replace('MM', month)
    .replace('YYYY', year);
}

export function formatTime(date: Date, format?: string): string {
  const config = LOCALES[currentLocale];
  const fmt = format || config.timeFormat;

  const hours24 = date.getHours();
  const minutes = date.getMinutes().toString().padStart(2, '0');
  const hours12 = hours24 % 12 || 12;
  const ampm = hours24 >= 12 ? 'PM' : 'AM';

  return fmt
    .replace('HH', hours24.toString().padStart(2, '0'))
    .replace('hh', hours12.toString().padStart(2, '0'))
    .replace('mm', minutes)
    .replace('A', ampm);
}

export function formatNumber(num: number): string {
  const config = LOCALES[currentLocale];
  const parts = num.toFixed(2).split('.');
  parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, config.numberFormat.thousands);
  return parts.join(config.numberFormat.decimal);
}
