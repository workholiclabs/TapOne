import { onCall } from 'firebase-functions/v1/https';
import { requireAdmin } from '../middlewares/auth';
import { db, COLLECTIONS } from '../config';
import { RevenueStats, PaymentStats, SubscriptionStats, OrderDoc, PaymentDoc } from '../types';
import { toHttpsError } from '../utils/errors';

export const getRevenueStats = onCall(
  async (_data: unknown, context): Promise<RevenueStats> => {
    requireAdmin(context);

    try {
      const now = new Date();
      const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate()).toISOString();
      const monthStart = new Date(now.getFullYear(), now.getMonth(), 1).toISOString();
      const yearStart = new Date(now.getFullYear(), 0, 1).toISOString();

      const snapshot = await db.collection(COLLECTIONS.ORDERS).get();

      let today = 0;
      let thisMonth = 0;
      let thisYear = 0;
      let total = 0;

      snapshot.docs.forEach((doc) => {
        const data = doc.data() as OrderDoc;
        if (data.status === 'captured') {
          total += data.amount;
          if (data.createdAt >= todayStart) today += data.amount;
          if (data.createdAt >= monthStart) thisMonth += data.amount;
          if (data.createdAt >= yearStart) thisYear += data.amount;
        }
      });

      return { today, thisMonth, thisYear, total };
    } catch (error) {
      throw toHttpsError(error);
    }
  }
);

export const getPaymentStats = onCall(
  async (_data: unknown, context): Promise<PaymentStats> => {
    requireAdmin(context);

    try {
      const snapshot = await db.collection(COLLECTIONS.PAYMENTS).get();

      let total = 0;
      let captured = 0;
      let failed = 0;
      let refunded = 0;
      let totalRefundAmount = 0;

      snapshot.docs.forEach((doc) => {
        const data = doc.data() as PaymentDoc;
        total++;
        if (data.status === 'captured') captured++;
        else if (data.status === 'failed') failed++;
        else if (data.status === 'refunded') {
          refunded++;
          totalRefundAmount += data.refundAmount || data.amount;
        }
      });

      return { total, captured, failed, refunded, totalRefundAmount };
    } catch (error) {
      throw toHttpsError(error);
    }
  }
);

export const getSubscriptionStats = onCall(
  async (_data: unknown, context): Promise<SubscriptionStats> => {
    requireAdmin(context);

    try {
      const snapshot = await db.collection(COLLECTIONS.SUBSCRIPTIONS).get();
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
        const data = doc.data() as { status: string; currentPeriodEnd?: string };
        total++;
        if (data.status === 'active') {
          active++;
          if (data.currentPeriodEnd) {
            const endDate = new Date(data.currentPeriodEnd);
            if (endDate > now && endDate <= d7) expiringIn7Days++;
            if (endDate > now && endDate <= d30) expiringIn30Days++;
          }
        } else if (data.status === 'expired') expired++;
        else if (data.status === 'canceled') canceled++;
      });

      return { total, active, expired, canceled, expiringIn7Days, expiringIn30Days };
    } catch (error) {
      throw toHttpsError(error);
    }
  }
);
