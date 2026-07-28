"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.expireSubscriptions = void 0;
const pubsub_1 = require("firebase-functions/v1/pubsub");
const config_1 = require("../config");
const subscription_1 = require("../services/subscription");
const logger_1 = require("../utils/logger");
exports.expireSubscriptions = (0, pubsub_1.schedule)('every 24 hours').onRun(async () => {
    const now = new Date().toISOString();
    const expiredSnapshot = await config_1.db
        .collection(config_1.COLLECTIONS.SUBSCRIPTIONS)
        .where('status', '==', 'active')
        .where('currentPeriodEnd', '<', now)
        .get();
    if (expiredSnapshot.empty) {
        logger_1.logger.info('No expired subscriptions found');
        return;
    }
    for (const doc of expiredSnapshot.docs) {
        const data = doc.data();
        try {
            await (0, subscription_1.expireSubscription)(data.userId);
        }
        catch (error) {
            logger_1.logger.error('Failed to expire subscription', {
                userId: data.userId,
                error: String(error),
            });
        }
    }
    logger_1.logger.info(`Expired ${expiredSnapshot.size} subscriptions`);
});
//# sourceMappingURL=expireSubscriptions.js.map