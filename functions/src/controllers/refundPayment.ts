import { onCall, HttpsError } from 'firebase-functions/v1/https';
import { requireAuth } from '../middlewares/auth';
import { processRefund } from '../services/payment';
import { notifications } from '../services/notification';
import { db, COLLECTIONS } from '../config';
import { toHttpsError } from '../utils/errors';
import { logger } from '../utils/logger';
import { RefundPaymentInput, RefundPaymentOutput, OrderDoc } from '../types';

export const refundPayment = onCall(
  async (data: unknown, context): Promise<RefundPaymentOutput> => {
    const auth = requireAuth(context);
    const { orderId, reason } = data as RefundPaymentInput;

    if (!orderId || !reason) {
      throw new HttpsError('invalid-argument', 'orderId and reason are required');
    }

    try {
      const { refundId } = await processRefund(orderId, auth.uid, reason);

      const orderDoc = await db.collection(COLLECTIONS.ORDERS).doc(orderId).get();
      const orderData = orderDoc.data() as OrderDoc;

      await notifications.refundCompleted(auth.uid, orderData.amount);

      logger.info('Refund processed via API', { userId: auth.uid, orderId, refundId });

      return { success: true, refundId };
    } catch (error) {
      if (error instanceof HttpsError) throw error;
      throw toHttpsError(error);
    }
  }
);
