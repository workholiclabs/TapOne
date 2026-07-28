import { ErrorUtils } from 'react-native';

export type ErrorSeverity = 'low' | 'medium' | 'high' | 'critical';

export interface AppError {
  id: string;
  message: string;
  code?: string;
  severity: ErrorSeverity;
  timestamp: string;
  context?: Record<string, unknown>;
  stack?: string;
}

export interface ErrorHandlerOptions {
  showToast?: boolean;
  logToConsole?: boolean;
  reportToService?: boolean;
}

const errorListeners = new Set<(error: AppError) => void>();
let errorHandlerOptions: ErrorHandlerOptions = {
  showToast: true,
  logToConsole: __DEV__,
  reportToService: false,
};

export function setErrorHandlerOptions(options: ErrorHandlerOptions): void {
  errorHandlerOptions = { ...errorHandlerOptions, ...options };
}

export function addErrorListener(listener: (error: AppError) => void): () => void {
  errorListeners.add(listener);
  return () => {
    errorListeners.delete(listener);
  };
}

function notifyListeners(error: AppError): void {
  errorListeners.forEach((listener) => {
    try {
      listener(error);
    } catch {}
  });
}

export function handleError(
  error: unknown,
  context?: Record<string, unknown>,
  severity: ErrorSeverity = 'medium'
): AppError {
  const message = error instanceof Error ? error.message : String(error);
  const stack = error instanceof Error ? error.stack : undefined;

  const appError: AppError = {
    id: `${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    message,
    severity,
    timestamp: new Date().toISOString(),
    context,
    stack,
  };

  if (errorHandlerOptions.logToConsole) {
    console.error(`[ErrorHandler] [${severity}]`, message, context);
  }

  notifyListeners(appError);

  return appError;
}

export function handleNetworkError(
  error: unknown,
  context?: Record<string, unknown>
): AppError {
  return handleError(error, { ...context, type: 'network' }, 'high');
}

export function handleFirestoreError(
  error: unknown,
  context?: Record<string, unknown>
): AppError {
  return handleError(error, { ...context, type: 'firestore' }, 'high');
}

export function handleStorageError(
  error: unknown,
  context?: Record<string, unknown>
): AppError {
  return handleError(error, { ...context, type: 'storage' }, 'medium');
}

export function handleAuthError(
  error: unknown,
  context?: Record<string, unknown>
): AppError {
  return handleError(error, { ...context, type: 'auth' }, 'high');
}

export function handleValidationError(
  error: unknown,
  context?: Record<string, unknown>
): AppError {
  return handleError(error, { ...context, type: 'validation' }, 'low');
}

export function getErrorMessage(error: unknown): string {
  if (error instanceof Error) {
    return error.message;
  }
  if (typeof error === 'string') {
    return error;
  }
  return 'An unexpected error occurred';
}

export function getError_code(error: unknown): string | undefined {
  if (error && typeof error === 'object' && 'code' in error) {
    return (error as { code: string }).code;
  }
  return undefined;
}

export function isNetworkError(error: unknown): boolean {
  const message = getErrorMessage(error).toLowerCase();
  return (
    message.includes('network') ||
    message.includes('offline') ||
    message.includes('connection') ||
    message.includes('timeout')
  );
}

export function isAuthError(error: unknown): boolean {
  const code = getError_code(error);
  return code?.startsWith('auth/') ?? false;
}

export function isFirestoreError(error: unknown): boolean {
  const code = getError_code(error);
  return code?.startsWith('firestore/') ?? false;
}

export function isStorageError(error: unknown): boolean {
  const code = getError_code(error);
  return code?.startsWith('storage/') ?? false;
}

export function setupGlobalErrorHandler(): void {
  const originalHandler = ErrorUtils.getGlobalHandler();

  ErrorUtils.setGlobalHandler((error: Error, isFatal?: boolean) => {
    handleError(error, { isFatal }, isFatal ? 'critical' : 'high');

    if (originalHandler) {
      originalHandler(error, isFatal);
    }
  });
}

export function createErrorHandler(
  context: string,
  severity: ErrorSeverity = 'medium'
): (error: unknown) => AppError {
  return (error: unknown) => {
    return handleError(error, { context }, severity);
  };
}
