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

export type NotificationType =
  | 'card_view'
  | 'card_share'
  | 'subscription_activated'
  | 'payment_successful'
  | 'payment_failed'
  | 'renewal_reminder'
  | 'subscription_expired'
  | 'plan_upgraded'
  | 'plan_downgraded'
  | 'refund_completed'
  | 'system';

export interface NotificationSettings {
  pushEnabled: boolean;
  emailUpdates: boolean;
  cardViews: boolean;
  leads: boolean;
  analytics: boolean;
  marketing: boolean;
}
