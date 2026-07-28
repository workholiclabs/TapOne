"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getSubscriptionStats = exports.getPaymentStats = exports.getRevenueStats = void 0;
const https_1 = require("firebase-functions/v1/https");
const auth_1 = require("../middlewares/auth");
const config_1 = require("../config");
const errors_1 = require("../utils/errors");
exports.getRevenueStats = (0, https_1.onCall)(async (_data, context) => {
    (0, auth_1.requireAdmin)(context);
    try {
        const now = new Date();
        const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate()).toISOString();
        const monthStart = new Date(now.getFullYear(), now.getMonth(), 1).toISOString();
        const yearStart = new Date(now.getFullYear(), 0, 1).toISOString();
        const snapshot = await config_1.db.collection(config_1.COLLECTIONS.ORDERS).get();
        let today = 0;
        let thisMonth = 0;
        let thisYear = 0;
        let total = 0;
        snapshot.docs.forEach((doc) => {
            const data = doc.data();
            if (data.status === 'captured') {
                total += data.amount;
                if (data.createdAt >= todayStart)
                    today += data.amount;
                if (data.createdAt >= monthStart)
                    thisMonth += data.amount;
                if (data.createdAt >= yearStart)
                    thisYear += data.amount;
            }
        });
        return { today, thisMonth, thisYear, total };
    }
    catch (error) {
        throw (0, errors_1.toHttpsError)(error);
    }
});
exports.getPaymentStats = (0, https_1.onCall)(async (_data, context) => {
    (0, auth_1.requireAdmin)(context);
    try {
        const snapshot = await config_1.db.collection(config_1.COLLECTIONS.PAYMENTS).get();
        let total = 0;
        let captured = 0;
        let failed = 0;
        let refunded = 0;
        let totalRefundAmount = 0;
        snapshot.docs.forEach((doc) => {
            const data = doc.data();
            total++;
            if (data.status === 'captured')
                captured++;
            else if (data.status === 'failed')
                failed++;
            else if (data.status === 'refunded') {
                refunded++;
                totalRefundAmount += data.refundAmount || data.amount;
            }
        });
        return { total, captured, failed, refunded, totalRefundAmount };
    }
    catch (error) {
        throw (0, errors_1.toHttpsError)(error);
    }
});
exports.getSubscriptionStats = (0, https_1.onCall)(async (_data, context) => {
    (0, auth_1.requireAdmin)(context);
    try {
        const snapshot = await config_1.db.collection(config_1.COLLECTIONS.SUBSCRIPTIONS).get();
        const now = new Date();
        const d7 = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
        const d30 = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);
        let total = 0;
        let active = 0;
        let expired = 0;
        let canceled = 0;
        let expiringIn7Days = 0;
        let expiringIn30Days = 0;
        snapshot.docs.forEach((doc) => {
            const data = doc.data();
            total++;
            if (data.status === 'active') {
                active++;
                if (data.currentPeriodEnd) {
                    const endDate = new Date(data.currentPeriodEnd);
                    if (endDate > now && endDate <= d7)
                        expiringIn7Days++;
                    if (endDate > now && endDate <= d30)
                        expiringIn30Days++;
                }
            }
            else if (data.status === 'expired')
                expired++;
            else if (data.status === 'canceled')
                canceled++;
        });
        return { total, active, expired, canceled, expiringIn7Days, expiringIn30Days };
    }
    catch (error) {
        throw (0, errors_1.toHttpsError)(error);
    }
});
//# sourceMappingURL=admin.js.map