import * as functions from 'firebase-functions';

type LogLevel = 'debug' | 'info' | 'warn' | 'error';

interface LogContext {
  userId?: string;
  orderId?: string;
  paymentId?: string;
  subscriptionId?: string;
  eventId?: string;
  [key: string]: unknown;
}

function log(level: LogLevel, message: string, context?: LogContext): void {
  const entry = {
    ...context,
    message,
    timestamp: new Date().toISOString(),
  };

  switch (level) {
    case 'debug':
      functions.logger.debug(entry);
      break;
    case 'info':
      functions.logger.info(entry);
      break;
    case 'warn':
      functions.logger.warn(entry);
      break;
    case 'error':
      functions.logger.error(entry);
      break;
  }
}

export const logger = {
  debug: (message: string, context?: LogContext) => log('debug', message, context),
  info: (message: string, context?: LogContext) => log('info', message, context),
  warn: (message: string, context?: LogContext) => log('warn', message, context),
  error: (message: string, context?: LogContext) => log('error', message, context),
};
