import { create } from 'zustand';

interface NotificationState {
  unreadCount: number;
  selectedNotificationId: string | null;
  setUnreadCount: (count: number) => void;
  setSelectedNotificationId: (id: string | null) => void;
}

export const useNotificationStore = create<NotificationState>((set) => ({
  unreadCount: 0,
  selectedNotificationId: null,
  setUnreadCount: (unreadCount) => set({ unreadCount }),
  setSelectedNotificationId: (selectedNotificationId) => set({ selectedNotificationId }),
}));
