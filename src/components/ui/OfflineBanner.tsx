import React from 'react';
import { View, Text, StyleSheet, Animated } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useOfflineStatus } from '../../core/hooks/useOfflineStatus';
import { colors } from '../../theme/colors';

export const OfflineBanner: React.FC = () => {
  const { showOfflineBanner, showSyncingBanner, pendingOperations } = useOfflineStatus();
  const opacity = React.useRef(new Animated.Value(0)).current;

  React.useEffect(() => {
    Animated.timing(opacity, {
      toValue: showOfflineBanner || showSyncingBanner ? 1 : 0,
      duration: 300,
      useNativeDriver: true,
    }).start();
  }, [showOfflineBanner, showSyncingBanner, opacity]);

  if (!showOfflineBanner && !showSyncingBanner) return null;

  return (
    <Animated.View
      style={[
        styles.container,
        showOfflineBanner ? styles.offline : styles.syncing,
        { opacity },
      ]}
    >
      <Ionicons
        name={showOfflineBanner ? 'cloud-offline-outline' : 'sync-outline'}
        size={16}
        color={colors.white}
      />
      <Text style={styles.text}>
        {showOfflineBanner
          ? 'You are offline. Changes will sync when connected.'
          : `Syncing ${pendingOperations} pending change${pendingOperations !== 1 ? 's' : ''}...`}
      </Text>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
    gap: 8,
  },
  offline: {
    backgroundColor: '#EF4444',
  },
  syncing: {
    backgroundColor: '#F59E0B',
  },
  text: {
    fontFamily: 'Inter-Medium',
    fontSize: 12,
    color: colors.white,
  },
});
