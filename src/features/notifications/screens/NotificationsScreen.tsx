import React, { useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../../../theme/colors';
import { Notification, NotificationType } from '../../../types/notifications';
import {
  useNotifications,
  useMarkAsRead,
  useMarkAllAsRead,
  useDeleteNotification,
} from '../../../core/hooks/useNotifications';
import { useAuth } from '../../../core/hooks/useAuth';
import type { RootStackNavProp } from '../../../core/navigation/types';

interface NotificationsScreenProps {
  navigation: RootStackNavProp<'Notifications'>;
}

const NOTIFICATION_ICONS: Record<NotificationType, { name: string; color: string }> = {
  card_view: { name: 'eye-outline', color: colors.primary },
  card_share: { name: 'share-outline', color: '#7C3AED' },
  subscription_activated: { name: 'checkmark-circle-outline', color: '#10B981' },
  payment_successful: { name: 'card-outline', color: '#10B981' },
  payment_failed: { name: 'close-circle-outline', color: '#EF4444' },
  renewal_reminder: { name: 'time-outline', color: '#F59E0B' },
  subscription_expired: { name: 'alert-circle-outline', color: '#EF4444' },
  plan_upgraded: { name: 'arrow-up-circle-outline', color: '#632CCE' },
  plan_downgraded: { name: 'arrow-down-circle-outline', color: '#F59E0B' },
  refund_completed: { name: 'return-up-back-outline', color: '#8B5CF6' },
  system: { name: 'information-circle-outline', color: '#2563EB' },
};

export const NotificationsScreen: React.FC<NotificationsScreenProps> = ({ navigation }) => {
  const { user } = useAuth();
  const {
    notifications,
    isLoading,
    hasMore,
    refetch,
  } = useNotifications(user?.uid);
  const markAsReadMutation = useMarkAsRead(user?.uid);
  const markAllMutation = useMarkAllAsRead(user?.uid);
  const deleteMutation = useDeleteNotification(user?.uid);

  const handleNotificationPress = useCallback(
    async (notification: Notification) => {
      if (!notification.read) {
        await markAsReadMutation.mutateAsync(notification.id);
      }
    },
    [markAsReadMutation]
  );

  const handleMarkAllRead = useCallback(async () => {
    try {
      await markAllMutation.mutateAsync();
    } catch {
      Alert.alert('Error', 'Failed to mark all as read');
    }
  }, [markAllMutation]);

  const handleDelete = useCallback(
    (notificationId: string) => {
      Alert.alert('Delete Notification', 'Are you sure you want to delete this notification?', [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteMutation.mutateAsync(notificationId);
            } catch {
              Alert.alert('Error', 'Failed to delete notification');
            }
          },
        },
      ]);
    },
    [deleteMutation]
  );

  const formatTimeAgo = (dateString: string): string => {
    const now = new Date();
    const date = new Date(dateString);
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMins / 60);
    const diffDays = Math.floor(diffHours / 24);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays === 1) return 'Yesterday';
    return `${diffDays}d ago`;
  };

  const renderNotification = useCallback(
    ({ item }: { item: Notification }) => {
      const iconConfig = NOTIFICATION_ICONS[item.type] ?? NOTIFICATION_ICONS.system;

      return (
        <TouchableOpacity
          style={[styles.notificationCard, !item.read && styles.notificationUnread]}
          onPress={() => handleNotificationPress(item)}
          onLongPress={() => handleDelete(item.id)}
          activeOpacity={0.7}
        >
          <View style={[styles.iconContainer, { backgroundColor: `${iconConfig.color}18` }]}>
            <Ionicons name={iconConfig.name as any} size={20} color={iconConfig.color} />
          </View>
          <View style={styles.notificationContent}>
            <Text style={[styles.notificationTitle, !item.read && styles.notificationTitleBold]}>
              {item.title}
            </Text>
            <Text style={styles.notificationBody} numberOfLines={2}>
              {item.body}
            </Text>
            <Text style={styles.notificationTime}>{formatTimeAgo(item.createdAt)}</Text>
          </View>
          {!item.read && <View style={styles.unreadDot} />}
        </TouchableOpacity>
      );
    },
    [handleNotificationPress, handleDelete]
  );

  const renderEmpty = useCallback(
    () => (
      <View style={styles.emptyContainer}>
        <View style={styles.emptyIconCircle}>
          <Ionicons name="notifications-outline" size={48} color={colors.textMuted} />
        </View>
        <Text style={styles.emptyTitle}>No Notifications</Text>
        <Text style={styles.emptySubtitle}>
          You're all caught up! New notifications will appear here.
        </Text>
      </View>
    ),
    []
  );

  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()} activeOpacity={0.6}>
          <Ionicons name="arrow-back" size={22} color={colors.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Notifications</Text>
        {unreadCount > 0 ? (
          <TouchableOpacity style={styles.markAllButton} onPress={handleMarkAllRead} activeOpacity={0.6}>
            <Text style={styles.markAllText}>Mark All Read</Text>
          </TouchableOpacity>
        ) : (
          <View style={styles.headerSpacer} />
        )}
      </View>

      {isLoading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      ) : (
        <FlatList
          data={notifications}
          renderItem={renderNotification}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          ListEmptyComponent={renderEmpty}
          showsVerticalScrollIndicator={false}
          onRefresh={refetch}
          refreshing={isLoading}
        />
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  backButton: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: colors.lavender,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontFamily: 'Poppins-SemiBold',
    fontSize: 18,
    color: colors.textPrimary,
  },
  markAllButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 10,
    backgroundColor: colors.primaryLight,
  },
  markAllText: {
    fontFamily: 'Inter-SemiBold',
    fontSize: 12,
    color: colors.white,
  },
  headerSpacer: {
    width: 80,
  },
  listContent: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    paddingBottom: 40,
  },
  notificationCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: colors.white,
    borderRadius: 14,
    padding: 14,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: colors.border,
  },
  notificationUnread: {
    backgroundColor: `${colors.primary}08`,
    borderColor: `${colors.primary}20`,
  },
  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  notificationContent: {
    flex: 1,
  },
  notificationTitle: {
    fontFamily: 'Inter-Medium',
    fontSize: 14,
    color: colors.textPrimary,
    marginBottom: 2,
  },
  notificationTitleBold: {
    fontFamily: 'Inter-SemiBold',
  },
  notificationBody: {
    fontFamily: 'Inter-Regular',
    fontSize: 13,
    color: colors.textSecondary,
    lineHeight: 18,
    marginBottom: 4,
  },
  notificationTime: {
    fontFamily: 'Inter-Regular',
    fontSize: 11,
    color: colors.textMuted,
  },
  unreadDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.primary,
    marginLeft: 8,
    marginTop: 4,
  },
  emptyContainer: {
    alignItems: 'center',
    paddingTop: 80,
  },
  emptyIconCircle: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: colors.lavender,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },
  emptyTitle: {
    fontFamily: 'Poppins-SemiBold',
    fontSize: 18,
    color: colors.textPrimary,
    marginBottom: 8,
  },
  emptySubtitle: {
    fontFamily: 'Inter-Regular',
    fontSize: 14,
    color: colors.textSecondary,
    textAlign: 'center',
    paddingHorizontal: 40,
    lineHeight: 22,
  },
});
