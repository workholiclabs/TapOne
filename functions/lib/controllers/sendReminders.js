"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.sendRenewalReminders = void 0;
const pubsub_1 = require("firebase-functions/v1/pubsub");
const config_1 = require("../config");
const notification_1 = require("../services/notification");
const logger_1 = require("../utils/logger");
exports.sendRenewalReminders = (0, pubsub_1.schedule)('every 24 hours').onRun(async () => {
    const now = new Date();
    for (const days of config_1.RENEWAL_REMINDER_DAYS) {
        const reminderDate = new Date(now);
        reminderDate.setDate(reminderDate.getDate() + days);
        const reminderDateStr = reminderDate.toISOString();
        const nextDay = new Date(reminderDate);
        nextDay.setDate(nextDay.getDate() + 1);
        const subsSnapshot = await config_1.db
            .collection(config_1.COLLECTIONS.SUBSCRIPTIONS)
            .where('status', '==', 'active')
            .where('currentPeriodEnd', '>=', reminderDateStr)
            .where('currentPeriodEnd', '<', nextDay.toISOString())
            .get();
        for (const doc of subsSnapshot.docs) {
            const data = doc.data();
            const existingReminder = await config_1.db
                .collection(config_1.COLLECTIONS.NOTIFICATIONS)
                .where('userId', '==', data.userId)
                .where('type', '==', 'renewal_reminder')
                .where('data.days', '==', String(days))
                .limit(1)
                .get();
            if (!existingReminder.empty)
                continue;
            try {
                await notification_1.notifications.renewalReminder(data.userId, days);
            }
            catch (error) {
                logger_1.logger.error('Failed to send renewal reminder', {
                    userId: data.userId,
                    days,
                    error: String(error),
                });
            }
        }
        logger_1.logger.info(`Processed renewal reminders for ${days} days`, {
            count: subsSnapshot.size,
        });
    }
});
//# sourceMappingURL=sendReminders.js.map