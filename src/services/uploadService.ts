import { firebaseStorage } from './firebase/storage';
import { validateImage, isLocalUri } from './imageValidation';
import { compressImage, getCompressionOptions } from './imageCompression';

export interface UploadOptions {
  maxRetries?: number;
  retryDelayMs?: number;
  compress?: boolean;
}

export interface UploadResult {
  url: string;
  path: string;
}

const urlCache = new Map<string, string>();

export function getCachedUrl(path: string): string | undefined {
  return urlCache.get(path);
}

export function setCachedUrl(path: string, url: string): void {
  urlCache.set(path, url);
}

export function clearCachedUrl(path: string): void {
  urlCache.delete(path);
}

export function clearAllCachedUrls(): void {
  urlCache.clear();
}

async function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export async function uploadImage(
  path: string,
  uri: string,
  options: UploadOptions = {}
): Promise<UploadResult> {
  const { maxRetries = 3, retryDelayMs = 1000, compress = true } = options;

  const validation = await validateImage(uri);
  if (!validation.isValid) {
    throw new Error(validation.error);
  }

  let uploadUri = uri;
  if (compress && isLocalUri(uri)) {
    const compressionOpts = getCompressionOptions(
      path.includes('/avatar') ? 'avatar' :
      path.includes('/cover') ? 'cover' : 'background'
    );
    const compressed = await compressImage(uri, compressionOpts);
    uploadUri = compressed.uri;
  }

  let lastError: Error | null = null;

  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      const url = await firebaseStorage.uploadImage(path, uploadUri);
      setCachedUrl(path, url);
      return { url, path };
    } catch (error) {
      lastError = error instanceof Error ? error : new Error(String(error));

      if (__DEV__) {
        console.warn(
          `[UploadService] Attempt ${attempt}/${maxRetries} failed for ${path}:`,
          lastError.message
        );
      }

      if (attempt < maxRetries) {
        await sleep(retryDelayMs * attempt);
      }
    }
  }

  throw new Error(
    `Upload failed after ${maxRetries} attempts: ${lastError?.message || 'Unknown error'}`
  );
}

export async function deleteImage(path: string): Promise<void> {
  clearCachedUrl(path);
  try {
    await firebaseStorage.deleteFile(path);
  } catch (error) {
    if (__DEV__) {
      console.warn(`[UploadService] Delete failed for ${path}:`, error);
    }
  }
}

export async function replaceImage(
  path: string,
  newUri: string,
  previousUrl?: string | null,
  options: UploadOptions = {}
): Promise<UploadResult> {
  if (previousUrl) {
    await deleteImage(path);
  }

  return uploadImage(path, newUri, options);
}

export async function cleanupOrphanImages(
  basePath: string,
  activePaths: string[]
): Promise<void> {
  try {
    const allUrls = await firebaseStorage.listFiles(basePath);
    for (const url of allUrls) {
      const isActive = activePaths.some((p) => url.includes(p));
      if (!isActive) {
        const path = url.split('/').slice(-2).join('/');
        await deleteImage(path);
      }
    }
  } catch (error) {
    if (__DEV__) {
      console.warn('[UploadService] Orphan cleanup failed:', error);
    }
  }
}
