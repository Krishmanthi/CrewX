import type { UserRole } from '../../../types/auth';

export type AccountStatus = 'Active' | 'Disabled';

export interface SystemUserRecord {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  department: string;
  status: AccountStatus;
  lastActive: string;
}

export const INITIAL_SYSTEM_USERS: SystemUserRecord[] = [
  {
    id: 'USR-01',
    name: 'Marcus Vance',
    email: 'admin@example.com',
    role: 'Administrator',
    department: 'System Administration',
    status: 'Active',
    lastActive: 'Online now',
  },
  {
    id: 'USR-02',
    name: 'Rachel Morgan',
    email: 'hr@example.com',
    role: 'HR',
    department: 'Human Resources',
    status: 'Active',
    lastActive: '15 mins ago',
  },
  {
    id: 'USR-03',
    name: 'Sarah Jenkins',
    email: 'manager@example.com',
    role: 'Manager',
    department: 'Operations',
    status: 'Active',
    lastActive: '1 hour ago',
  },
  {
    id: 'USR-04',
    name: 'Alex Rivera',
    email: 'employee@example.com',
    role: 'Employee',
    department: 'Operations',
    status: 'Active',
    lastActive: '2 hours ago',
  },
  {
    id: 'USR-05',
    name: 'David Kim',
    email: 'd.kim@crewx-workforce.com',
    role: 'Employee',
    department: 'Line Maintenance',
    status: 'Active',
    lastActive: 'Yesterday',
  },
  {
    id: 'USR-06',
    name: 'Elena Rostova',
    email: 'e.rostova@crewx-workforce.com',
    role: 'Manager',
    department: 'Cabin Services',
    status: 'Active',
    lastActive: 'Yesterday',
  },
  {
    id: 'USR-07',
    name: 'Thomas Sterling',
    email: 't.sterling@crewx-workforce.com',
    role: 'Employee',
    department: 'Line Maintenance',
    status: 'Disabled',
    lastActive: 'Oct 22, 2024',
  },
];
