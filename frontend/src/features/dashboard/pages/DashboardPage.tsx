import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ROUTES } from '../../../constants/routes';
import { useAuth } from '../../../hooks/useAuth';
import { AdminDashboardView } from '../components/AdminDashboardView';
import { EmployeeDashboardView } from '../components/EmployeeDashboardView';
import { HrDashboardView } from '../components/HrDashboardView';
import { ManagerDashboardView } from '../components/ManagerDashboardView';

export function DashboardPage() {
  const navigate = useNavigate();
  const { user, offlineNotice, logout } = useAuth();
  const [signingOut, setSigningOut] = useState(false);

  async function handleSignOut() {
    setSigningOut(true);
    try {
      await logout();
      navigate(ROUTES.LOGIN, { replace: true });
    } finally {
      setSigningOut(false);
    }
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

  if (user?.role === 'Manager') {
    return (
      <ManagerDashboardView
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
