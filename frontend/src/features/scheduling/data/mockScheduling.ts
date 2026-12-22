import type {
  ScheduleAssignment,
  SchedulingLogEntry,
  SchedulingRule,
  ShiftPattern,
} from '../types/scheduling';

export const SHIFT_PATTERNS: ShiftPattern[] = [
  {
    id: 'PAT-MORN',
    name: 'Morning Shift',
    timeRange: '06:00 - 14:30',
    requiredStaff: 3,
    requiredSkill: 'Ramp / Dispatch Certified',
  },
  {
    id: 'PAT-DAY',
    name: 'Day Shift',
    timeRange: '08:30 - 16:30',
    requiredStaff: 3,
    requiredSkill: 'Avionics / Operations',
  },
  {
    id: 'PAT-EVE',
    name: 'Evening Shift',
    timeRange: '13:00 - 21:00',
    requiredStaff: 2,
    requiredSkill: 'Cargo / Logistics',
  },
  {
    id: 'PAT-STBY',
    name: 'Standby Reserve',
    timeRange: '07:00 - 15:00',
    requiredStaff: 1,
    requiredSkill: 'Multi-Role Reserve',
  },
];

export const INITIAL_SCHEDULING_RULES: SchedulingRule[] = [
  {
    id: 'RULE-1',
    name: 'No Overlapping Shifts',
    level: 'Hard Constraint',
    description: 'An employee cannot be assigned to two overlapping shifts.',
    enabled: true,
  },
  {
    id: 'RULE-2',
    name: 'Respect Approved Leave',
    level: 'Hard Constraint',
    description:
      'Employees on approved leave are automatically excluded from rosters.',
    enabled: true,
  },
  {
    id: 'RULE-3',
    name: 'Respect Declared Unavailability',
    level: 'Hard Constraint',
    description: 'Do not assign employees on days marked Unavailable.',
    enabled: true,
  },
  {
    id: 'RULE-4',
    name: '40h Weekly Hour Limit & Rest Buffer',
    level: 'Hard Constraint',
    description:
      'Enforce maximum 40 scheduled hours/week and 11h rest between shifts.',
    enabled: true,
  },
  {
    id: 'RULE-5',
    name: 'Balanced Shift Distribution',
    level: 'Soft Constraint',
    description:
      'Distribute evening and weekend standby shifts fairly across eligible staff.',
    enabled: true,
  },
];

export const ELIGIBLE_STAFF_POOL = [
  { empCode: 'EMP-8812', name: 'Sarah Jenkins', roleTitle: 'Operations Manager' },
  { empCode: 'EMP-7104', name: 'David Kim', roleTitle: 'Lead Avionics Tech' },
  { empCode: 'EMP-1029', name: 'Tyler Thorne', roleTitle: 'Ramp Agent Lead' },
  { empCode: 'EMP-4429', name: 'Chloe Martin', roleTitle: 'Dispatch Coordinator' },
  { empCode: 'EMP-4829', name: 'Alex Rivera', roleTitle: 'Operations Specialist' },
  { empCode: 'EMP-5018', name: 'Maya Patel', roleTitle: 'Shift Coordinator' },
];

export const INITIAL_ASSIGNMENTS: ScheduleAssignment[] = [
  {
    id: 'ASN-1',
    day: 'Mon',
    date: 'Mar 24',
    department: 'Operations',
    patternId: 'PAT-MORN',
    patternName: 'Morning Shift',
    timeRange: '06:00 - 14:30',
    employeeCode: 'EMP-8812',
    employeeName: 'Sarah Jenkins',
    roleTitle: 'Operations Manager',
    status: 'Assigned',
  },
  {
    id: 'ASN-2',
    day: 'Tue',
    date: 'Mar 25',
    department: 'Operations',
    patternId: 'PAT-DAY',
    patternName: 'Day Shift',
    timeRange: '08:30 - 16:30',
    employeeCode: 'EMP-7104',
    employeeName: 'David Kim',
    roleTitle: 'Lead Avionics Tech',
    status: 'Conflict',
    conflictReason:
      'Overlaps with scheduled avionics calibration training block (10:00 - 12:00).',
  },
  {
    id: 'ASN-3',
    day: 'Wed',
    date: 'Mar 26',
    department: 'Operations',
    patternId: 'PAT-MORN',
    patternName: 'Morning Shift',
    timeRange: '06:00 - 14:30',
    employeeCode: 'EMP-1029',
    employeeName: 'Tyler Thorne',
    roleTitle: 'Ramp Agent Lead',
    status: 'Assigned',
  },
  {
    id: 'ASN-4',
    day: 'Thu',
    date: 'Mar 27',
    department: 'Operations',
    patternId: 'PAT-EVE',
    patternName: 'Evening Shift',
    timeRange: '13:00 - 21:00',
    employeeCode: 'EMP-5018',
    employeeName: 'Maya Patel',
    roleTitle: 'Shift Coordinator',
    status: 'Assigned',
  },
  {
    id: 'ASN-5',
    day: 'Fri',
    date: 'Mar 28',
    department: 'Operations',
    patternId: 'PAT-EVE',
    patternName: 'Evening Shift',
    timeRange: '13:00 - 21:00',
    employeeCode: 'EMP-4829',
    employeeName: 'Alex Rivera',
    roleTitle: 'Operations Specialist',
    status: 'Conflict',
    conflictReason:
      'Assigned while employee has pending Annual Leave filing for Mar 28-29.',
  },
  {
    id: 'ASN-6',
    day: 'Sat',
    date: 'Mar 29',
    department: 'Operations',
    patternId: 'PAT-STBY',
    patternName: 'Standby Reserve',
    timeRange: '07:00 - 15:00',
    employeeCode: 'UNFILLED',
    employeeName: 'Unassigned Slot',
    roleTitle: 'Multi-Role Reserve',
    status: 'Unfilled',
    conflictReason:
      'Insufficient available staff meeting Rest Buffer constraint.',
  },
  {
    id: 'ASN-7',
    day: 'Sun',
    date: 'Mar 30',
    department: 'Operations',
    patternId: 'PAT-DAY',
    patternName: 'Day Shift',
    timeRange: '08:30 - 16:30',
    employeeCode: 'EMP-4429',
    employeeName: 'Chloe Martin',
    roleTitle: 'Dispatch Coordinator',
    status: 'Assigned',
  },
];

export const INITIAL_ENGINE_LOGS: SchedulingLogEntry[] = [
  {
    id: 'LOG-1',
    employeeName: 'Elena Rostova (EMP-3391)',
    decision: 'Skipped',
    reason: 'Hard constraint: Approved Annual Leave active for this cycle.',
  },
  {
    id: 'LOG-2',
    employeeName: 'David Kim (EMP-7104)',
    decision: 'Flagged',
    reason: 'Overlap detected on Tue Mar 25 with training block.',
  },
  {
    id: 'LOG-3',
    employeeName: 'Alex Rivera (EMP-4829)',
    decision: 'Flagged',
    reason: 'Pending Annual Leave request overlaps Fri Mar 28 Evening Shift.',
  },
  {
    id: 'LOG-4',
    employeeName: 'Sarah Jenkins (EMP-8812)',
    decision: 'Assigned',
    reason: 'Available, zero conflicts, within 40h weekly limit.',
  },
];
