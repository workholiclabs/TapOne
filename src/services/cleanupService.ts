import { deleteImage, clearCachedUrl } from './uploadService';
import { firebaseStorage } from './firebase/storage';

export const STORAGE_PATHS = {
  userAvatar: (userId: string) => `users/${userId}/avatar`,
  userCover: (userId: string) => `users/${userId}/cover`,
  cardAvatar: (cardId: string) => `cards/${cardId}/avatar`,
  cardCover: (cardId: string) => `cards/${cardId}/cover`,
  cardBackground: (cardId: string) => `cards/${cardId}/background`,
  cardGallery: (cardId: string) => `cards/${cardId}/gallery`,
} as const;

export type ImageType = 'avatar' | 'cover' | 'background';

export async function deleteOldImage(
  ownerType: 'users' | 'cards',
  ownerId: string,
  imageType: ImageType,
  previousUrl?: string | null
): Promise<void> {
  if (!previousUrl) return;

  const path = `${ownerType}/${ownerId}/${imageType}`;
  clearCachedUrl(path);
  await deleteImage(path);
}

export async function replaceImageForOwner(
  ownerType: 'users' | 'cards',
  ownerId: string,
  imageType: ImageType,
  newUri: string,
  previousUrl?: string | null
): Promise<string> {
  await deleteOldImage(ownerType, ownerId, imageType, previousUrl);

  const { uploadImage } = await import('./uploadService');
  const path = `${ownerType}/${ownerId}/${imageType}`;
  const result = await uploadImage(path, newUri);
  return result.url;
}

export async function deleteAllCardImages(cardId: string): Promise<void> {
  const paths = [
    STORAGE_PATHS.cardAvatar(cardId),
    STORAGE_PATHS.cardCover(cardId),
    STORAGE_PATHS.cardBackground(cardId),
  ];

  await Promise.allSettled(
    paths.map((path) => {
      clearCachedUrl(path);
      return firebaseStorage.deleteFile(path);
    })
  );
}

export async function deleteUserImages(userId: string): Promise<void> {
  const paths = [
    STORAGE_PATHS.userAvatar(userId),
    STORAGE_PATHS.userCover(userId),
  ];

  await Promise.allSettled(
    paths.map((path) => {
      clearCachedUrl(path);
      return firebaseStorage.deleteFile(path);
    })
  );
}

export async function deleteFailedUpload(path: string): Promise<void> {
  clearCachedUrl(path);
  await deleteImage(path);
}
