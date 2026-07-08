import AsyncStorage from '@react-native-async-storage/async-storage';

export const appStorage = {
  getString: async (key: string): Promise<string | null> => {
    return AsyncStorage.getItem(key);
  },

  setString: async (key: string, value: string): Promise<void> => {
    await AsyncStorage.setItem(key, value);
  },

  getNumber: async (key: string): Promise<number | null> => {
    const val = await AsyncStorage.getItem(key);
    if (val === null) return null;
    const num = Number(val);
    return isNaN(num) ? null : num;
  },

  setNumber: async (key: string, value: number): Promise<void> => {
    await AsyncStorage.setItem(key, String(value));
  },

  getBoolean: async (key: string): Promise<boolean | null> => {
    const val = await AsyncStorage.getItem(key);
    if (val === null) return null;
    return val === 'true';
  },

  setBoolean: async (key: string, value: boolean): Promise<void> => {
    await AsyncStorage.setItem(key, String(value));
  },

  getObject: async <T>(key: string): Promise<T | undefined> => {
    const json = await AsyncStorage.getItem(key);
    if (!json) return undefined;
    try {
      return JSON.parse(json) as T;
    } catch {
      return undefined;
    }
  },

  setObject: async <T>(key: string, value: T): Promise<void> => {
    await AsyncStorage.setItem(key, JSON.stringify(value));
  },

  delete: async (key: string): Promise<boolean> => {
    await AsyncStorage.removeItem(key);
    return true;
  },

  clearAll: async (): Promise<void> => {
    await AsyncStorage.clear();
  },

  contains: async (key: string): Promise<boolean> => {
    const val = await AsyncStorage.getItem(key);
    return val !== null;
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
