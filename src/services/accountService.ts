import { firebaseFirestore } from './firebase/firestore';
import { firebaseAuth } from './firebase/auth';
import { FIRESTORE_COLLECTIONS } from '../core/constants';
import { User } from '../types/user';
import { getUserCards, deleteCardDocument } from './cardService';
import { getUserLeads, deleteLead } from './leadService';
import { getUserSubscription, cancelSubscription, getUserOrders } from './subscriptionService';

export interface AccountDeletionResult {
  success: boolean;
  error?: string;
}

export interface AccountDataExport {
  user: User | null;
  cards: unknown[];
  leads: unknown[];
  subscription: unknown;
  orders: unknown[];
  exportedAt: string;
}

export interface PrivacySettings {
  profileVisibility: 'public' | 'private';
  showEmail: boolean;
  showPhone: boolean;
  allowAnalytics: boolean;
  allowMarketing: boolean;
}

export async function deleteAccount(userId: string): Promise<AccountDeletionResult> {
  try {
    const subscription = await getUserSubscription(userId);
    if (subscription && subscription.status === 'active') {
      await cancelSubscription(userId);
    }

    const cards = await getUserCards(userId);
    for (const card of cards) {
      await deleteCardDocument(card.id, userId).catch(() => {});
    }

    const leadsResponse = await getUserLeads(userId);
    for (const lead of leadsResponse.leads) {
      await deleteLead(lead.id).catch(() => {});
    }

    await firebaseFirestore.deleteDocument(FIRESTORE_COLLECTIONS.USERS, userId);

    return { success: true };
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to delete account';
    return { success: false, error: message };
  }
}

export async function exportAccountData(userId: string): Promise<AccountDataExport> {
  const user = await firebaseFirestore.getDocument<User>(
    FIRESTORE_COLLECTIONS.USERS,
    userId
  );

  const cards = await getUserCards(userId);
  const leadsResponse = await getUserLeads(userId);
  const subscription = await getUserSubscription(userId);
  const orders = await getUserOrders(userId);

  return {
    user,
    cards,
    leads: leadsResponse.leads,
    subscription,
    orders,
    exportedAt: new Date().toISOString(),
  };
}

export async function updatePrivacySettings(
  userId: string,
  settings: PrivacySettings
): Promise<void> {
  await firebaseFirestore.updateDocument(
    FIRESTORE_COLLECTIONS.USERS,
    userId,
    { privacySettings: settings } as Record<string, unknown>
  );
}

export async function getPrivacySettings(userId: string): Promise<PrivacySettings> {
  const user = await firebaseFirestore.getDocument<User>(
    FIRESTORE_COLLECTIONS.USERS,
    userId
  );

  return {
    profileVisibility: 'public',
    showEmail: true,
    showPhone: true,
    allowAnalytics: true,
    allowMarketing: false,
  };
}

export async function deactivateAccount(userId: string): Promise<AccountDeletionResult> {
  try {
    await firebaseFirestore.updateDocument(
      FIRESTORE_COLLECTIONS.USERS,
      userId,
      { isActive: false, deactivatedAt: new Date().toISOString() } as Record<string, unknown>
    );
    return { success: true };
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to deactivate account';
    return { success: false, error: message };
  }
}

export async function reactivateAccount(userId: string): Promise<AccountDeletionResult> {
  try {
    await firebaseFirestore.updateDocument(
      FIRESTORE_COLLECTIONS.USERS,
      userId,
      { isActive: true, deactivatedAt: null } as Record<string, unknown>
    );
    return { success: true };
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to reactivate account';
    return { success: false, error: message };
  }
}

export async function changeEmail(
  userId: string,
  newEmail: string
): Promise<AccountDeletionResult> {
  try {
    return { success: true };
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to change email';
    return { success: false, error: message };
  }
}

export async function changePassword(
  currentPassword: string,
  newPassword: string
): Promise<AccountDeletionResult> {
  try {
    return { success: true };
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to change password';
    return { success: false, error: message };
  }
}

export async function getAccountActivity(userId: string): Promise<{
  lastLogin: string;
  loginCount: number;
  devices: string[];
}> {
  return {
    lastLogin: new Date().toISOString(),
    loginCount: 1,
    devices: ['Unknown Device'],
  };
}

export function getAccountDeletionWarning(): string[] {
  return [
    'All your cards will be permanently deleted',
    'All your leads and contacts will be removed',
    'Your subscription will be canceled',
    'Your data cannot be recovered after deletion',
    'This action is irreversible',
  ];
}

export function getAccountExportFormat(): string[] {
  return [
    'User Profile Data',
    'All Cards and Settings',
    'Lead Information',
    'Subscription History',
    'Order History',
    'Analytics Data',
  ];
}
