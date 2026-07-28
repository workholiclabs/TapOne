"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.renewSubscription = void 0;
const https_1 = require("firebase-functions/v1/https");
const auth_1 = require("../middlewares/auth");
const razorpay_1 = require("../services/razorpay");
const payment_1 = require("../services/payment");
const config_1 = require("../config");
const errors_1 = require("../utils/errors");
const logger_1 = require("../utils/logger");
exports.renewSubscription = (0, https_1.onCall)(async (data, context) => {
    const auth = (0, auth_1.requireAuth)(context);
    const { couponCode } = data;
    try {
        const { amount, couponCode: appliedCoupon } = await (0, payment_1.validateAndApplyCoupon)(couponCode || '', config_1.PRO_PLAN_PRICE);
        const receipt = `renew_${auth.uid.slice(0, 16)}_${Date.now()}`;
        const order = await (0, razorpay_1.createOrder)({
            amount,
            currency: config_1.PRO_PLAN_CURRENCY,
            receipt,
            notes: { userId: auth.uid, planId: 'pro', type: 'renewal', couponCode: appliedCoupon || '' },
        });
        await (0, payment_1.createOrderRecord)(auth.uid, 'pro', order.id, amount, config_1.PRO_PLAN_CURRENCY, appliedCoupon);
        logger_1.logger.info('Renewal order created', { userId: auth.uid, orderId: order.id, amount });
        return {
            orderId: order.id,
            amount,
            currency: config_1.PRO_PLAN_CURRENCY,
        };
    }
    catch (error) {
        if (error instanceof https_1.HttpsError)
            throw error;
        throw (0, errors_1.toHttpsError)(error);
    }
});
//# sourceMappingURL=renewSubscription.js.map