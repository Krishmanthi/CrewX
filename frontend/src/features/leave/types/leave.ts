export type LeaveType = 'Annual Leave' | 'Personal Leave' | 'Sick Leave';

export type LeaveStatus = 'Pending' | 'Approved' | 'Rejected';

export interface LeaveRequestRecord {
  id: string;
  empCode: string;
  employeeName: string;
  department: string;
  type: LeaveType;
  startDate: string;
  endDate: string;
  days: number;
  reason: string;
  status: LeaveStatus;
  reviewerComment?: string;
  submittedAt: string;
}
