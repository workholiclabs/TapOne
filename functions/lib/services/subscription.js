"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.activateSubscription = activateSubscription;
exports.expireSubscription = expireSubscription;
exports.renewSubscription = renewSubscription;
exports.syncSubscription = syncSubscription;
const config_1 = require("../config");
const invoice_1 = require("../utils/invoice");
const notification_1 = require("./notification");
const logger_1 = require("../utils/logger");
async function activateSubscription(userId, orderId, paymentId, amount, currency) {
    const now = new Date();
    const periodEnd = new Date(now);
    periodEnd.setDate(periodEnd.getDate() + config_1.SUBSCRIPTION_DURATION_DAYS);
    const existingSub = await config_1.db.collection(config_1.COLLECTIONS.SUBSCRIPTIONS).doc(userId).get();
    const existingData = existingSub.data();
    let finalPeriodEnd = periodEnd;
    if (existingData?.status === 'active' && existingData.currentPeriodEnd) {
        const currentEnd = new Date(existingData.currentPeriodEnd);
        if (currentEnd > now) {
            finalPeriodEnd = new Date(currentEnd);
            finalPeriodEnd.setDate(finalPeriodEnd.getDate() + config_1.SUBSCRIPTION_DURATION_DAYS);
        }
    }
    const invoiceNumber = await (0, invoice_1.generateInvoiceNumber)();
    const batch = config_1.db.batch();
    const subRef = config_1.db.collection(config_1.COLLECTIONS.SUBSCRIPTIONS).doc(userId);
    const subDoc = {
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
    const userRef = config_1.db.collection(config_1.COLLECTIONS.USERS).doc(userId);
    batch.update(userRef, { subscription: 'pro' });
    await batch.commit();
    await config_1.db.collection(config_1.COLLECTIONS.BILLING_HISTORY).add({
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
    await notification_1.notifications.subscriptionActivated(userId);
    logger_1.logger.info('Subscription activated', { userId, orderId, paymentId });
}
async function expireSubscription(userId) {
    const now = new Date().toISOString();
    const batch = config_1.db.batch();
    batch.update(config_1.db.collection(config_1.COLLECTIONS.SUBSCRIPTIONS).doc(userId), {
        status: 'expired',
        tier: 'free',
        updatedAt: now,
    });
    batch.update(config_1.db.collection(config_1.COLLECTIONS.USERS).doc(userId), {
        subscription: 'free',
    });
    await batch.commit();
    await notification_1.notifications.subscriptionExpired(userId);
    logger_1.logger.info('Subscription expired', { userId });
}
async function renewSubscription(userId) {
    const subDoc = await config_1.db.collection(config_1.COLLECTIONS.SUBSCRIPTIONS).doc(userId).get();
    if (!subDoc.exists) {
        return;
    }
    const sub = subDoc.data();
    const now = new Date();
    const currentEnd = new Date(sub.currentPeriodEnd);
    const newEnd = currentEnd > now ? new Date(currentEnd) : now;
    newEnd.setDate(newEnd.getDate() + config_1.SUBSCRIPTION_DURATION_DAYS);
    await config_1.db.collection(config_1.COLLECTIONS.SUBSCRIPTIONS).doc(userId).update({
        status: 'active',
        tier: 'pro',
        currentPeriodEnd: newEnd.toISOString(),
        cancelAtPeriodEnd: false,
        renewedAt: now.toISOString(),
        updatedAt: now.toISOString(),
    });
    await config_1.db.collection(config_1.COLLECTIONS.USERS).doc(userId).update({
        subscription: 'pro',
    });
    await notification_1.notifications.subscriptionRenewed(userId);
    logger_1.logger.info('Subscription renewed', { userId });
}
async function syncSubscription(userId) {
    const subDoc = await config_1.db.collection(config_1.COLLECTIONS.SUBSCRIPTIONS).doc(userId).get();
    if (!subDoc.exists) {
        return { status: 'inactive', tier: 'free', expiresAt: '' };
    }
    const sub = subDoc.data();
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
//# sourceMappingURL=subscription.js.map