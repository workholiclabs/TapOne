import { onCall, HttpsError } from 'firebase-functions/v1/https';
import { requireAuth } from '../middlewares/auth';
import { db, COLLECTIONS } from '../config';
import { GenerateInvoiceInput, GenerateInvoiceOutput, BillingHistoryDoc } from '../types';
import { NotFoundError, toHttpsError } from '../utils/errors';

export const generateInvoice = onCall(
  async (data: unknown, context): Promise<GenerateInvoiceOutput> => {
    const auth = requireAuth(context);
    const { paymentId } = data as GenerateInvoiceInput;

    if (!paymentId) {
      throw new HttpsError('invalid-argument', 'paymentId is required');
    }

    try {
      const snapshot = await db
        .collection(COLLECTIONS.BILLING_HISTORY)
        .where('userId', '==', auth.uid)
        .where('paymentId', '==', paymentId)
        .limit(1)
        .get();

      if (snapshot.empty) {
        throw new NotFoundError('Invoice not found for this payment');
      }

      const invoice = snapshot.docs[0].data() as BillingHistoryDoc;
      return {
        invoiceNumber: invoice.invoiceNumber,
        invoiceUrl: invoice.invoiceUrl,
      };
    } catch (error) {
      if (error instanceof HttpsError) throw error;
      throw toHttpsError(error);
    }
  }
);
