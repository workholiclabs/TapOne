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
exports.createRazorpayOrder = void 0;
const https_1 = require("firebase-functions/v1/https");
const auth_1 = require("../middlewares/auth");
const razorpay_1 = require("../services/razorpay");
const payment_1 = require("../services/payment");
const config_1 = require("../config");
const errors_1 = require("../utils/errors");
const logger_1 = require("../utils/logger");
exports.createRazorpayOrder = (0, https_1.onCall)(async (data, context) => {
    const auth = (0, auth_1.requireAuth)(context);
    const { planId, couponCode } = data;
    if (planId !== 'pro') {
        throw new (await Promise.resolve().then(() => __importStar(require('firebase-functions/v1/https')))).HttpsError('invalid-argument', 'Invalid plan');
    }
    try {
        const { amount, couponCode: appliedCoupon } = await (0, payment_1.validateAndApplyCoupon)(couponCode || '', config_1.PRO_PLAN_PRICE);
        const receipt = `rcpt_${auth.uid.slice(0, 16)}_${Date.now()}`;
        const order = await (0, razorpay_1.createOrder)({
            amount,
            currency: config_1.PRO_PLAN_CURRENCY,
            receipt,
            notes: { userId: auth.uid, planId, couponCode: appliedCoupon || '' },
        });
        await (0, payment_1.createOrderRecord)(auth.uid, planId, order.id, amount, config_1.PRO_PLAN_CURRENCY, appliedCoupon);
        logger_1.logger.info('Order created', { userId: auth.uid, orderId: order.id, amount });
        return {
            orderId: order.id,
            amount,
            currency: config_1.PRO_PLAN_CURRENCY,
        };
    }
    catch (error) {
        if (error instanceof Error && 'code' in error)
            throw error;
        throw (0, errors_1.toHttpsError)(error);
    }
});
//# sourceMappingURL=createOrder.js.map