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
exports.notifications = void 0;
const admin = __importStar(require("firebase-admin"));
const config_1 = require("../config");
async function createNotification(userId, data) {
    const doc = {
        userId,
        title: data.title,
        body: data.body,
        type: data.type,
        data: data.data,
        read: false,
        createdAt: admin.firestore.FieldValue.serverTimestamp(),
    };
    await config_1.db.collection(config_1.COLLECTIONS.NOTIFICATIONS).add(doc);
}
exports.notifications = {
    paymentSuccessful: (userId, amount) => createNotification(userId, {
        title: 'Payment Successful',
        body: `Your payment of ₹${(amount / 100).toFixed(0)} has been received. Welcome to TapOne Pro!`,
        type: 'payment_successful',
    }),
    paymentFailed: (userId) => createNotification(userId, {
        title: 'Payment Failed',
        body: 'Your payment could not be processed. Please try again.',
        type: 'payment_failed',
    }),
    subscriptionActivated: (userId) => createNotification(userId, {
        title: 'Subscription Activated',
        body: 'Welcome to TapOne Pro! You now have access to all premium features.',
        type: 'subscription_activated',
    }),
    subscriptionExpired: (userId) => createNotification(userId, {
        title: 'Subscription Expired',
        body: 'Your TapOne Pro subscription has expired. Renew to continue enjoying premium features.',
        type: 'subscription_expired',
    }),
    renewalReminder: (userId, days) => {
        let body;
        if (days === 1) {
            body = 'Your TapOne Pro subscription expires tomorrow. Renew now to avoid interruption.';
        }
        else if (days <= 7) {
            body = `Your TapOne Pro subscription expires in ${days} days. Renew now to continue enjoying premium features.`;
        }
        else {
            body = `Your TapOne Pro subscription expires in ${days} days. Renew early to ensure uninterrupted access.`;
        }
        return createNotification(userId, {
            title: 'Renewal Reminder',
            body,
            type: 'renewal_reminder',
            data: { days: String(days) },
        });
    },
    refundCompleted: (userId, amount) => createNotification(userId, {
        title: 'Refund Completed',
        body: `Your refund of ₹${(amount / 100).toFixed(0)} has been processed.`,
        type: 'refund_completed',
    }),
    subscriptionRenewed: (userId) => createNotification(userId, {
        title: 'Subscription Renewed',
        body: 'Your TapOne Pro subscription has been renewed for another year.',
        type: 'subscription_renewed',
    }),
};
//# sourceMappingURL=notification.js.map