export type ScheduleStatus = 'Draft' | 'Under Review' | 'Published';

export type ConstraintLevel = 'Hard Constraint' | 'Soft Constraint';

export interface ShiftPattern {
  id: string;
  name: string;
  timeRange: string;
  requiredStaff: number;
  requiredSkill: string;
}

export interface SchedulingRule {
  id: string;
  name: string;
  level: ConstraintLevel;
  description: string;
  enabled: boolean;
}

export interface ScheduleAssignment {
  id: string;
  day: string;
  date: string;
  department: string;
  patternId: string;
  patternName: string;
  timeRange: string;
  employeeCode: string;
  employeeName: string;
  roleTitle: string;
  status: 'Assigned' | 'Conflict' | 'Unfilled';
  conflictReason?: string;
}

export interface SchedulingLogEntry {
  id: string;
  employeeName: string;
  decision: 'Assigned' | 'Skipped' | 'Flagged';
  reason: string;
}
