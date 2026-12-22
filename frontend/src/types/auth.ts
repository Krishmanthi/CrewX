export type UserRole = 'Administrator' | 'HR' | 'Manager' | 'Employee';

export interface User {
  name: string;
  email: string;
  role: UserRole | string;
  permissions: string[];
  expiresAt?: number;
}
