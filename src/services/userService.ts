import { replaceImageForOwner } from './cleanupService';
import { deleteImage } from './uploadService';
import { firebaseAuth } from './firebase/auth';
import { firebaseFirestore } from './firebase/firestore';
import { FIRESTORE_COLLECTIONS } from '../core/constants';
import { User } from '../types/user';

export interface UploadProfilePhotoResult {
  photoURL: string;
}

export async function uploadProfilePhoto(
  userId: string,
  uri: string,
  previousPhotoURL?: string | null
): Promise<UploadProfilePhotoResult> {
  const photoURL = await replaceImageForOwner('users', userId, 'avatar', uri, previousPhotoURL);

  await firebaseAuth.updateProfile({ photoURL });

  await firebaseFirestore.updateDocument<User>(
    FIRESTORE_COLLECTIONS.USERS,
    userId,
    { photoURL, updatedAt: new Date().toISOString() } as Partial<User>
  );

  return { photoURL };
}

export async function deleteProfilePhoto(userId: string): Promise<void> {
  await deleteImage(`users/${userId}/avatar`);

  await firebaseAuth.updateProfile({ photoURL: '' });

  await firebaseFirestore.updateDocument<User>(
    FIRESTORE_COLLECTIONS.USERS,
    userId,
    { photoURL: null, updatedAt: new Date().toISOString() } as Partial<User>
  );
}
