import { onCall, HttpsError } from 'firebase-functions/v1/https';
import { requireAuth } from '../middlewares/auth';
import { verifySignature, fetchPayment } from '../services/razorpay';
import { getOrder, updateOrderStatus, createPaymentRecord, paymentExists } from '../services/payment';
import { activateSubscription } from '../services/subscription';
import { toHttpsError } from '../utils/errors';
import { logger } from '../utils/logger';
import { VerifyPaymentInput, VerifyPaymentOutput } from '../types';

export const verifyRazorpayPayment = onCall(
  async (data: unknown, context): Promise<VerifyPaymentOutput> => {
    const auth = requireAuth(context);
    const { razorpayOrderId, razorpayPaymentId, razorpaySignature } = data as VerifyPaymentInput;

    if (!razorpayOrderId || !razorpayPaymentId || !razorpaySignature) {
      throw new HttpsError('invalid-argument', 'Missing required fields');
    }

    try {
      const isValid = verifySignature({
        razorpay_order_id: razorpayOrderId,
        razorpay_payment_id: razorpayPaymentId,
        razorpay_signature: razorpaySignature,
      });

      if (!isValid) {
        throw new HttpsError('invalid-argument', 'Invalid payment signature');
      }

      if (await paymentExists(razorpayPaymentId)) {
        return { success: true, subscriptionId: auth.uid };
      }

      const { docId, data: orderData } = await getOrder(razorpayOrderId);

      if (orderData.userId !== auth.uid) {
        throw new HttpsError('permission-denied', 'Order does not belong to user');
      }

      if (orderData.status === 'captured') {
        return { success: true, subscriptionId: auth.uid };
      }

      const payment = await fetchPayment(razorpayPaymentId);

      await updateOrderStatus(docId, 'captured', razorpayPaymentId);

      await createPaymentRecord(
        auth.uid,
        docId,
        razorpayPaymentId,
        razorpayOrderId,
        orderData.amount,
        orderData.currency,
        'captured',
        payment.method
      );

      await activateSubscription(
        auth.uid,
        docId,
        razorpayPaymentId,
        orderData.amount,
        orderData.currency
      );

      logger.info('Payment verified and subscription activated', {
        userId: auth.uid,
        orderId: razorpayOrderId,
        paymentId: razorpayPaymentId,
      });

      return { success: true, subscriptionId: auth.uid };
    } catch (error) {
      if (error instanceof HttpsError) throw error;
      throw toHttpsError(error);
    }
  }
);
