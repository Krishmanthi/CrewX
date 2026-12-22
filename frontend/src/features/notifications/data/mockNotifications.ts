import type { NotificationItem } from '../types/notification';

export const INITIAL_NOTIFICATIONS: NotificationItem[] = [
  {
    id: 'NOTIF-1',
    title: 'New roster published for Cycle W46',
    message:
      'Operations department schedule for Mar 24 - Mar 30 has been finalized and published.',
    category: 'roster',
    timestamp: '2 hours ago',
    read: false,
  },
  {
    id: 'NOTIF-2',
    title: 'Shift reassignment notice',
    message:
      'Your Fri, Mar 21 Evening Shift (13:00 - 21:00) was moved to Logistics Hub 2.',
    category: 'shift',
    timestamp: 'Yesterday',
    read: false,
  },
  {
    id: 'NOTIF-3',
    title: 'Leave request approved',
    message:
      'Your Annual Leave request for Feb 28 was approved by Operations Manager.',
    category: 'leave',
    timestamp: 'Mar 12, 2025',
    read: true,
  },
  {
    id: 'NOTIF-4',
    title: 'Scheduling conflict resolved',
    message:
      'David Kim overlapping calibration block on Tue Mar 25 was adjusted.',
    category: 'roster',
    timestamp: 'Mar 11, 2025',
    read: true,
  },
  {
    id: 'NOTIF-5',
    title: 'Quarterly safety briefing verified',
    message: 'Ramp operations clearance remains active through Q3.',
    category: 'system',
    timestamp: 'Mar 10, 2025',
    read: true,
  },
];
