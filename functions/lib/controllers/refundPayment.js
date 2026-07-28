"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.refundPayment = void 0;
const https_1 = require("firebase-functions/v1/https");
const auth_1 = require("../middlewares/auth");
const payment_1 = require("../services/payment");
const notification_1 = require("../services/notification");
const config_1 = require("../config");
const errors_1 = require("../utils/errors");
const logger_1 = require("../utils/logger");
exports.refundPayment = (0, https_1.onCall)(async (data, context) => {
    const auth = (0, auth_1.requireAuth)(context);
    const { orderId, reason } = data;
    if (!orderId || !reason) {
        throw new https_1.HttpsError('invalid-argument', 'orderId and reason are required');
    }
    try {
        const { refundId } = await (0, payment_1.processRefund)(orderId, auth.uid, reason);
        const orderDoc = await config_1.db.collection(config_1.COLLECTIONS.ORDERS).doc(orderId).get();
        const orderData = orderDoc.data();
        await notification_1.notifications.refundCompleted(auth.uid, orderData.amount);
        logger_1.logger.info('Refund processed via API', { userId: auth.uid, orderId, refundId });
        return { success: true, refundId };
    }
    catch (error) {
        if (error instanceof https_1.HttpsError)
            throw error;
        throw (0, errors_1.toHttpsError)(error);
    }
});
//# sourceMappingURL=refundPayment.js.map