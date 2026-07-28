import { onCall, HttpsError } from 'firebase-functions/v1/https';
import { requireAuth } from '../middlewares/auth';
import { createOrder as razorpayCreateOrder } from '../services/razorpay';
import { validateAndApplyCoupon, createOrderRecord } from '../services/payment';
import { PRO_PLAN_PRICE, PRO_PLAN_CURRENCY } from '../config';
import { toHttpsError } from '../utils/errors';
import { logger } from '../utils/logger';
import { RenewSubscriptionInput, CreateOrderOutput } from '../types';

export const renewSubscription = onCall(
  async (data: unknown, context): Promise<CreateOrderOutput> => {
    const auth = requireAuth(context);
    const { couponCode } = data as RenewSubscriptionInput;

    try {
      const { amount, couponCode: appliedCoupon } = await validateAndApplyCoupon(
        couponCode || '',
        PRO_PLAN_PRICE
      );

      const receipt = `renew_${auth.uid.slice(0, 16)}_${Date.now()}`;

      const order = await razorpayCreateOrder({
        amount,
        currency: PRO_PLAN_CURRENCY,
        receipt,
        notes: { userId: auth.uid, planId: 'pro', type: 'renewal', couponCode: appliedCoupon || '' },
      });

      await createOrderRecord(
        auth.uid,
        'pro',
        order.id,
        amount,
        PRO_PLAN_CURRENCY,
        appliedCoupon
      );

      logger.info('Renewal order created', { userId: auth.uid, orderId: order.id, amount });

      return {
        orderId: order.id,
        amount,
        currency: PRO_PLAN_CURRENCY,
      };
    } catch (error) {
      if (error instanceof HttpsError) throw error;
      throw toHttpsError(error);
    }
  }
);
