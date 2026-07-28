"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.createOrder = createOrder;
exports.verifySignature = verifySignature;
exports.capturePayment = capturePayment;
exports.fetchPayment = fetchPayment;
exports.fetchOrder = fetchOrder;
exports.createRefund = createRefund;
exports.verifyWebhookSignature = verifyWebhookSignature;
const razorpay_1 = __importDefault(require("razorpay"));
const crypto_1 = __importDefault(require("crypto"));
const config_1 = require("../config");
const logger_1 = require("../utils/logger");
let razorpayInstance = null;
function getRazorpayInstance() {
    if (!razorpayInstance) {
        razorpayInstance = new razorpay_1.default({
            key_id: config_1.RAZORPAY_KEY_ID,
            key_secret: config_1.RAZORPAY_KEY_SECRET,
        });
    }
    return razorpayInstance;
}
async function createOrder(params) {
    const instance = getRazorpayInstance();
    const order = await instance.orders.create({
        amount: params.amount,
        currency: params.currency,
        receipt: params.receipt,
        notes: params.notes,
    });
    logger_1.logger.info('Razorpay order created', { orderId: order.id });
    return order;
}
function verifySignature(params) {
    const expectedSignature = crypto_1.default
        .createHmac('sha256', config_1.RAZORPAY_KEY_SECRET)
        .update(`${params.razorpay_order_id}|${params.razorpay_payment_id}`)
        .digest('hex');
    return expectedSignature === params.razorpay_signature;
}
async function capturePayment(paymentId, amount, currency) {
    const instance = getRazorpayInstance();
    const payment = await instance.payments.capture(paymentId, amount, currency);
    logger_1.logger.info('Payment captured', { paymentId });
    return payment;
}
async function fetchPayment(paymentId) {
    const instance = getRazorpayInstance();
    const payment = await instance.payments.fetch(paymentId);
    return payment;
}
async function fetchOrder(orderId) {
    const instance = getRazorpayInstance();
    const order = await instance.orders.fetch(orderId);
    return order;
}
async function createRefund(paymentId, amount) {
    const instance = getRazorpayInstance();
    const refund = await instance.payments.refund(paymentId, {
        amount,
        speed: 'normal',
    });
    logger_1.logger.info('Refund created', { paymentId, refundId: refund.id });
    return refund;
}
function verifyWebhookSignature(body, signature, secret) {
    const expectedSignature = crypto_1.default
        .createHmac('sha256', secret)
        .update(body)
        .digest('hex');
    return expectedSignature === signature;
}
//# sourceMappingURL=razorpay.js.map