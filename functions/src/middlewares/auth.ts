import { CallableContext } from 'firebase-functions/v1/https';
import { HttpsError } from 'firebase-functions/v1/https';

export { HttpsError };

export function requireAuth(context: CallableContext) {
  if (!context.auth) {
    throw new HttpsError('unauthenticated', 'User must be authenticated');
  }
  return {
    uid: context.auth.uid,
    email: context.auth.token.email as string | undefined,
    token: context.auth.token as Record<string, unknown>,
  };
}

export function requireAdmin(context: CallableContext) {
  const authCtx = requireAuth(context);
  if (authCtx.token.admin !== true) {
    throw new HttpsError('permission-denied', 'Admin access required');
  }
  return authCtx;
}
