import { useState, useEffect } from 'react';
import { useNetworkStatus, NetworkInfo, addNetworkListener } from '../../services/networkService';
import { getQueueSize } from '../../services/offlineQueue';

export interface OfflineStatus {
  isOnline: boolean;
  isOffline: boolean;
  pendingOperations: number;
  showOfflineBanner: boolean;
  showSyncingBanner: boolean;
  showSyncCompleteBanner: boolean;
}

export function useOfflineStatus(): OfflineStatus {
  const networkInfo = useNetworkStatus();
  const [pendingOperations, setPendingOperations] = useState(0);
  const [showSyncCompleteBanner, setShowSyncCompleteBanner] = useState(false);

  useEffect(() => {
    const updatePendingOps = () => {
      setPendingOperations(getQueueSize());
    };

    updatePendingOps();
    const interval = setInterval(updatePendingOps, 5000);

    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (networkInfo.isConnected && pendingOperations > 0) {
      setShowSyncCompleteBanner(false);
    }
  }, [networkInfo.isConnected, pendingOperations]);

  return {
    isOnline: networkInfo.isConnected && networkInfo.isInternetReachable !== false,
    isOffline: !networkInfo.isConnected || networkInfo.isInternetReachable === false,
    pendingOperations,
    showOfflineBanner: !networkInfo.isConnected || networkInfo.isInternetReachable === false,
    showSyncingBanner: networkInfo.isConnected && pendingOperations > 0,
    showSyncCompleteBanner,
  };
}

export function useNetworkInfo(): NetworkInfo {
  return useNetworkStatus();
}
