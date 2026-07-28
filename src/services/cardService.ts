import { Card } from '../types/card';
import { firebaseFirestore } from './firebase/firestore';
import { FIRESTORE_COLLECTIONS } from '../core/constants';
import { generateId, generateSlug } from '../utils/helpers';
import {
  replaceImageForOwner,
  deleteAllCardImages,
  deleteOldImage,
} from './cleanupService';

export async function createCardDocument(
  cardData: Partial<Card>,
  userId: string
): Promise<Card> {
  const id = generateId();
  let slug = generateSlug(cardData.title || 'untitled');

  slug = await ensureUniqueSlug(slug);

  const now = new Date().toISOString();
  const newCard: Card = {
    id,
    userId,
    title: cardData.title || 'Untitled Card',
    slug,
    templateId: cardData.templateId || 'modern',
    isActive: true,
    isArchived: false,
    isPublic: cardData.isPublic ?? true,
    profile: cardData.profile || {
      name: '',
      jobTitle: '',
      company: '',
      bio: '',
      avatar: null,
      coverImage: null,
      email: '',
      phone: '',
      website: '',
      location: '',
    },
    sections: cardData.sections || [],
    socialLinks: cardData.socialLinks || {},
    settings: cardData.settings || {
      theme: {
        primaryColor: '#632CCE',
        backgroundColor: '#FFFFFF',
        textColor: '#1A1A1A',
        fontFamily: 'Inter',
        style: 'modern',
      },
      showAnalytics: true,
      enableNFC: true,
      enableQR: true,
      enableLink: true,
    },
    createdAt: now,
    updatedAt: now,
  };

  await firebaseFirestore.setDocument(FIRESTORE_COLLECTIONS.CARDS, id, newCard);
  return newCard;
}

export async function updateCardDocument(
  cardId: string,
  updates: Partial<Card>,
  currentUserId: string
): Promise<void> {
  const existing = await firebaseFirestore.getDocument<Card>(
    FIRESTORE_COLLECTIONS.CARDS,
    cardId
  );
  if (existing && existing.userId !== currentUserId) {
    throw new Error('Permission denied: you do not own this card.');
  }

  const { id, userId, createdAt, ...safeUpdates } = updates as Record<string, unknown>;
  await firebaseFirestore.updateDocument<Card>(
    FIRESTORE_COLLECTIONS.CARDS,
    cardId,
    safeUpdates as Partial<Card>
  );
}

export async function deleteCardDocument(
  cardId: string,
  currentUserId: string
): Promise<void> {
  const existing = await firebaseFirestore.getDocument<Card>(
    FIRESTORE_COLLECTIONS.CARDS,
    cardId
  );
  if (existing && existing.userId !== currentUserId) {
    throw new Error('Permission denied: you do not own this card.');
  }

  await cleanupCardStorageAssets(cardId);
  await firebaseFirestore.deleteDocument(FIRESTORE_COLLECTIONS.CARDS, cardId);
}

export async function archiveCardDocument(
  cardId: string,
  isArchived: boolean,
  currentUserId: string
): Promise<void> {
  const existing = await firebaseFirestore.getDocument<Card>(
    FIRESTORE_COLLECTIONS.CARDS,
    cardId
  );
  if (existing && existing.userId !== currentUserId) {
    throw new Error('Permission denied: you do not own this card.');
  }

  await firebaseFirestore.updateDocument<Card>(
    FIRESTORE_COLLECTIONS.CARDS,
    cardId,
    { isArchived, updatedAt: new Date().toISOString() } as Partial<Card>
  );
}

export async function duplicateCardDocument(
  card: Card,
  currentUserId: string
): Promise<Card> {
  const id = generateId();
  let slug = generateSlug(card.title + ' copy');
  slug = await ensureUniqueSlug(slug);

  const now = new Date().toISOString();
  const duplicate: Card = {
    ...card,
    id,
    userId: currentUserId,
    title: card.title + ' (Copy)',
    slug,
    isActive: true,
    isArchived: false,
    createdAt: now,
    updatedAt: now,
  };

  await firebaseFirestore.setDocument(FIRESTORE_COLLECTIONS.CARDS, id, duplicate);
  return duplicate;
}

export async function getPublicCardBySlug(slug: string): Promise<Card | null> {
  const { where } = await import('firebase/firestore');
  const results = await firebaseFirestore.getDocuments<Card>(
    FIRESTORE_COLLECTIONS.CARDS,
    [where('slug', '==', slug)]
  );
  return results.find(
    (c) => c.isPublic && c.isActive && !c.isArchived
  ) || null;
}

export async function getUserCards(userId: string): Promise<Card[]> {
  const { where } = await import('firebase/firestore');
  const results = await firebaseFirestore.getDocuments<Card>(
    FIRESTORE_COLLECTIONS.CARDS,
    [where('userId', '==', userId)]
  );
  return results
    .filter((c) => !c.isArchived)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}

export async function getUserArchivedCards(userId: string): Promise<Card[]> {
  const { where } = await import('firebase/firestore');
  const results = await firebaseFirestore.getDocuments<Card>(
    FIRESTORE_COLLECTIONS.CARDS,
    [where('userId', '==', userId)]
  );
  return results
    .filter((c) => c.isArchived)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}

async function ensureUniqueSlug(baseSlug: string): Promise<string> {
  const { where } = await import('firebase/firestore');
  let slug = baseSlug;
  let counter = 0;

  while (counter < 100) {
    const existing = await firebaseFirestore.getDocuments<Card>(
      FIRESTORE_COLLECTIONS.CARDS,
      [where('slug', '==', slug)]
    );
    if (existing.length === 0) return slug;
    counter++;
    slug = `${baseSlug}-${counter}`;
  }

  return `${baseSlug}-${Date.now()}`;
}

async function cleanupCardStorageAssets(cardId: string): Promise<void> {
  await deleteAllCardImages(cardId);
}

export async function uploadCardImage(
  cardId: string,
  imageType: 'avatar' | 'cover' | 'background',
  uri: string,
  previousUrl?: string | null
): Promise<string> {
  return replaceImageForOwner('cards', cardId, imageType, uri, previousUrl);
}

export async function deleteCardImage(
  cardId: string,
  imageType: 'avatar' | 'cover' | 'background',
  previousUrl?: string | null
): Promise<void> {
  await deleteOldImage('cards', cardId, imageType, previousUrl);
}
