export type EmployeeStatus = 'Active' | 'On Leave' | 'Inactive';

export interface Department {
  id: string;
  name: string;
  lead: string;
}

export interface Team {
  id: string;
  name: string;
  departmentId: string;
  departmentName: string;
}

export interface Employee {
  id: string;
  empCode: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  roleTitle: string;
  departmentId: string;
  departmentName: string;
  teamId: string;
  teamName: string;
  hireDate: string;
  status: EmployeeStatus;
}
