import * as admin from 'firebase-admin';

admin.initializeApp();

export const db = admin.firestore();
export const auth = admin.auth();
export const messaging = admin.messaging();

export const RAZORPAY_KEY_ID = process.env.RAZORPAY_KEY_ID || '';
export const RAZORPAY_KEY_SECRET = process.env.RAZORPAY_KEY_SECRET || '';
export const RAZORPAY_WEBHOOK_SECRET = process.env.RAZORPAY_WEBHOOK_SECRET || '';
export const APP_NAME = process.env.APP_NAME || 'TapOne';
export const CURRENCY = process.env.CURRENCY || 'INR';
export const PRO_PLAN_PRICE = 200000;
export const PRO_PLAN_CURRENCY = 'INR';
export const SUBSCRIPTION_DURATION_DAYS = 365;

export const COLLECTIONS = {
  USERS: 'users',
  CARDS: 'cards',
  PLANS: 'plans',
  SUBSCRIPTIONS: 'subscriptions',
  ORDERS: 'orders',
  PAYMENTS: 'payments',
  BILLING_HISTORY: 'billing_history',
  PAYMENT_LOGS: 'payment_logs',
  COUPONS: 'coupons',
  REFERRALS: 'referrals',
  NOTIFICATIONS: 'notifications',
  SYSTEM_SETTINGS: 'system_settings',
  PROCESSED_EVENTS: 'processed_events',
} as const;

export const RENEWAL_REMINDER_DAYS = [30, 15, 7, 3, 1] as const;
