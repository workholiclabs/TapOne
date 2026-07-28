import { useState, useEffect, useCallback } from 'react';
import {
  initializeNFC,
  isNFCAvailable,
  writeCardToNFC,
  readNFC,
  rewriteNFC,
  validateNFCTag,
  cancelNFCOperation,
  NFCWriteResult,
  NFCReadResult,
} from '../../services/nfc';

export function useNFC() {
  const [isAvailable, setIsAvailable] = useState<boolean | null>(null);
  const [isWriting, setIsWriting] = useState(false);
  const [isReading, setIsReading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    isNFCAvailable().then(setIsAvailable);
    return () => {
      cancelNFCOperation();
    };
  }, []);

  const write = useCallback(async (slug: string, cardId: string, userId: string): Promise<NFCWriteResult> => {
    setIsWriting(true);
    setError(null);
    try {
      const result = await writeCardToNFC(slug, cardId, userId);
      if (!result.success && result.error) {
        setError(result.error);
      }
      return result;
    } finally {
      setIsWriting(false);
    }
  }, []);

  const read = useCallback(async (): Promise<NFCReadResult> => {
    setIsReading(true);
    setError(null);
    try {
      const result = await readNFC();
      if (!result.success && result.error) {
        setError(result.error);
      }
      return result;
    } finally {
      setIsReading(false);
    }
  }, []);

  const rewrite = useCallback(async (
    oldSlug: string,
    newSlug: string,
    cardId: string,
    userId: string
  ): Promise<NFCWriteResult> => {
    setIsWriting(true);
    setError(null);
    try {
      const result = await rewriteNFC(oldSlug, newSlug, cardId, userId);
      if (!result.success && result.error) {
        setError(result.error);
      }
      return result;
    } finally {
      setIsWriting(false);
    }
  }, []);

  const validate = useCallback(async (slug: string): Promise<{ valid: boolean; currentUrl?: string }> => {
    return validateNFCTag(slug);
  }, []);

  const cancel = useCallback(async () => {
    await cancelNFCOperation();
    setIsWriting(false);
    setIsReading(false);
  }, []);

  return {
    isAvailable,
    isWriting,
    isReading,
    error,
    write,
    read,
    rewrite,
    validate,
    cancel,
  };
}
