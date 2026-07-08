import { appStorage } from '../../utils/storage';
import { ensureFirebase } from './config';

const MOCK_STORAGE: Record<string, string> = {};

async function getMockUrl(path: string): Promise<string> {
  const stored = await appStorage.getString(`_mock_storage_${path}`);
  if (stored) return stored;
  return `mock://storage/${path}`;
}

async function setMockUrl(path: string, url: string): Promise<void> {
  MOCK_STORAGE[path] = url;
  await appStorage.setString(`_mock_storage_${path}`, url);
}

export const firebaseStorage = {
  uploadImage: async (path: string, uri: string): Promise<string> => {
    const enabled = await ensureFirebase();
    if (!enabled) {
      const mockUrl = `mock://storage/${path}?t=${Date.now()}`;
      await setMockUrl(path, mockUrl);
      return mockUrl;
    }

    try {
      const { ref, uploadBytes, getDownloadURL } = await import('firebase/storage');
      const config = await import('./config');
      const response = await fetch(uri);
      const blob = await response.blob();
      const storageRef = ref(config.storage, path);
      await uploadBytes(storageRef, blob);
      return await getDownloadURL(storageRef);
    } catch (error) {
      console.error(`[Storage] uploadImage(${path}):`, error);
      throw error;
    }
  },

  getDownloadURL: async (path: string): Promise<string> => {
    const enabled = await ensureFirebase();
    if (!enabled) {
      return getMockUrl(path);
    }

    try {
      const { ref, getDownloadURL } = await import('firebase/storage');
      const config = await import('./config');
      const storageRef = ref(config.storage, path);
      return await getDownloadURL(storageRef);
    } catch (error) {
      console.error(`[Storage] getDownloadURL(${path}):`, error);
      throw error;
    }
  },

  deleteFile: async (path: string): Promise<void> => {
    const enabled = await ensureFirebase();
    if (!enabled) {
      delete MOCK_STORAGE[path];
      await appStorage.delete(`_mock_storage_${path}`);
      return;
    }

    try {
      const { ref, deleteObject } = await import('firebase/storage');
      const config = await import('./config');
      const storageRef = ref(config.storage, path);
      await deleteObject(storageRef);
    } catch (error) {
      console.error(`[Storage] deleteFile(${path}):`, error);
      throw error;
    }
  },

  listFiles: async (path: string): Promise<string[]> => {
    const enabled = await ensureFirebase();
    if (!enabled) {
      return Object.keys(MOCK_STORAGE)
        .filter((key) => key.startsWith(path))
        .map((key) => MOCK_STORAGE[key]);
    }

    try {
      const { ref, listAll, getDownloadURL } = await import('firebase/storage');
      const config = await import('./config');
      const storageRef = ref(config.storage, path);
      const result = await listAll(storageRef);
      return await Promise.all(
        result.items.map((item: any) => getDownloadURL(item))
      );
    } catch (error) {
      console.error(`[Storage] listFiles(${path}):`, error);
      throw error;
    }
  },
};
