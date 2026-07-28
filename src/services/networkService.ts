import NetInfo, { NetInfoState, NetInfoSubscription } from '@react-native-community/netinfo';
import { useEffect, useState, useCallback } from 'react';

export type NetworkStatus = 'online' | 'offline' | 'unknown';

export interface NetworkInfo {
  status: NetworkStatus;
  isConnected: boolean;
  isInternetReachable: boolean | null;
  type: string;
  isWifi: boolean;
  isCellular: boolean;
}

let netInfoUnsubscribe: NetInfoSubscription | null = null;
let currentNetworkInfo: NetworkInfo = {
  status: 'unknown',
  isConnected: false,
  isInternetReachable: null,
  type: 'unknown',
  isWifi: false,
  isCellular: false,
};

const listeners = new Set<(info: NetworkInfo) => void>();

function handleNetworkChange(state: NetInfoState): void {
  const isConnected = state.isConnected ?? false;
  const isInternetReachable = state.isInternetReachable ?? null;

  currentNetworkInfo = {
    status: isConnected ? 'online' : 'offline',
    isConnected,
    isInternetReachable,
    type: state.type,
    isWifi: state.type === 'wifi',
    isCellular: state.type === 'cellular',
  };

  listeners.forEach((listener) => listener(currentNetworkInfo));
}

export function startNetworkMonitoring(): void {
  if (netInfoUnsubscribe) return;

  netInfoUnsubscribe = NetInfo.addEventListener(handleNetworkChange);

  NetInfo.fetch().then(handleNetworkChange);
}

export function stopNetworkMonitoring(): void {
  if (netInfoUnsubscribe) {
    netInfoUnsubscribe();
    netInfoUnsubscribe = null;
  }
}

export function getNetworkInfo(): NetworkInfo {
  return currentNetworkInfo;
}

export function isOnline(): boolean {
  return currentNetworkInfo.isConnected && currentNetworkInfo.isInternetReachable !== false;
}

export function addNetworkListener(listener: (info: NetworkInfo) => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function useNetworkStatus(): NetworkInfo {
  const [networkInfo, setNetworkInfo] = useState<NetworkInfo>(currentNetworkInfo);

  useEffect(() => {
    startNetworkMonitoring();

    const unsubscribe = addNetworkListener(setNetworkInfo);

    return () => {
      unsubscribe();
    };
  }, []);

  return networkInfo;
}

export function useIsOnline(): boolean {
  const { status, isInternetReachable } = useNetworkStatus();
  return status === 'online' && isInternetReachable !== false;
}

export async function waitForOnline(timeoutMs: number = 30000): Promise<boolean> {
  if (isOnline()) return true;

  return new Promise((resolve) => {
    const timeout = setTimeout(() => {
      unsubscribe();
      resolve(false);
    }, timeoutMs);

    const unsubscribe = addNetworkListener((info) => {
      if (info.isConnected && info.isInternetReachable !== false) {
        clearTimeout(timeout);
        unsubscribe();
        resolve(true);
      }
    });
  });
}

export function getNetworkQuality(): 'good' | 'fair' | 'poor' | 'unknown' {
  const info = currentNetworkInfo;
  if (!info.isConnected) return 'unknown';
  if (info.isWifi) return 'good';
  if (info.isCellular) return 'fair';
  return 'good';
}
