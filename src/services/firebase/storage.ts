// Firebase Storage removed - using local storage
// To enable Firebase, uncomment the code below:

/*
import { ref, uploadBytes, getDownloadURL, deleteObject, listAll } from 'firebase/storage';
import { storage } from './config';

export const firebaseStorage = {
  uploadImage: async (path: string, uri: string): Promise<string> => {
    const response = await fetch(uri);
    const blob = await response.blob();
    const storageRef = ref(storage, path);
    await uploadBytes(storageRef, blob);
    return getDownloadURL(storageRef);
  },
  getDownloadURL: async (path: string): Promise<string> => {
    const storageRef = ref(storage, path);
    return getDownloadURL(storageRef);
  },
  deleteFile: async (path: string): Promise<void> => {
    const storageRef = ref(storage, path);
    await deleteObject(storageRef);
  },
  listFiles: async (path: string): Promise<string[]> => {
    const storageRef = ref(storage, path);
    const result = await listAll(storageRef);
    return Promise.all(result.items.map((item) => getDownloadURL(item)));
  },
};
*/

// Mock exports
export const firebaseStorage = {
  uploadImage: async () => '',
  getDownloadURL: async () => '',
  deleteFile: async () => {},
  listFiles: async () => [],
};
