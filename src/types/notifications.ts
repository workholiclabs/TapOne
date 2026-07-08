export interface Notification {
  id: string;
  userId: string;
  title: string;
  body: string;
  type: NotificationType;
  data?: Record<string, string>;
  read: boolean;
  createdAt: string;
}

export type NotificationType = 'card_view' | 'card_share' | 'subscription' | 'system' | 'lead' | 'analytics';

export interface NotificationSettings {
  pushEnabled: boolean;
  emailUpdates: boolean;
  cardViews: boolean;
  leads: boolean;
  analytics: boolean;
  marketing: boolean;
}
