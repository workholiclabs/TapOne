import NfcManager, { NfcTech, Ndef } from 'react-native-nfc-manager';
import { generateQRValue } from './qrService';
import { trackCardShare } from './analyticsService';

export interface NFCWriteResult {
  success: boolean;
  error?: string;
}

export interface NFCReadResult {
  success: boolean;
  url?: string;
  cardId?: string;
  error?: string;
}

let nfcInitialized = false;

export async function initializeNFC(): Promise<boolean> {
  try {
    if (!nfcInitialized) {
      await NfcManager.start();
      nfcInitialized = true;
    }
    return true;
  } catch {
    return false;
  }
}

export async function isNFCAvailable(): Promise<boolean> {
  try {
    const enabled = await NfcManager.isEnabled();
    return enabled;
  } catch {
    return false;
  }
}

export async function writeCardToNFC(slug: string, cardId: string, userId: string): Promise<NFCWriteResult> {
  try {
    const supported = await initializeNFC();
    if (!supported) {
      return { success: false, error: 'NFC is not available on this device' };
    }

    await NfcManager.requestTechnology(NfcTech.Ndef);

    const url = generateQRValue(slug);
    const bytes = Ndef.encodeMessage([Ndef.uriRecord(url)]);

    await NfcManager.ndefHandler.writeNdefMessage(bytes);
    await NfcManager.cancelTechnologyRequest();

    trackCardShare({ cardId, userId, method: 'nfc' }).catch(() => {});

    return { success: true };
  } catch (error: unknown) {
    await NfcManager.cancelTechnologyRequest().catch(() => {});
    return { success: false, error: error instanceof Error ? error.message : 'Failed to write NFC tag' };
  }
}

export async function readNFC(): Promise<NFCReadResult> {
  try {
    const supported = await initializeNFC();
    if (!supported) {
      return { success: false, error: 'NFC is not available on this device' };
    }

    await NfcManager.requestTechnology(NfcTech.Ndef);

    const tag = await NfcManager.getTag();
    if (!tag) {
      await NfcManager.cancelTechnologyRequest();
      return { success: false, error: 'No NFC tag detected' };
    }

    const ndefMessage = tag.ndefMessage;
    if (!ndefMessage || ndefMessage.length === 0) {
      await NfcManager.cancelTechnologyRequest();
      return { success: false, error: 'No NDEF message found on tag' };
    }

    const records = Ndef.decodeMessage(ndefMessage as unknown as number[]);
    const uriRecord = records.find((r) => r.type === 'U');

    await NfcManager.cancelTechnologyRequest();

    if (uriRecord) {
      const payload = uriRecord.payload;
      const url = new TextDecoder().decode(new Uint8Array(payload).slice(1));
      const slugMatch = url.match(/\/card\/([^/?]+)/);
      return {
        success: true,
        url,
        cardId: slugMatch?.[1],
      };
    }

    return { success: false, error: 'No URL found on NFC tag' };
  } catch (error: unknown) {
    await NfcManager.cancelTechnologyRequest().catch(() => {});
    return { success: false, error: error instanceof Error ? error.message : 'Failed to read NFC tag' };
  }
}

export async function rewriteNFC(
  oldSlug: string,
  newSlug: string,
  cardId: string,
  userId: string
): Promise<NFCWriteResult> {
  try {
    const supported = await initializeNFC();
    if (!supported) {
      return { success: false, error: 'NFC is not available on this device' };
    }

    await NfcManager.requestTechnology(NfcTech.Ndef);

    const url = generateQRValue(newSlug);
    const bytes = Ndef.encodeMessage([Ndef.uriRecord(url)]);

    await NfcManager.ndefHandler.writeNdefMessage(bytes);
    await NfcManager.cancelTechnologyRequest();

    trackCardShare({ cardId, userId, method: 'nfc' }).catch(() => {});

    return { success: true };
  } catch (error: unknown) {
    await NfcManager.cancelTechnologyRequest().catch(() => {});
    return { success: false, error: error instanceof Error ? error.message : 'Failed to rewrite NFC tag' };
  }
}

export async function validateNFCTag(slug: string): Promise<{ valid: boolean; currentUrl?: string }> {
  try {
    const result = await readNFC();
    if (!result.success || !result.url) {
      return { valid: false };
    }
    const expectedUrl = generateQRValue(slug);
    return { valid: result.url === expectedUrl, currentUrl: result.url };
  } catch {
    return { valid: false };
  }
}

export async function cancelNFCOperation(): Promise<void> {
  try {
    await NfcManager.cancelTechnologyRequest();
  } catch {}
}
