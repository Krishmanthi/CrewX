export type AvailabilityStatus =
  | 'Available'
  | 'Standby'
  | 'Unavailable'
  | 'On Leave';

export type DayKey = 'mon' | 'tue' | 'wed' | 'thu' | 'fri' | 'sat' | 'sun';

export interface EmployeeAvailabilityRow {
  id: string;
  empCode: string;
  name: string;
  department: string;
  roleTitle: string;
  preferredWindow: string;
  days: Record<DayKey, AvailabilityStatus>;
}
