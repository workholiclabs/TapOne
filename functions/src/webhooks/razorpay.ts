import { onRequest } from 'firebase-functions/v1/https';
import * as admin from 'firebase-admin';
import { db, COLLECTIONS, RAZORPAY_WEBHOOK_SECRET } from '../config';
import { verifyWebhookSignature } from '../services/razorpay';
import { getOrder, updateOrderStatus, createPaymentRecord, paymentExists } from '../services/payment';
import { activateSubscription } from '../services/subscription';
import { notifications } from '../services/notification';
import { logger } from '../utils/logger';
import { WebhookEvent } from '../types';

async function isEventProcessed(eventId: string): Promise<boolean> {
  const doc = await db.collection(COLLECTIONS.PROCESSED_EVENTS).doc(eventId).get();
  return doc.exists;
}

async function markEventProcessed(eventId: string): Promise<void> {
  await db.collection(COLLECTIONS.PROCESSED_EVENTS).doc(eventId).set({
    eventId,
    processedAt: admin.firestore.FieldValue.serverTimestamp(),
  });

  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
  const cutoff = admin.firestore.Timestamp.fromDate(thirtyDaysAgo);

  const oldEvents = await db
    .collection(COLLECTIONS.PROCESSED_EVENTS)
    .where('processedAt', '<', cutoff)
    .limit(50)
    .get();

  const batch = db.batch();
  oldEvents.docs.forEach((doc) => batch.delete(doc.ref));
  await batch.commit();
}

export const razorpayWebhook = onRequest(async (req, res) => {
  if (req.method !== 'POST') {
    res.status(405).send({ error: 'Method not allowed' });
    return;
  }

  if (!RAZORPAY_WEBHOOK_SECRET) {
    logger.error('RAZORPAY_WEBHOOK_SECRET not configured');
    res.status(500).send({ error: 'Webhook not configured' });
    return;
  }

  const signature = req.headers['x-razorpay-signature'] as string;
  if (!signature) {
    res.status(400).send({ error: 'Missing signature' });
    return;
  }

  const body = JSON.stringify(req.body);
  if (!verifyWebhookSignature(body, signature, RAZORPAY_WEBHOOK_SECRET)) {
    logger.error('Invalid webhook signature');
    res.status(401).send({ error: 'Invalid signature' });
    return;
  }

  const event = req.body as WebhookEvent;
  const eventId = event.id;

  if (await isEventProcessed(eventId)) {
    res.status(200).send({ status: 'already_processed' });
    return;
  }

  await markEventProcessed(eventId);

  try {
    await logPaymentEvent(event);

    switch (event.event) {
      case 'payment.authorized':
        await handlePaymentAuthorized(event.payload.payment?.entity);
        break;
      case 'payment.captured':
        await handlePaymentCaptured(event.payload.payment?.entity);
        break;
      case 'payment.failed':
        await handlePaymentFailed(event.payload.payment?.entity);
        break;
      case 'payment.refunded':
        await handlePaymentRefunded(event.payload.payment?.entity);
        break;
      case 'order.paid':
        await handleOrderPaid(event.payload.order?.entity, event.payload.payment?.entity);
        break;
      default:
        logger.info(`Unhandled webhook event: ${event.event}`);
    }

    res.status(200).send({ status: 'ok' });
  } catch (error) {
    logger.error(`Webhook handler error for ${event.event}`, { eventId, error: String(error) });
    res.status(500).send({ error: 'Internal server error' });
  }
});

async function logPaymentEvent(event: WebhookEvent): Promise<void> {
  await db.collection(COLLECTIONS.PAYMENT_LOGS).add({
    eventId: event.id,
    event: event.event,
    payload: event.payload,
    createdAt: admin.firestore.FieldValue.serverTimestamp(),
    processedAt: admin.firestore.FieldValue.serverTimestamp(),
  });
}

async function handlePaymentAuthorized(payment: { id: string; order_id: string } | undefined): Promise<void> {
  if (!payment) return;
  logger.info('Payment authorized', { paymentId: payment.id });
}

async function handlePaymentCaptured(payment: {
  id: string;
  amount: number;
  currency: string;
  status: string;
  method?: string;
  order_id: string;
  created_at: number;
} | undefined): Promise<void> {
  if (!payment) return;

  if (await paymentExists(payment.id)) {
    logger.info('Payment already processed', { paymentId: payment.id });
    return;
  }

  const { docId, data: orderData } = await getOrder(payment.order_id);

  await updateOrderStatus(docId, 'captured', payment.id);

  await createPaymentRecord(
    orderData.userId,
    docId,
    payment.id,
    payment.order_id,
    payment.amount,
    payment.currency,
    'captured',
    payment.method
  );

  await activateSubscription(
    orderData.userId,
    docId,
    payment.id,
    payment.amount,
    payment.currency
  );

  await notifications.paymentSuccessful(orderData.userId, payment.amount);

  logger.info('Payment captured and subscription activated', {
    userId: orderData.userId,
    paymentId: payment.id,
  });
}

async function handlePaymentFailed(payment: {
  id: string;
  order_id: string;
  amount: number;
  currency: string;
} | undefined): Promise<void> {
  if (!payment) return;

  const { docId, data: orderData } = await getOrder(payment.order_id);

  await updateOrderStatus(docId, 'failed');

  await createPaymentRecord(
    orderData.userId,
    docId,
    payment.id,
    payment.order_id,
    payment.amount,
    payment.currency,
    'failed'
  );

  await notifications.paymentFailed(orderData.userId);

  logger.info('Payment failed', { userId: orderData.userId, paymentId: payment.id });
}

async function handlePaymentRefunded(payment: {
  id: string;
  amount: number;
  order_id: string;
} | undefined): Promise<void> {
  if (!payment) return;

  const { docId } = await getOrder(payment.order_id);

  await db.collection(COLLECTIONS.PAYMENTS).doc(payment.id).update({
    status: 'refunded',
    refundAmount: payment.amount,
  });

  await db.collection(COLLECTIONS.ORDERS).doc(docId).update({
    status: 'refunded',
    updatedAt: new Date().toISOString(),
  });

  logger.info('Payment refunded via webhook', { paymentId: payment.id });
}

async function handleOrderPaid(
  order: { id: string } | undefined,
  payment: { id: string } | undefined
): Promise<void> {
  if (!order || !payment) return;
  logger.info('Order paid event', { orderId: order.id, paymentId: payment.id });
}
