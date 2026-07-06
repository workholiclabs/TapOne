import { createMMKV } from 'react-native-mmkv';

export const mmkv = createMMKV({
  id: 'tapone-storage',
});

export const appStorage = {
  getString: (key: string): string | undefined => {
    return mmkv.getString(key);
  },

  setString: (key: string, value: string): void => {
    mmkv.set(key, value);
  },

  getNumber: (key: string): number | undefined => {
    return mmkv.getNumber(key);
  },

  setNumber: (key: string, value: number): void => {
    mmkv.set(key, value);
  },

  getBoolean: (key: string): boolean | undefined => {
    return mmkv.getBoolean(key);
  },

  setBoolean: (key: string, value: boolean): void => {
    mmkv.set(key, value);
  },

  getObject: <T>(key: string): T | undefined => {
    const json = mmkv.getString(key);
    if (!json) return undefined;
    try {
      return JSON.parse(json) as T;
    } catch {
      return undefined;
    }
  },

  setObject: <T>(key: string, value: T): void => {
    mmkv.set(key, JSON.stringify(value));
  },

  delete: (key: string): boolean => {
    return mmkv.remove(key);
  },

  clearAll: (): void => {
    mmkv.clearAll();
  },

  contains: (key: string): boolean => {
    return mmkv.contains(key);
  },
};

export const StorageKeys = {
  AUTH_TOKEN: 'auth_token',
  USER_DATA: 'user_data',
  ONBOARDING_COMPLETED: 'onboarding_completed',
  THEME_PREFERENCE: 'theme_preference',
  LAST_CARD_ID: 'last_card_id',
  SEARCH_HISTORY: 'search_history',
  NOTIFICATION_SETTINGS: 'notification_settings',
} as const;
