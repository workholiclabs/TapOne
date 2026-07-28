import { schedule } from 'firebase-functions/v1/pubsub';
import { db, COLLECTIONS, RENEWAL_REMINDER_DAYS } from '../config';
import { notifications } from '../services/notification';
import { SubscriptionDoc } from '../types';
import { logger } from '../utils/logger';

export const sendRenewalReminders = schedule('every 24 hours').onRun(async () => {
  const now = new Date();

  for (const days of RENEWAL_REMINDER_DAYS) {
    const reminderDate = new Date(now);
    reminderDate.setDate(reminderDate.getDate() + days);
    const reminderDateStr = reminderDate.toISOString();

    const nextDay = new Date(reminderDate);
    nextDay.setDate(nextDay.getDate() + 1);

    const subsSnapshot = await db
      .collection(COLLECTIONS.SUBSCRIPTIONS)
      .where('status', '==', 'active')
      .where('currentPeriodEnd', '>=', reminderDateStr)
      .where('currentPeriodEnd', '<', nextDay.toISOString())
      .get();

    for (const doc of subsSnapshot.docs) {
      const data = doc.data() as SubscriptionDoc;

      const existingReminder = await db
        .collection(COLLECTIONS.NOTIFICATIONS)
        .where('userId', '==', data.userId)
        .where('type', '==', 'renewal_reminder')
        .where('data.days', '==', String(days))
        .limit(1)
        .get();

      if (!existingReminder.empty) continue;

      try {
        await notifications.renewalReminder(data.userId, days);
      } catch (error) {
        logger.error('Failed to send renewal reminder', {
          userId: data.userId,
          days,
          error: String(error),
        });
      }
    }

    logger.info(`Processed renewal reminders for ${days} days`, {
      count: subsSnapshot.size,
    });
  }
});
