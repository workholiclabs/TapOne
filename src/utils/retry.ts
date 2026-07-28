export interface RetryOptions {
  maxRetries?: number;
  delayMs?: number;
  backoffMultiplier?: number;
  maxDelayMs?: number;
  retryOn?: (error: unknown) => boolean;
  onRetry?: (attempt: number, error: unknown) => void;
}

export interface RetryResult<T> {
  success: boolean;
  data?: T;
  error?: unknown;
  attempts: number;
}

const DEFAULT_OPTIONS: Required<Omit<RetryOptions, 'retryOn' | 'onRetry'>> = {
  maxRetries: 3,
  delayMs: 1000,
  backoffMultiplier: 2,
  maxDelayMs: 10000,
};

export async function withRetry<T>(
  fn: () => Promise<T>,
  options?: RetryOptions
): Promise<RetryResult<T>> {
  const opts = { ...DEFAULT_OPTIONS, ...options };
  let lastError: unknown;
  let attempt = 0;

  while (attempt <= opts.maxRetries) {
    try {
      const data = await fn();
      return { success: true, data, attempts: attempt + 1 };
    } catch (error) {
      lastError = error;
      attempt++;

      if (attempt > opts.maxRetries) break;

      if (options?.retryOn && !options.retryOn(error)) break;

      options?.onRetry?.(attempt, error);

      const delay = Math.min(
        opts.delayMs * Math.pow(opts.backoffMultiplier, attempt - 1),
        opts.maxDelayMs
      );

      await new Promise((resolve) => setTimeout(resolve, delay));
    }
  }

  return { success: false, error: lastError, attempts: attempt };
}

export async function retryFirestoreOperation<T>(
  operation: () => Promise<T>,
  options?: Omit<RetryOptions, 'retryOn'>
): Promise<RetryResult<T>> {
  return withRetry(operation, {
    ...options,
    retryOn: (error) => {
      const message = error instanceof Error ? error.message : String(error);
      return (
        message.includes('unavailable') ||
        message.includes('deadline-exceeded') ||
        message.includes('resource-exhausted') ||
        message.includes('internal') ||
        message.includes('cancelled')
      );
    },
  });
}

export async function retryStorageOperation<T>(
  operation: () => Promise<T>,
  options?: Omit<RetryOptions, 'retryOn'>
): Promise<RetryResult<T>> {
  return withRetry(operation, {
    ...options,
    retryOn: (error) => {
      const message = error instanceof Error ? error.message : String(error);
      return (
        message.includes('network') ||
        message.includes('timeout') ||
        message.includes('unauthorized')
      );
    },
  });
}

export async function retryNetworkOperation<T>(
  operation: () => Promise<T>,
  options?: Omit<RetryOptions, 'retryOn'>
): Promise<RetryResult<T>> {
  return withRetry(operation, {
    ...options,
    retryOn: (error) => {
      const message = error instanceof Error ? error.message : String(error);
      return (
        message.includes('network') ||
        message.includes('timeout') ||
        message.includes('ECONNRESET')
      );
    },
  });
}

export function createRetryableFunction<T extends (...args: unknown[]) => Promise<unknown>>(
  fn: T,
  options?: RetryOptions
): T {
  return ((...args: unknown[]) => {
    return withRetry(() => fn(...args), options);
  }) as T;
}
