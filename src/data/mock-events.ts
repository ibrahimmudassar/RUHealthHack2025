import { today, getLocalTimeZone } from '@internationalized/date';

// Mock calendar events
export const mockEvents = [
  {
    id: 'event-1',
    title: 'Midnight Rounds',
    date: today(getLocalTimeZone()).toString(),
    time: '00:00',
    department: 'General Medicine',
    description: 'Regular midnight rounds for all inpatients on floors 3-5',
    type: 'rounds',
    notifyBefore: 30
  },
  {
    id: 'event-2',
    title: 'Morning Huddle',
    date: today(getLocalTimeZone()).toString(),
    time: '08:00',
    department: 'Emergency Medicine',
    description: 'Daily morning huddle to review overnight cases and staffing',
    type: 'meeting',
    notifyBefore: 15
  },
  {
    id: 'event-3',
    title: 'New Protocol Training',
    date: today(getLocalTimeZone()).toString(),
    time: '14:00',
    department: 'All Departments',
    description: 'Mandatory training on the updated sepsis protocol',
    type: 'training',
    notifyBefore: 60
  },
  {
    id: 'event-4',
    title: 'Department Meeting',
    date: today(getLocalTimeZone()).add({ days: 1 }).toString(),
    time: '10:00',
    department: 'Cardiology',
    description: 'Monthly department meeting to discuss cases and updates',
    type: 'meeting',
    notifyBefore: 30
  },
  {
    id: 'event-5',
    title: 'Evening Rounds',
    date: today(getLocalTimeZone()).add({ days: 1 }).toString(),
    time: '18:00',
    department: 'Surgery',
    description: 'Evening rounds for post-op patients',
    type: 'rounds',
    notifyBefore: 30
  }
];

// Mock notifications
export const mockNotifications = [
  {
    id: 'notif-1',
    title: 'Midnight Rounds Starting Soon',
    message: 'Midnight rounds will begin in 30 minutes on floors 3-5',
    time: '30m ago',
    read: false,
    type: 'event'
  },
  {
    id: 'notif-2',
    title: 'New Protocol Added',
    message: 'Updated stroke protocol has been added to the knowledge base',
    time: '2h ago',
    read: false,
    type: 'update'
  },
  {
    id: 'notif-3',
    title: 'System Maintenance',
    message: 'Scheduled maintenance tonight from 2-4 AM',
    time: '5h ago',
    read: true,
    type: 'system'
  },
  {
    id: 'notif-4',
    title: 'Training Session Reminder',
    message: 'New Protocol Training at 2:00 PM in Conference Room A',
    time: '1d ago',
    read: true,
    type: 'event'
  },
  {
    id: 'notif-5',
    title: 'Data Import Complete',
    message: 'Successfully imported 532 records from protocols.xlsx',
    time: '2d ago',
    read: true,
    type: 'update'
  }
];
