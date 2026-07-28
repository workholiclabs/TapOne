import { Platform, Alert, Linking } from 'react-native';
import NfcManager from 'react-native-nfc-manager';

export type PermissionType = 'nfc' | 'camera' | 'photos' | 'contacts' | 'notifications';

export interface PermissionStatus {
  granted: boolean;
  canAskAgain: boolean;
  type: PermissionType;
}

export async function checkNFCPermission(): Promise<PermissionStatus> {
  try {
    const enabled = await NfcManager.isEnabled();
    return {
      granted: enabled,
      canAskAgain: true,
      type: 'nfc',
    };
  } catch {
    return {
      granted: false,
      canAskAgain: true,
      type: 'nfc',
    };
  }
}

export async function requestNFCPermission(): Promise<PermissionStatus> {
  try {
    const enabled = await NfcManager.isEnabled();
    if (enabled) {
      return { granted: true, canAskAgain: true, type: 'nfc' };
    }

    if (Platform.OS === 'android') {
      Alert.alert(
        'NFC Required',
        'NFC needs to be enabled to use this feature. Please enable NFC in your device settings.',
        [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Open Settings', onPress: () => Linking.openSettings() },
        ]
      );
    } else {
      Alert.alert(
        'NFC Required',
        'NFC needs to be enabled to use this feature. Please enable NFC in Settings > General > NFC.',
        [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Open Settings', onPress: () => Linking.openSettings() },
        ]
      );
    }

    return { granted: false, canAskAgain: false, type: 'nfc' };
  } catch {
    return { granted: false, canAskAgain: true, type: 'nfc' };
  }
}

export async function checkAllPermissions(): Promise<PermissionStatus[]> {
  const nfc = await checkNFCPermission();
  return [nfc];
}

export async function ensureNFCPermission(): Promise<boolean> {
  const status = await checkNFCPermission();
  if (status.granted) return true;

  const requested = await requestNFCPermission();
  return requested.granted;
}

export function getPermissionDeniedMessage(type: PermissionType): string {
  const messages: Record<PermissionType, string> = {
    nfc: 'NFC is required to share your card via tap. Please enable NFC in your device settings.',
    camera: 'Camera access is required to scan QR codes.',
    photos: 'Photo library access is required to select images.',
    contacts: 'Contacts access is required to save contact information.',
    notifications: 'Notification access is required to receive alerts.',
  };
  return messages[type];
}

export function showPermissionDeniedAlert(type: PermissionType): void {
  Alert.alert(
    'Permission Required',
    getPermissionDeniedMessage(type),
    [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Open Settings', onPress: () => Linking.openSettings() },
    ]
  );
}
