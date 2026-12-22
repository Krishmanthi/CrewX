export type NotificationCategory = 'roster' | 'shift' | 'leave' | 'system';

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  category: NotificationCategory;
  timestamp: string;
  read: boolean;
}
