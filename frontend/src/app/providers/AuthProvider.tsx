import {
  useCallback,
  useEffect,
  useState,
  type ReactNode,
} from 'react';
import { ApiError, authApi } from '../../services/api/apiClient';
import type { User } from '../../types/auth';
import { AuthContext } from './AuthContext';

interface AuthProviderProps {
  children: ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [offlineNotice, setOfflineNotice] = useState('');

  const refreshSession = useCallback(async () => {
    try {
      const currentUser = await authApi.me();
      setUser(currentUser);
      setOfflineNotice('');
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        setUser(null);
        setOfflineNotice('');
      } else {
        setOfflineNotice(
          'Backend API offline - displaying preview workspace data.'
        );
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    async function loadSession() {
      try {
        const currentUser = await authApi.me();
        if (!active) return;
        setUser(currentUser);
        setOfflineNotice('');
      } catch (err) {
        if (!active) return;
        if (err instanceof ApiError && err.status === 401) {
          setUser(null);
          setOfflineNotice('');
        } else {
          setOfflineNotice(
            'Backend API offline - displaying preview workspace data.'
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    void loadSession();
    const handleFocus = () => {
      void loadSession();
    };
    window.addEventListener('focus', handleFocus);
    return () => {
      active = false;
      window.removeEventListener('focus', handleFocus);
    };
  }, []);

  useEffect(() => {
    if (!user?.expiresAt) return;
    const msRemaining = Math.max(0, user.expiresAt * 1000 - Date.now());
    const timer = setTimeout(() => {
      setUser(null);
    }, msRemaining);
    return () => clearTimeout(timer);
  }, [user?.expiresAt]);

  const login = useCallback(
    async (email: string, password: string, rememberDevice: boolean) => {
      const result = await authApi.login(email, password, rememberDevice);
      setUser(result.user);
      setOfflineNotice('');
      return result.user;
    },
    []
  );

  const logout = useCallback(async () => {
    try {
      await authApi.logout();
    } finally {
      setUser(null);
    }
  }, []);

  return (
    <AuthContext.Provider
      value={{ user, loading, offlineNotice, login, logout, refreshSession }}
    >
      {children}
    </AuthContext.Provider>
  );
}
