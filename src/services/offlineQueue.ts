import { appStorage } from '../utils/storage';

export interface PendingOperation {
  id: string;
  type: 'create' | 'update' | 'delete';
  collection: string;
  documentId: string;
  data?: Record<string, unknown>;
  timestamp: string;
  retries: number;
  maxRetries: number;
  status: 'pending' | 'processing' | 'failed';
  error?: string;
}

const OFFLINE_QUEUE_KEY = 'offline_queue';
const MAX_RETRIES = 3;
const RETRY_DELAY_MS = 1000;

let queue: PendingOperation[] = [];
let isProcessing = false;
let onOperationComplete: ((operation: PendingOperation, success: boolean) => void) | null = null;

export function setOperationCallback(callback: (operation: PendingOperation, success: boolean) => void): void {
  onOperationComplete = callback;
}

async function loadQueue(): Promise<void> {
  try {
    const stored = await appStorage.getObject<PendingOperation[]>(OFFLINE_QUEUE_KEY);
    queue = stored ?? [];
  } catch {
    queue = [];
  }
}

async function saveQueue(): Promise<void> {
  try {
    await appStorage.setObject(OFFLINE_QUEUE_KEY, queue);
  } catch {}
}

export function addToQueue(
  type: PendingOperation['type'],
  collection: string,
  documentId: string,
  data?: Record<string, unknown>
): PendingOperation {
  const operation: PendingOperation = {
    id: `${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    type,
    collection,
    documentId,
    data,
    timestamp: new Date().toISOString(),
    retries: 0,
    maxRetries: MAX_RETRIES,
    status: 'pending',
  };

  queue.push(operation);
  saveQueue();

  return operation;
}

export function removeFromQueue(operationId: string): void {
  queue = queue.filter((op) => op.id !== operationId);
  saveQueue();
}

export function getPendingOperations(): PendingOperation[] {
  return queue.filter((op) => op.status === 'pending');
}

export function getAllOperations(): PendingOperation[] {
  return [...queue];
}

export function getQueueSize(): number {
  return queue.filter((op) => op.status === 'pending').length;
}

export async function processQueue(
  processor: (operation: PendingOperation) => Promise<boolean>
): Promise<{ processed: number; failed: number }> {
  if (isProcessing) return { processed: 0, failed: 0 };
  isProcessing = true;

  let processed = 0;
  let failed = 0;

  const pendingOps = getPendingOperations();

  for (const operation of pendingOps) {
    try {
      operation.status = 'processing';
      await saveQueue();

      const success = await processor(operation);

      if (success) {
        removeFromQueue(operation.id);
        processed++;
        onOperationComplete?.(operation, true);
      } else {
        operation.retries++;
        if (operation.retries >= operation.maxRetries) {
          operation.status = 'failed';
          operation.error = 'Max retries exceeded';
          failed++;
          onOperationComplete?.(operation, false);
        } else {
          operation.status = 'pending';
          await new Promise((resolve) => setTimeout(resolve, RETRY_DELAY_MS * operation.retries));
        }
      }
    } catch (error: unknown) {
      operation.retries++;
      operation.error = error instanceof Error ? error.message : 'Unknown error';

      if (operation.retries >= operation.maxRetries) {
        operation.status = 'failed';
        failed++;
        onOperationComplete?.(operation, false);
      } else {
        operation.status = 'pending';
      }
    }

    await saveQueue();
  }

  isProcessing = false;
  return { processed, failed };
}

export function clearQueue(): void {
  queue = [];
  saveQueue();
}

export function clearFailedOperations(): void {
  queue = queue.filter((op) => op.status !== 'failed');
  saveQueue();
}

export function retryFailedOperation(operationId: string): void {
  const operation = queue.find((op) => op.id === operationId);
  if (operation && operation.status === 'failed') {
    operation.status = 'pending';
    operation.retries = 0;
    operation.error = undefined;
    saveQueue();
  }
}

export function getQueueStats(): {
  total: number;
  pending: number;
  processing: number;
  failed: number;
} {
  return {
    total: queue.length,
    pending: queue.filter((op) => op.status === 'pending').length,
    processing: queue.filter((op) => op.status === 'processing').length,
    failed: queue.filter((op) => op.status === 'failed').length,
  };
}

export async function initOfflineQueue(): Promise<void> {
  await loadQueue();
}

export function isQueueProcessing(): boolean {
  return isProcessing;
}
