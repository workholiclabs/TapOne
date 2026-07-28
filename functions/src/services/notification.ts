import * as admin from 'firebase-admin';
import { db, COLLECTIONS } from '../config';
import { NotificationDoc } from '../types';

async function createNotification(
  userId: string,
  data: { title: string; body: string; type: string; data?: Record<string, string> }
): Promise<void> {
  const doc: NotificationDoc = {
    userId,
    title: data.title,
    body: data.body,
    type: data.type,
    data: data.data,
    read: false,
    createdAt: admin.firestore.FieldValue.serverTimestamp(),
  };
  await db.collection(COLLECTIONS.NOTIFICATIONS).add(doc);
}

export const notifications = {
  paymentSuccessful: (userId: string, amount: number) =>
    createNotification(userId, {
      title: 'Payment Successful',
      body: `Your payment of ₹${(amount / 100).toFixed(0)} has been received. Welcome to TapOne Pro!`,
      type: 'payment_successful',
    }),

  paymentFailed: (userId: string) =>
    createNotification(userId, {
      title: 'Payment Failed',
      body: 'Your payment could not be processed. Please try again.',
      type: 'payment_failed',
    }),

  subscriptionActivated: (userId: string) =>
    createNotification(userId, {
      title: 'Subscription Activated',
      body: 'Welcome to TapOne Pro! You now have access to all premium features.',
      type: 'subscription_activated',
    }),

  subscriptionExpired: (userId: string) =>
    createNotification(userId, {
      title: 'Subscription Expired',
      body: 'Your TapOne Pro subscription has expired. Renew to continue enjoying premium features.',
      type: 'subscription_expired',
    }),

  renewalReminder: (userId: string, days: number) => {
    let body: string;
    if (days === 1) {
      body = 'Your TapOne Pro subscription expires tomorrow. Renew now to avoid interruption.';
    } else if (days <= 7) {
      body = `Your TapOne Pro subscription expires in ${days} days. Renew now to continue enjoying premium features.`;
    } else {
      body = `Your TapOne Pro subscription expires in ${days} days. Renew early to ensure uninterrupted access.`;
    }
    return createNotification(userId, {
      title: 'Renewal Reminder',
      body,
      type: 'renewal_reminder',
      data: { days: String(days) },
    });
  },

  refundCompleted: (userId: string, amount: number) =>
    createNotification(userId, {
      title: 'Refund Completed',
      body: `Your refund of ₹${(amount / 100).toFixed(0)} has been processed.`,
      type: 'refund_completed',
    }),

  subscriptionRenewed: (userId: string) =>
    createNotification(userId, {
      title: 'Subscription Renewed',
      body: 'Your TapOne Pro subscription has been renewed for another year.',
      type: 'subscription_renewed',
    }),
};
