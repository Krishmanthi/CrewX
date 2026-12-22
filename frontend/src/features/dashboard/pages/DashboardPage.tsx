import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ROUTES } from '../../../constants/routes';
import { ApiError, authApi, type User } from '../../../lib/api';
import { AdminDashboardView } from '../components/AdminDashboardView';
import { EmployeeDashboardView } from '../components/EmployeeDashboardView';
import { HrDashboardView } from '../components/HrDashboardView';

export function DashboardPage() {
  const navigate = useNavigate();
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [offlineNotice, setOfflineNotice] = useState('');
  const [signingOut, setSigningOut] = useState(false);

  useEffect(() => {
    let active = true;
    let expiryTimer: ReturnType<typeof setTimeout> | undefined;

    async function loadUser() {
      try {
        const currentUser = await authApi.me();
        if (!active) return;
        setUser(currentUser);
        setOfflineNotice('');
        if (currentUser.expiresAt) {
          clearTimeout(expiryTimer);
          expiryTimer = setTimeout(
            () => navigate(ROUTES.LOGIN, { replace: true }),
            Math.max(0, currentUser.expiresAt * 1000 - Date.now())
          );
        }
      } catch (err) {
        if (!active) return;
        if (err instanceof ApiError && err.status === 401) {
          navigate(ROUTES.LOGIN, { replace: true });
        } else {
          setOfflineNotice(
            'Backend API offline - displaying preview workspace data.'
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    void loadUser();
    window.addEventListener('focus', loadUser);
    return () => {
      active = false;
      clearTimeout(expiryTimer);
      window.removeEventListener('focus', loadUser);
    };
  }, [navigate]);

  async function handleSignOut() {
    setSigningOut(true);
    try {
      await authApi.logout();
      navigate(ROUTES.LOGIN, { replace: true });
    } catch {
      navigate(ROUTES.LOGIN, { replace: true });
    } finally {
      setSigningOut(false);
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-[#070b14] flex items-center justify-center text-xs tracking-widest text-slate-400 uppercase">
        Loading CrewX Workspace...
      </div>
    );
  }

  if (user?.role === 'Employee') {
    return (
      <EmployeeDashboardView
        user={user}
        offlineNotice={offlineNotice}
        signingOut={signingOut}
        onSignOut={handleSignOut}
      />
    );
  }

  if (user?.role === 'HR') {
    return (
      <HrDashboardView
        user={user}
        offlineNotice={offlineNotice}
        signingOut={signingOut}
        onSignOut={handleSignOut}
      />
    );
  }

  return (
    <AdminDashboardView
      user={user}
      offlineNotice={offlineNotice}
      signingOut={signingOut}
      onSignOut={handleSignOut}
    />
  );
}
