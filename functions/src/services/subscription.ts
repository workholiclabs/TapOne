import { db, COLLECTIONS, SUBSCRIPTION_DURATION_DAYS } from '../config';
import { SubscriptionDoc } from '../types';
import { generateInvoiceNumber } from '../utils/invoice';
import { notifications } from './notification';
import { logger } from '../utils/logger';

export async function activateSubscription(
  userId: string,
  orderId: string,
  paymentId: string,
  amount: number,
  currency: string
): Promise<void> {
  const now = new Date();
  const periodEnd = new Date(now);
  periodEnd.setDate(periodEnd.getDate() + SUBSCRIPTION_DURATION_DAYS);

  const existingSub = await db.collection(COLLECTIONS.SUBSCRIPTIONS).doc(userId).get();
  const existingData = existingSub.data() as SubscriptionDoc | undefined;

  let finalPeriodEnd = periodEnd;
  if (existingData?.status === 'active' && existingData.currentPeriodEnd) {
    const currentEnd = new Date(existingData.currentPeriodEnd);
    if (currentEnd > now) {
      finalPeriodEnd = new Date(currentEnd);
      finalPeriodEnd.setDate(finalPeriodEnd.getDate() + SUBSCRIPTION_DURATION_DAYS);
    }
  }

  const invoiceNumber = await generateInvoiceNumber();

  const batch = db.batch();

  const subRef = db.collection(COLLECTIONS.SUBSCRIPTIONS).doc(userId);
  const subDoc: SubscriptionDoc = {
    id: userId,
    userId,
    planId: 'pro',
    tier: 'pro',
    status: 'active',
    currentPeriodStart: now.toISOString(),
    currentPeriodEnd: finalPeriodEnd.toISOString(),
    cancelAtPeriodEnd: false,
    paymentId,
    orderId,
    invoiceNumber,
    createdAt: existingData?.createdAt || now.toISOString(),
    updatedAt: now.toISOString(),
    renewedAt: existingData ? now.toISOString() : undefined,
  };
  batch.set(subRef, subDoc, { merge: true });

  const userRef = db.collection(COLLECTIONS.USERS).doc(userId);
  batch.update(userRef, { subscription: 'pro' });

  await batch.commit();

  await db.collection(COLLECTIONS.BILLING_HISTORY).add({
    userId,
    orderId,
    paymentId,
    amount,
    currency,
    status: 'paid',
    description: 'TapOne Pro - Yearly Subscription',
    invoiceNumber,
    createdAt: now.toISOString(),
  });

  await notifications.subscriptionActivated(userId);
  logger.info('Subscription activated', { userId, orderId, paymentId });
}

export async function expireSubscription(userId: string): Promise<void> {
  const now = new Date().toISOString();

  const batch = db.batch();

  batch.update(db.collection(COLLECTIONS.SUBSCRIPTIONS).doc(userId), {
    status: 'expired',
    tier: 'free',
    updatedAt: now,
  });

  batch.update(db.collection(COLLECTIONS.USERS).doc(userId), {
    subscription: 'free',
  });

  await batch.commit();

  await notifications.subscriptionExpired(userId);
  logger.info('Subscription expired', { userId });
}

export async function renewSubscription(userId: string): Promise<void> {
  const subDoc = await db.collection(COLLECTIONS.SUBSCRIPTIONS).doc(userId).get();
  if (!subDoc.exists) {
    return;
  }

  const sub = subDoc.data() as SubscriptionDoc;
  const now = new Date();
  const currentEnd = new Date(sub.currentPeriodEnd);
  const newEnd = currentEnd > now ? new Date(currentEnd) : now;
  newEnd.setDate(newEnd.getDate() + SUBSCRIPTION_DURATION_DAYS);

  await db.collection(COLLECTIONS.SUBSCRIPTIONS).doc(userId).update({
    status: 'active',
    tier: 'pro',
    currentPeriodEnd: newEnd.toISOString(),
    cancelAtPeriodEnd: false,
    renewedAt: now.toISOString(),
    updatedAt: now.toISOString(),
  });

  await db.collection(COLLECTIONS.USERS).doc(userId).update({
    subscription: 'pro',
  });

  await notifications.subscriptionRenewed(userId);
  logger.info('Subscription renewed', { userId });
}

export async function syncSubscription(userId: string): Promise<{
  status: string;
  tier: string;
  expiresAt: string;
}> {
  const subDoc = await db.collection(COLLECTIONS.SUBSCRIPTIONS).doc(userId).get();
  if (!subDoc.exists) {
    return { status: 'inactive', tier: 'free', expiresAt: '' };
  }

  const sub = subDoc.data() as SubscriptionDoc;
  const now = new Date();
  const expiresAt = new Date(sub.currentPeriodEnd);

  if (sub.status === 'active' && expiresAt < now) {
    await expireSubscription(userId);
    return { status: 'expired', tier: 'free', expiresAt: sub.currentPeriodEnd };
  }

  return {
    status: sub.status,
    tier: sub.tier,
    expiresAt: sub.currentPeriodEnd,
  };
}
