export type LogLevel = 'debug' | 'info' | 'warn' | 'error' | 'fatal';

export interface LogEntry {
  level: LogLevel;
  message: string;
  timestamp: string;
  context?: Record<string, unknown>;
  error?: Error;
}

export interface PerformanceMetric {
  name: string;
  duration: number;
  timestamp: string;
  context?: Record<string, unknown>;
}

export interface CrashReport {
  id: string;
  message: string;
  stack?: string;
  timestamp: string;
  context?: Record<string, unknown>;
  fatal: boolean;
}

const logs: LogEntry[] = [];
const metrics: PerformanceMetric[] = [];
const crashes: CrashReport[] = [];

const MAX_LOGS = 1000;
const MAX_METRICS = 500;
const MAX_CRASHES = 100;

let logListeners = new Set<(entry: LogEntry) => void>();
let metricListeners = new Set<(metric: PerformanceMetric) => void>();
let crashListeners = new Set<(crash: CrashReport) => void>();

export function addLogListener(listener: (entry: LogEntry) => void): () => void {
  logListeners.add(listener);
  return () => { logListeners.delete(listener); };
}

export function addMetricListener(listener: (metric: PerformanceMetric) => void): () => void {
  metricListeners.add(listener);
  return () => { metricListeners.delete(listener); };
}

export function addCrashListener(listener: (crash: CrashReport) => void): () => void {
  crashListeners.add(listener);
  return () => { crashListeners.delete(listener); };
}

function addLog(entry: LogEntry): void {
  logs.push(entry);
  if (logs.length > MAX_LOGS) logs.shift();
  logListeners.forEach((l) => l(entry));

  if (__DEV__) {
    const prefix = `[${entry.level.toUpperCase()}]`;
    switch (entry.level) {
      case 'debug': console.debug(prefix, entry.message, entry.context); break;
      case 'info': console.info(prefix, entry.message, entry.context); break;
      case 'warn': console.warn(prefix, entry.message, entry.context); break;
      case 'error':
      case 'fatal': console.error(prefix, entry.message, entry.context, entry.error); break;
    }
  }
}

export function log(level: LogLevel, message: string, context?: Record<string, unknown>, error?: Error): void {
  addLog({ level, message, timestamp: new Date().toISOString(), context, error });
}

export function debug(message: string, context?: Record<string, unknown>): void {
  log('debug', message, context);
}

export function info(message: string, context?: Record<string, unknown>): void {
  log('info', message, context);
}

export function warn(message: string, context?: Record<string, unknown>): void {
  log('warn', message, context);
}

export function error(message: string, context?: Record<string, unknown>, error?: Error): void {
  log('error', message, context, error);
}

export function fatal(message: string, context?: Record<string, unknown>, error?: Error): void {
  log('fatal', message, context, error);
}

export function trackPerformance(name: string, duration: number, context?: Record<string, unknown>): void {
  const metric: PerformanceMetric = { name, duration, timestamp: new Date().toISOString(), context };
  metrics.push(metric);
  if (metrics.length > MAX_METRICS) metrics.shift();
  metricListeners.forEach((l) => l(metric));

  if (__DEV__) {
    console.log(`[Performance] ${name}: ${duration.toFixed(2)}ms`);
  }
}

export function measureAndTrack(name: string, fn: () => void, context?: Record<string, unknown>): void {
  const start = performance.now();
  fn();
  const duration = performance.now() - start;
  trackPerformance(name, duration, context);
}

export async function measureAndTrackAsync<T>(name: string, fn: () => Promise<T>, context?: Record<string, Promise<T>>): Promise<T> {
  const start = performance.now();
  const result = await fn();
  const duration = performance.now() - start;
  trackPerformance(name, duration, context);
  return result;
}

export function reportCrash(message: string, error?: Error, context?: Record<string, unknown>, fatal: boolean = false): void {
  const crash: CrashReport = {
    id: `${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    message,
    stack: error?.stack,
    timestamp: new Date().toISOString(),
    context,
    fatal,
  };
  crashes.push(crash);
  if (crashes.length > MAX_CRASHES) crashes.shift();
  crashListeners.forEach((l) => l(crash));

  if (__DEV__) {
    console.error(`[Crash${fatal ? ' (Fatal)' : ''}]`, message, error, context);
  }
}

export function getLogs(level?: LogLevel): LogEntry[] {
  if (level) return logs.filter((l) => l.level === level);
  return [...logs];
}

export function getMetrics(): PerformanceMetric[] {
  return [...metrics];
}

export function getCrashes(): CrashReport[] {
  return [...crashes];
}

export function clearLogs(): void { logs.length = 0; }
export function clearMetrics(): void { metrics.length = 0; }
export function clearCrashes(): void { crashes.length = 0; }
