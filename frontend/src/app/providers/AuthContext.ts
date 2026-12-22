import { createContext } from 'react';
import type { User } from '../../types/auth';

export interface AuthContextValue {
  user: User | null;
  loading: boolean;
  offlineNotice: string;
  login: (
    email: string,
    password: string,
    rememberDevice: boolean
  ) => Promise<User>;
  logout: () => Promise<void>;
  refreshSession: () => Promise<void>;
}

export const AuthContext = createContext<AuthContextValue | null>(null);
