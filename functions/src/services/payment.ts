import * as admin from 'firebase-admin';
import { db, COLLECTIONS } from '../config';
import { OrderDoc, PaymentDoc, CouponDoc } from '../types';
import { NotFoundError, FailedPreconditionError } from '../utils/errors';
import { logger } from '../utils/logger';
import { createRefund as razorpayCreateRefund } from './razorpay';

export async function validateAndApplyCoupon(
  couponCode: string,
  baseAmount: number
): Promise<{ amount: number; couponCode: string | null }> {
  if (!couponCode) {
    return { amount: baseAmount, couponCode: null };
  }

  const couponSnap = await db
    .collection(COLLECTIONS.COUPONS)
    .where('code', '==', couponCode.toUpperCase())
    .where('active', '==', true)
    .limit(1)
    .get();

  if (couponSnap.empty) {
    return { amount: baseAmount, couponCode: null };
  }

  const coupon = couponSnap.docs[0].data() as CouponDoc;
  const now = new Date().toISOString();

  if (now < coupon.validFrom || now > coupon.validUntil) {
    return { amount: baseAmount, couponCode: null };
  }

  if (coupon.usedCount >= coupon.maxUses) {
    return { amount: baseAmount, couponCode: null };
  }

  let amount = baseAmount;
  if (coupon.discountType === 'percentage') {
    amount = Math.round(amount * (1 - coupon.discountValue / 100));
  } else {
    amount = Math.max(0, amount - coupon.discountValue);
  }

  await couponSnap.docs[0].ref.update({
    usedCount: admin.firestore.FieldValue.increment(1),
  });

  logger.info('Coupon applied', { couponCode: coupon.code, discount: coupon.discountValue });
  return { amount, couponCode: coupon.code };
}

export async function createOrderRecord(
  userId: string,
  planId: string,
  razorpayOrderId: string,
  amount: number,
  currency: string,
  couponCode: string | null
): Promise<string> {
  const orderData: Omit<OrderDoc, 'id'> = {
    userId,
    planId,
    razorpayOrderId,
    amount,
    currency,
    status: 'created',
    couponCode: couponCode || undefined,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  const docRef = await db.collection(COLLECTIONS.ORDERS).add(orderData);
  return docRef.id;
}

export async function getOrder(razorpayOrderId: string): Promise<{ docId: string; data: OrderDoc }> {
  const snapshot = await db
    .collection(COLLECTIONS.ORDERS)
    .where('razorpayOrderId', '==', razorpayOrderId)
    .limit(1)
    .get();

  if (snapshot.empty) {
    throw new NotFoundError('Order not found');
  }

  return {
    docId: snapshot.docs[0].id,
    data: snapshot.docs[0].data() as OrderDoc,
  };
}

export async function updateOrderStatus(
  docId: string,
  status: OrderDoc['status'],
  paymentId?: string
): Promise<void> {
  const updates: Record<string, unknown> = {
    status,
    updatedAt: new Date().toISOString(),
  };
  if (paymentId) {
    updates.paymentId = paymentId;
  }
  await db.collection(COLLECTIONS.ORDERS).doc(docId).update(updates);
}

export async function createPaymentRecord(
  userId: string,
  orderId: string,
  razorpayPaymentId: string,
  razorpayOrderId: string,
  amount: number,
  currency: string,
  status: PaymentDoc['status'],
  method?: string
): Promise<void> {
  const doc: PaymentDoc = {
    id: razorpayPaymentId,
    userId,
    orderId,
    razorpayPaymentId,
    razorpayOrderId,
    amount,
    currency,
    status,
    method,
    createdAt: new Date().toISOString(),
  };
  await db.collection(COLLECTIONS.PAYMENTS).doc(razorpayPaymentId).set(doc);
}

export async function paymentExists(razorpayPaymentId: string): Promise<boolean> {
  const doc = await db.collection(COLLECTIONS.PAYMENTS).doc(razorpayPaymentId).get();
  return doc.exists;
}

export async function processRefund(
  orderId: string,
  userId: string,
  reason: string
): Promise<{ refundId: string }> {
  const orderDoc = await db.collection(COLLECTIONS.ORDERS).doc(orderId).get();
  if (!orderDoc.exists) {
    throw new NotFoundError('Order not found');
  }

  const orderData = orderDoc.data() as OrderDoc;
  if (orderData.userId !== userId) {
    throw new FailedPreconditionError('Order does not belong to user');
  }

  if (orderData.status === 'refunded') {
    throw new FailedPreconditionError('Order already refunded');
  }

  if (!orderData.paymentId) {
    throw new FailedPreconditionError('No payment associated with this order');
  }

  const refund = await razorpayCreateRefund(orderData.paymentId, orderData.amount);

  const batch = db.batch();

  batch.update(db.collection(COLLECTIONS.ORDERS).doc(orderId), {
    status: 'refunded',
    updatedAt: new Date().toISOString(),
  });

  batch.update(db.collection(COLLECTIONS.PAYMENTS).doc(orderData.paymentId), {
    status: 'refunded',
    refundId: refund.id,
    refundAmount: refund.amount,
  });

  batch.update(db.collection(COLLECTIONS.SUBSCRIPTIONS).doc(userId), {
    status: 'canceled',
    tier: 'free',
    updatedAt: new Date().toISOString(),
  });

  batch.update(db.collection(COLLECTIONS.USERS).doc(userId), {
    subscription: 'free',
  });

  await batch.commit();

  await db.collection(COLLECTIONS.BILLING_HISTORY).add({
    userId,
    orderId,
    paymentId: orderData.paymentId,
    amount: orderData.amount,
    currency: orderData.currency,
    status: 'refunded',
    description: `Refund for order ${orderId} - ${reason}`,
    invoiceNumber: `REF-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}-${Math.floor(1000 + Math.random() * 9000)}`,
    createdAt: new Date().toISOString(),
  });

  logger.info('Refund processed', { userId, orderId, refundId: refund.id });
  return { refundId: refund.id };
}
