import { onCall, HttpsError } from 'firebase-functions/v1/https';
import { requireAuth } from '../middlewares/auth';
import { syncSubscription as syncSubService } from '../services/subscription';
import { toHttpsError } from '../utils/errors';

export const syncSubscription = onCall(
  async (_data: unknown, context) => {
    const auth = requireAuth(context);

    try {
      const result = await syncSubService(auth.uid);
      return result;
    } catch (error) {
      if (error instanceof HttpsError) throw error;
      throw toHttpsError(error);
    }
  }
);
