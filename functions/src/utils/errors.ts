import { HttpsError, FunctionsErrorCode } from 'firebase-functions/v1/https';

export class AppError extends Error {
  constructor(
    public readonly code: FunctionsErrorCode,
    message: string,
    public readonly statusCode: number = 500
  ) {
    super(message);
    this.name = 'AppError';
  }
}

export class AuthenticationError extends AppError {
  constructor(message = 'User must be authenticated') {
    super('unauthenticated', message, 401);
  }
}

export class PermissionError extends AppError {
  constructor(message = 'Permission denied') {
    super('permission-denied', message, 403);
  }
}

export class NotFoundError extends AppError {
  constructor(message = 'Resource not found') {
    super('not-found', message, 404);
  }
}

export class InvalidArgumentError extends AppError {
  constructor(message = 'Invalid argument') {
    super('invalid-argument', message, 400);
  }
}

export class FailedPreconditionError extends AppError {
  constructor(message = 'Failed precondition') {
    super('failed-precondition', message, 400);
  }
}

export class InternalError extends AppError {
  constructor(message = 'Internal server error') {
    super('internal', message, 500);
  }
}

export function toHttpsError(error: unknown): HttpsError {
  if (error instanceof AppError) {
    return new HttpsError(error.code, error.message);
  }
  if (error instanceof HttpsError) {
    return error;
  }
  const message = error instanceof Error ? error.message : 'Unknown error';
  return new HttpsError('internal', message);
}
