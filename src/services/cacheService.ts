import { appStorage } from '../utils/storage';

export interface CacheEntry<T> {
  data: T;
  timestamp: number;
  expiry: number;
}

export interface CacheOptions {
  ttlMs?: number;
  maxEntries?: number;
  persistent?: boolean;
}

const DEFAULT_TTL_MS = 5 * 60 * 1000;
const DEFAULT_MAX_ENTRIES = 100;
const CACHE_PREFIX = 'cache_';

class CacheManager {
  private memoryCache = new Map<string, CacheEntry<unknown>>();
  private defaultTTL: number;
  private maxEntries: number;

  constructor(options?: CacheOptions) {
    this.defaultTTL = options?.ttlMs ?? DEFAULT_TTL_MS;
    this.maxEntries = options?.maxEntries ?? DEFAULT_MAX_ENTRIES;
  }

  async get<T>(key: string): Promise<T | null> {
    const memEntry = this.memoryCache.get(key) as CacheEntry<T> | undefined;
    if (memEntry && Date.now() - memEntry.timestamp < memEntry.expiry) {
      return memEntry.data;
    }

    try {
      const stored = await appStorage.getObject<CacheEntry<T>>(`${CACHE_PREFIX}${key}`);
      if (stored && Date.now() - stored.timestamp < stored.expiry) {
        this.memoryCache.set(key, stored);
        return stored.data;
      }
    } catch {}

    return null;
  }

  async set<T>(key: string, data: T, ttlMs?: number): Promise<void> {
    const expiry = ttlMs ?? this.defaultTTL;
    const entry: CacheEntry<T> = {
      data,
      timestamp: Date.now(),
      expiry,
    };

    this.memoryCache.set(key, entry);

    if (this.memoryCache.size > this.maxEntries) {
      const firstKey = this.memoryCache.keys().next().value;
      if (firstKey) this.memoryCache.delete(firstKey);
    }

    try {
      await appStorage.setObject(`${CACHE_PREFIX}${key}`, entry);
    } catch {}
  }

  async delete(key: string): Promise<void> {
    this.memoryCache.delete(key);
    try {
      await appStorage.delete(`${CACHE_PREFIX}${key}`);
    } catch {}
  }

  async clear(): Promise<void> {
    this.memoryCache.clear();
  }

  async has(key: string): Promise<boolean> {
    const data = await this.get(key);
    return data !== null;
  }

  async getOrSet<T>(key: string, factory: () => Promise<T>, ttlMs?: number): Promise<T> {
    const cached = await this.get<T>(key);
    if (cached !== null) return cached;

    const data = await factory();
    await this.set(key, data, ttlMs);
    return data;
  }

  async invalidatePattern(pattern: string): Promise<void> {
    const regex = new RegExp(pattern);
    for (const key of this.memoryCache.keys()) {
      if (regex.test(key)) {
        this.memoryCache.delete(key);
      }
    }
  }

  getStats(): { memorySize: number; keys: string[] } {
    return {
      memorySize: this.memoryCache.size,
      keys: Array.from(this.memoryCache.keys()),
    };
  }
}

export const queryCache = new CacheManager({ ttlMs: 5 * 60 * 1000, maxEntries: 200 });
export const imageCache = new CacheManager({ ttlMs: 24 * 60 * 60 * 1000, maxEntries: 500 });
export const storageCache = new CacheManager({ ttlMs: 60 * 60 * 1000, maxEntries: 100 });
export const dashboardCache = new CacheManager({ ttlMs: 2 * 60 * 1000, maxEntries: 50 });
export const analyticsCache = new CacheManager({ ttlMs: 5 * 60 * 1000, maxEntries: 50 });

export async function cacheQuery<T>(key: string, data: T, ttlMs?: number): Promise<void> {
  await queryCache.set(key, data, ttlMs);
}

export async function getCachedQuery<T>(key: string): Promise<T | null> {
  return queryCache.get<T>(key);
}

export async function invalidateQueryCache(pattern?: string): Promise<void> {
  if (pattern) {
    await queryCache.invalidatePattern(pattern);
  } else {
    await queryCache.clear();
  }
}

export async function cacheImage(uri: string, cachedUri: string): Promise<void> {
  await imageCache.set(uri, cachedUri, 7 * 24 * 60 * 60 * 1000);
}

export async function getCachedImage(uri: string): Promise<string | null> {
  return imageCache.get<string>(uri);
}

export async function cacheDashboardData<T>(key: string, data: T): Promise<void> {
  await dashboardCache.set(key, data, 2 * 60 * 1000);
}

export async function getCachedDashboardData<T>(key: string): Promise<T | null> {
  return dashboardCache.get<T>(key);
}

export async function cacheAnalyticsData<T>(key: string, data: T): Promise<void> {
  await analyticsCache.set(key, data, 5 * 60 * 1000);
}

export async function getCachedAnalyticsData<T>(key: string): Promise<T | null> {
  return analyticsCache.get<T>(key);
}

export function clearAllCaches(): Promise<void[]> {
  return Promise.all([
    queryCache.clear(),
    imageCache.clear(),
    storageCache.clear(),
    dashboardCache.clear(),
    analyticsCache.clear(),
  ]);
}
