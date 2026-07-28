"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.razorpayWebhook = void 0;
const https_1 = require("firebase-functions/v1/https");
const admin = __importStar(require("firebase-admin"));
const config_1 = require("../config");
const razorpay_1 = require("../services/razorpay");
const payment_1 = require("../services/payment");
const subscription_1 = require("../services/subscription");
const notification_1 = require("../services/notification");
const logger_1 = require("../utils/logger");
async function isEventProcessed(eventId) {
    const doc = await config_1.db.collection(config_1.COLLECTIONS.PROCESSED_EVENTS).doc(eventId).get();
    return doc.exists;
}
async function markEventProcessed(eventId) {
    await config_1.db.collection(config_1.COLLECTIONS.PROCESSED_EVENTS).doc(eventId).set({
        eventId,
        processedAt: admin.firestore.FieldValue.serverTimestamp(),
    });
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    const cutoff = admin.firestore.Timestamp.fromDate(thirtyDaysAgo);
    const oldEvents = await config_1.db
        .collection(config_1.COLLECTIONS.PROCESSED_EVENTS)
        .where('processedAt', '<', cutoff)
        .limit(50)
        .get();
    const batch = config_1.db.batch();
    oldEvents.docs.forEach((doc) => batch.delete(doc.ref));
    await batch.commit();
}
exports.razorpayWebhook = (0, https_1.onRequest)(async (req, res) => {
    if (req.method !== 'POST') {
        res.status(405).send({ error: 'Method not allowed' });
        return;
    }
    if (!config_1.RAZORPAY_WEBHOOK_SECRET) {
        logger_1.logger.error('RAZORPAY_WEBHOOK_SECRET not configured');
        res.status(500).send({ error: 'Webhook not configured' });
        return;
    }
    const signature = req.headers['x-razorpay-signature'];
    if (!signature) {
        res.status(400).send({ error: 'Missing signature' });
        return;
    }
    const body = JSON.stringify(req.body);
    if (!(0, razorpay_1.verifyWebhookSignature)(body, signature, config_1.RAZORPAY_WEBHOOK_SECRET)) {
        logger_1.logger.error('Invalid webhook signature');
        res.status(401).send({ error: 'Invalid signature' });
        return;
    }
    const event = req.body;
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
                logger_1.logger.info(`Unhandled webhook event: ${event.event}`);
        }
        res.status(200).send({ status: 'ok' });
    }
    catch (error) {
        logger_1.logger.error(`Webhook handler error for ${event.event}`, { eventId, error: String(error) });
        res.status(500).send({ error: 'Internal server error' });
    }
});
async function logPaymentEvent(event) {
    await config_1.db.collection(config_1.COLLECTIONS.PAYMENT_LOGS).add({
        eventId: event.id,
        event: event.event,
        payload: event.payload,
        createdAt: admin.firestore.FieldValue.serverTimestamp(),
        processedAt: admin.firestore.FieldValue.serverTimestamp(),
    });
}
async function handlePaymentAuthorized(payment) {
    if (!payment)
        return;
    logger_1.logger.info('Payment authorized', { paymentId: payment.id });
}
async function handlePaymentCaptured(payment) {
    if (!payment)
        return;
    if (await (0, payment_1.paymentExists)(payment.id)) {
        logger_1.logger.info('Payment already processed', { paymentId: payment.id });
        return;
    }
    const { docId, data: orderData } = await (0, payment_1.getOrder)(payment.order_id);
    await (0, payment_1.updateOrderStatus)(docId, 'captured', payment.id);
    await (0, payment_1.createPaymentRecord)(orderData.userId, docId, payment.id, payment.order_id, payment.amount, payment.currency, 'captured', payment.method);
    await (0, subscription_1.activateSubscription)(orderData.userId, docId, payment.id, payment.amount, payment.currency);
    await notification_1.notifications.paymentSuccessful(orderData.userId, payment.amount);
    logger_1.logger.info('Payment captured and subscription activated', {
        userId: orderData.userId,
        paymentId: payment.id,
    });
}
async function handlePaymentFailed(payment) {
    if (!payment)
        return;
    const { docId, data: orderData } = await (0, payment_1.getOrder)(payment.order_id);
    await (0, payment_1.updateOrderStatus)(docId, 'failed');
    await (0, payment_1.createPaymentRecord)(orderData.userId, docId, payment.id, payment.order_id, payment.amount, payment.currency, 'failed');
    await notification_1.notifications.paymentFailed(orderData.userId);
    logger_1.logger.info('Payment failed', { userId: orderData.userId, paymentId: payment.id });
}
async function handlePaymentRefunded(payment) {
    if (!payment)
        return;
    const { docId } = await (0, payment_1.getOrder)(payment.order_id);
    await config_1.db.collection(config_1.COLLECTIONS.PAYMENTS).doc(payment.id).update({
        status: 'refunded',
        refundAmount: payment.amount,
    });
    await config_1.db.collection(config_1.COLLECTIONS.ORDERS).doc(docId).update({
        status: 'refunded',
        updatedAt: new Date().toISOString(),
    });
    logger_1.logger.info('Payment refunded via webhook', { paymentId: payment.id });
}
async function handleOrderPaid(order, payment) {
    if (!order || !payment)
        return;
    logger_1.logger.info('Order paid event', { orderId: order.id, paymentId: payment.id });
}
//# sourceMappingURL=razorpay.js.map