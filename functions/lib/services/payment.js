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
exports.validateAndApplyCoupon = validateAndApplyCoupon;
exports.createOrderRecord = createOrderRecord;
exports.getOrder = getOrder;
exports.updateOrderStatus = updateOrderStatus;
exports.createPaymentRecord = createPaymentRecord;
exports.paymentExists = paymentExists;
exports.processRefund = processRefund;
const admin = __importStar(require("firebase-admin"));
const config_1 = require("../config");
const errors_1 = require("../utils/errors");
const logger_1 = require("../utils/logger");
const razorpay_1 = require("./razorpay");
async function validateAndApplyCoupon(couponCode, baseAmount) {
    if (!couponCode) {
        return { amount: baseAmount, couponCode: null };
    }
    const couponSnap = await config_1.db
        .collection(config_1.COLLECTIONS.COUPONS)
        .where('code', '==', couponCode.toUpperCase())
        .where('active', '==', true)
        .limit(1)
        .get();
    if (couponSnap.empty) {
        return { amount: baseAmount, couponCode: null };
    }
    const coupon = couponSnap.docs[0].data();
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
    }
    else {
        amount = Math.max(0, amount - coupon.discountValue);
    }
    await couponSnap.docs[0].ref.update({
        usedCount: admin.firestore.FieldValue.increment(1),
    });
    logger_1.logger.info('Coupon applied', { couponCode: coupon.code, discount: coupon.discountValue });
    return { amount, couponCode: coupon.code };
}
async function createOrderRecord(userId, planId, razorpayOrderId, amount, currency, couponCode) {
    const orderData = {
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
    const docRef = await config_1.db.collection(config_1.COLLECTIONS.ORDERS).add(orderData);
    return docRef.id;
}
async function getOrder(razorpayOrderId) {
    const snapshot = await config_1.db
        .collection(config_1.COLLECTIONS.ORDERS)
        .where('razorpayOrderId', '==', razorpayOrderId)
        .limit(1)
        .get();
    if (snapshot.empty) {
        throw new errors_1.NotFoundError('Order not found');
    }
    return {
        docId: snapshot.docs[0].id,
        data: snapshot.docs[0].data(),
    };
}
async function updateOrderStatus(docId, status, paymentId) {
    const updates = {
        status,
        updatedAt: new Date().toISOString(),
    };
    if (paymentId) {
        updates.paymentId = paymentId;
    }
    await config_1.db.collection(config_1.COLLECTIONS.ORDERS).doc(docId).update(updates);
}
async function createPaymentRecord(userId, orderId, razorpayPaymentId, razorpayOrderId, amount, currency, status, method) {
    const doc = {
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
    await config_1.db.collection(config_1.COLLECTIONS.PAYMENTS).doc(razorpayPaymentId).set(doc);
}
async function paymentExists(razorpayPaymentId) {
    const doc = await config_1.db.collection(config_1.COLLECTIONS.PAYMENTS).doc(razorpayPaymentId).get();
    return doc.exists;
}
async function processRefund(orderId, userId, reason) {
    const orderDoc = await config_1.db.collection(config_1.COLLECTIONS.ORDERS).doc(orderId).get();
    if (!orderDoc.exists) {
        throw new errors_1.NotFoundError('Order not found');
    }
    const orderData = orderDoc.data();
    if (orderData.userId !== userId) {
        throw new errors_1.FailedPreconditionError('Order does not belong to user');
    }
    if (orderData.status === 'refunded') {
        throw new errors_1.FailedPreconditionError('Order already refunded');
    }
    if (!orderData.paymentId) {
        throw new errors_1.FailedPreconditionError('No payment associated with this order');
    }
    const refund = await (0, razorpay_1.createRefund)(orderData.paymentId, orderData.amount);
    const batch = config_1.db.batch();
    batch.update(config_1.db.collection(config_1.COLLECTIONS.ORDERS).doc(orderId), {
        status: 'refunded',
        updatedAt: new Date().toISOString(),
    });
    batch.update(config_1.db.collection(config_1.COLLECTIONS.PAYMENTS).doc(orderData.paymentId), {
        status: 'refunded',
        refundId: refund.id,
        refundAmount: refund.amount,
    });
    batch.update(config_1.db.collection(config_1.COLLECTIONS.SUBSCRIPTIONS).doc(userId), {
        status: 'canceled',
        tier: 'free',
        updatedAt: new Date().toISOString(),
    });
    batch.update(config_1.db.collection(config_1.COLLECTIONS.USERS).doc(userId), {
        subscription: 'free',
    });
    await batch.commit();
    await config_1.db.collection(config_1.COLLECTIONS.BILLING_HISTORY).add({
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
    logger_1.logger.info('Refund processed', { userId, orderId, refundId: refund.id });
    return { refundId: refund.id };
}
//# sourceMappingURL=payment.js.map