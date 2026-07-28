import { onCall } from 'firebase-functions/v1/https';
import { requireAuth } from '../middlewares/auth';
import { createOrder as razorpayCreateOrder } from '../services/razorpay';
import { validateAndApplyCoupon, createOrderRecord } from '../services/payment';
import { PRO_PLAN_PRICE, PRO_PLAN_CURRENCY } from '../config';
import { toHttpsError } from '../utils/errors';
import { logger } from '../utils/logger';
import { CreateOrderInput, CreateOrderOutput } from '../types';

export const createRazorpayOrder = onCall(
  async (data: unknown, context): Promise<CreateOrderOutput> => {
    const auth = requireAuth(context);
    const { planId, couponCode } = data as CreateOrderInput;

    if (planId !== 'pro') {
      throw new (await import('firebase-functions/v1/https')).HttpsError('invalid-argument', 'Invalid plan');
    }

    try {
      const { amount, couponCode: appliedCoupon } = await validateAndApplyCoupon(
        couponCode || '',
        PRO_PLAN_PRICE
      );

      const receipt = `rcpt_${auth.uid.slice(0, 16)}_${Date.now()}`;

      const order = await razorpayCreateOrder({
        amount,
        currency: PRO_PLAN_CURRENCY,
        receipt,
        notes: { userId: auth.uid, planId, couponCode: appliedCoupon || '' },
      });

      await createOrderRecord(
        auth.uid,
        planId,
        order.id,
        amount,
        PRO_PLAN_CURRENCY,
        appliedCoupon
      );

      logger.info('Order created', { userId: auth.uid, orderId: order.id, amount });

      return {
        orderId: order.id,
        amount,
        currency: PRO_PLAN_CURRENCY,
      };
    } catch (error) {
      if (error instanceof Error && 'code' in error) throw error;
      throw toHttpsError(error);
    }
  }
);
