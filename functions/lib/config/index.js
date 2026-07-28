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
exports.RENEWAL_REMINDER_DAYS = exports.COLLECTIONS = exports.SUBSCRIPTION_DURATION_DAYS = exports.PRO_PLAN_CURRENCY = exports.PRO_PLAN_PRICE = exports.CURRENCY = exports.APP_NAME = exports.RAZORPAY_WEBHOOK_SECRET = exports.RAZORPAY_KEY_SECRET = exports.RAZORPAY_KEY_ID = exports.messaging = exports.auth = exports.db = void 0;
const admin = __importStar(require("firebase-admin"));
admin.initializeApp();
exports.db = admin.firestore();
exports.auth = admin.auth();
exports.messaging = admin.messaging();
exports.RAZORPAY_KEY_ID = process.env.RAZORPAY_KEY_ID || '';
exports.RAZORPAY_KEY_SECRET = process.env.RAZORPAY_KEY_SECRET || '';
exports.RAZORPAY_WEBHOOK_SECRET = process.env.RAZORPAY_WEBHOOK_SECRET || '';
exports.APP_NAME = process.env.APP_NAME || 'TapOne';
exports.CURRENCY = process.env.CURRENCY || 'INR';
exports.PRO_PLAN_PRICE = 200000;
exports.PRO_PLAN_CURRENCY = 'INR';
exports.SUBSCRIPTION_DURATION_DAYS = 365;
exports.COLLECTIONS = {
    USERS: 'users',
    CARDS: 'cards',
    PLANS: 'plans',
    SUBSCRIPTIONS: 'subscriptions',
    ORDERS: 'orders',
    PAYMENTS: 'payments',
    BILLING_HISTORY: 'billing_history',
    PAYMENT_LOGS: 'payment_logs',
    COUPONS: 'coupons',
    REFERRALS: 'referrals',
    NOTIFICATIONS: 'notifications',
    SYSTEM_SETTINGS: 'system_settings',
    PROCESSED_EVENTS: 'processed_events',
};
exports.RENEWAL_REMINDER_DAYS = [30, 15, 7, 3, 1];
//# sourceMappingURL=index.js.map