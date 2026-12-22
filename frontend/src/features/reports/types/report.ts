export interface DepartmentReportRow {
  department: string;
  totalStaff: number;
  scheduledHours: number;
  coverageRate: number;
  adherenceRate: number;
  leaveDays: number;
  conflictsResolved: number;
}

export interface StaffDistributionRow {
  id: string;
  name: string;
  empCode: string;
  department: string;
  shiftsAssigned: number;
  totalHours: number;
  standbyCount: number;
  leaveDays: number;
}
