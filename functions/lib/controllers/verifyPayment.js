"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.verifyRazorpayPayment = void 0;
const https_1 = require("firebase-functions/v1/https");
const auth_1 = require("../middlewares/auth");
const razorpay_1 = require("../services/razorpay");
const payment_1 = require("../services/payment");
const subscription_1 = require("../services/subscription");
const errors_1 = require("../utils/errors");
const logger_1 = require("../utils/logger");
exports.verifyRazorpayPayment = (0, https_1.onCall)(async (data, context) => {
    const auth = (0, auth_1.requireAuth)(context);
    const { razorpayOrderId, razorpayPaymentId, razorpaySignature } = data;
    if (!razorpayOrderId || !razorpayPaymentId || !razorpaySignature) {
        throw new https_1.HttpsError('invalid-argument', 'Missing required fields');
    }
    try {
        const isValid = (0, razorpay_1.verifySignature)({
            razorpay_order_id: razorpayOrderId,
            razorpay_payment_id: razorpayPaymentId,
            razorpay_signature: razorpaySignature,
        });
        if (!isValid) {
            throw new https_1.HttpsError('invalid-argument', 'Invalid payment signature');
        }
        if (await (0, payment_1.paymentExists)(razorpayPaymentId)) {
            return { success: true, subscriptionId: auth.uid };
        }
        const { docId, data: orderData } = await (0, payment_1.getOrder)(razorpayOrderId);
        if (orderData.userId !== auth.uid) {
            throw new https_1.HttpsError('permission-denied', 'Order does not belong to user');
        }
        if (orderData.status === 'captured') {
            return { success: true, subscriptionId: auth.uid };
        }
        const payment = await (0, razorpay_1.fetchPayment)(razorpayPaymentId);
        await (0, payment_1.updateOrderStatus)(docId, 'captured', razorpayPaymentId);
        await (0, payment_1.createPaymentRecord)(auth.uid, docId, razorpayPaymentId, razorpayOrderId, orderData.amount, orderData.currency, 'captured', payment.method);
        await (0, subscription_1.activateSubscription)(auth.uid, docId, razorpayPaymentId, orderData.amount, orderData.currency);
        logger_1.logger.info('Payment verified and subscription activated', {
            userId: auth.uid,
            orderId: razorpayOrderId,
            paymentId: razorpayPaymentId,
        });
        return { success: true, subscriptionId: auth.uid };
    }
    catch (error) {
        if (error instanceof https_1.HttpsError)
            throw error;
        throw (0, errors_1.toHttpsError)(error);
    }
});
//# sourceMappingURL=verifyPayment.js.map