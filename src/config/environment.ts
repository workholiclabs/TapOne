export type Environment = 'development' | 'staging' | 'production';

export interface EnvironmentConfig {
  name: Environment;
  apiBaseUrl: string;
  firebaseConfig: {
    apiKey: string;
    authDomain: string;
    projectId: string;
    storageBucket: string;
    messagingSenderId: string;
    appId: string;
  };
  analyticsEnabled: boolean;
  crashReportingEnabled: boolean;
  logLevel: 'debug' | 'info' | 'warn' | 'error';
  features: {
    offlineMode: boolean;
    analytics: boolean;
    crashReporting: boolean;
    performanceMonitoring: boolean;
  };
}

const ENVIRONMENTS: Record<Environment, EnvironmentConfig> = {
  development: {
    name: 'development',
    apiBaseUrl: 'http://localhost:3000',
    firebaseConfig: {
      apiKey: process.env.EXPO_PUBLIC_FIREBASE_API_KEY || '',
      authDomain: process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN || '',
      projectId: process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID || '',
      storageBucket: process.env.EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET || '',
      messagingSenderId: process.env.EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID || '',
      appId: process.env.EXPO_PUBLIC_FIREBASE_APP_ID || '',
    },
    analyticsEnabled: false,
    crashReportingEnabled: false,
    logLevel: 'debug',
    features: {
      offlineMode: true,
      analytics: false,
      crashReporting: false,
      performanceMonitoring: false,
    },
  },
  staging: {
    name: 'staging',
    apiBaseUrl: 'https://staging-api.tapone.app',
    firebaseConfig: {
      apiKey: process.env.EXPO_PUBLIC_FIREBASE_API_KEY || '',
      authDomain: process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN || '',
      projectId: process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID || '',
      storageBucket: process.env.EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET || '',
      messagingSenderId: process.env.EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID || '',
      appId: process.env.EXPO_PUBLIC_FIREBASE_APP_ID || '',
    },
    analyticsEnabled: true,
    crashReportingEnabled: true,
    logLevel: 'info',
    features: {
      offlineMode: true,
      analytics: true,
      crashReporting: true,
      performanceMonitoring: true,
    },
  },
  production: {
    name: 'production',
    apiBaseUrl: 'https://api.tapone.app',
    firebaseConfig: {
      apiKey: process.env.EXPO_PUBLIC_FIREBASE_API_KEY || '',
      authDomain: process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN || '',
      projectId: process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID || '',
      storageBucket: process.env.EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET || '',
      messagingSenderId: process.env.EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID || '',
      appId: process.env.EXPO_PUBLIC_FIREBASE_APP_ID || '',
    },
    analyticsEnabled: true,
    crashReportingEnabled: true,
    logLevel: 'warn',
    features: {
      offlineMode: true,
      analytics: true,
      crashReporting: true,
      performanceMonitoring: true,
    },
  },
};

function detectEnvironment(): Environment {
  if (__DEV__) return 'development';

  const hostname = typeof window !== 'undefined' ? window.location.hostname : '';
  if (hostname.includes('staging')) return 'staging';

  return 'production';
}

let currentEnv: Environment = detectEnvironment();

export function getEnvironment(): Environment {
  return currentEnv;
}

export function setEnvironment(env: Environment): void {
  currentEnv = env;
}

export function getConfig(): EnvironmentConfig {
  return ENVIRONMENTS[currentEnv];
}

export function isDevelopment(): boolean {
  return currentEnv === 'development';
}

export function isStaging(): boolean {
  return currentEnv === 'staging';
}

export function isProduction(): boolean {
  return currentEnv === 'production';
}

export function isFeatureEnabled(feature: keyof EnvironmentConfig['features']): boolean {
  return getConfig().features[feature];
}
