import { schedule } from 'firebase-functions/v1/pubsub';
import { db, COLLECTIONS } from '../config';
import { expireSubscription } from '../services/subscription';
import { SubscriptionDoc } from '../types';
import { logger } from '../utils/logger';

export const expireSubscriptions = schedule('every 24 hours').onRun(async () => {
  const now = new Date().toISOString();

  const expiredSnapshot = await db
    .collection(COLLECTIONS.SUBSCRIPTIONS)
    .where('status', '==', 'active')
    .where('currentPeriodEnd', '<', now)
    .get();

  if (expiredSnapshot.empty) {
    logger.info('No expired subscriptions found');
    return;
  }

  for (const doc of expiredSnapshot.docs) {
    const data = doc.data() as SubscriptionDoc;
    try {
      await expireSubscription(data.userId);
    } catch (error) {
      logger.error('Failed to expire subscription', {
        userId: data.userId,
        error: String(error),
      });
    }
  }

  logger.info(`Expired ${expiredSnapshot.size} subscriptions`);
});
