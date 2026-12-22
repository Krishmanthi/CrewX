import { Navigate, Route, Routes } from 'react-router-dom';
import { ROUTES } from '../../constants/routes';
import { LandingPage } from '../../features/landing/pages/LandingPage';
import { LoginPage } from '../../features/auth/pages/LoginPage';
import { ForgotPasswordPage } from '../../features/auth/pages/ForgotPasswordPage';
import { ProfilePage } from '../../features/auth/pages/ProfilePage';
import { DashboardPage } from '../../features/dashboard/pages/DashboardPage';
import { EmployeesPage } from '../../features/employees/pages/EmployeesPage';
import { UsersPage } from '../../features/users/pages/UsersPage';
import { AvailabilityPage } from '../../features/availability/pages/AvailabilityPage';
import { LeavePage } from '../../features/leave/pages/LeavePage';
import { SchedulingPage } from '../../features/scheduling/pages/SchedulingPage';
import { MyRosterPage } from '../../features/scheduling/pages/MyRosterPage';
import { NotificationsPage } from '../../features/notifications/pages/NotificationsPage';
import { ReportsPage } from '../../features/reports/pages/ReportsPage';
import { ProtectedRoute } from './ProtectedRoute';
import { RoleGuard } from './RoleGuard';

export function AppRoutes() {
  return (
    <Routes>
      <Route path={ROUTES.HOME} element={<LandingPage />} />
      <Route
        path={ROUTES.DASHBOARD}
        element={
          <ProtectedRoute>
            <DashboardPage />
          </ProtectedRoute>
        }
      />
      <Route
        path={ROUTES.EMPLOYEES}
        element={
          <ProtectedRoute>
            <RoleGuard allowedRoles={['Administrator', 'HR', 'Manager']}>
              <EmployeesPage />
            </RoleGuard>
          </ProtectedRoute>
        }
      />
      <Route
        path={ROUTES.USERS}
        element={
          <ProtectedRoute>
            <RoleGuard allowedRoles={['Administrator']}>
              <UsersPage />
            </RoleGuard>
          </ProtectedRoute>
        }
      />
      <Route
        path={ROUTES.AVAILABILITY}
        element={
          <ProtectedRoute>
            <AvailabilityPage />
          </ProtectedRoute>
        }
      />
      <Route
        path={ROUTES.LEAVE}
        element={
          <ProtectedRoute>
            <LeavePage />
          </ProtectedRoute>
        }
      />
      <Route
        path={ROUTES.SCHEDULING}
        element={
          <ProtectedRoute>
            <RoleGuard allowedRoles={['Administrator', 'HR', 'Manager']}>
              <SchedulingPage />
            </RoleGuard>
          </ProtectedRoute>
        }
      />
      <Route
        path={ROUTES.MY_ROSTER}
        element={
          <ProtectedRoute>
            <MyRosterPage />
          </ProtectedRoute>
        }
      />
      <Route
        path={ROUTES.NOTIFICATIONS}
        element={
          <ProtectedRoute>
            <NotificationsPage />
          </ProtectedRoute>
        }
      />
      <Route
        path={ROUTES.REPORTS}
        element={
          <ProtectedRoute>
            <RoleGuard allowedRoles={['Administrator', 'HR', 'Manager']}>
              <ReportsPage />
            </RoleGuard>
          </ProtectedRoute>
        }
      />
      <Route
        path={ROUTES.PROFILE}
        element={
          <ProtectedRoute>
            <ProfilePage />
          </ProtectedRoute>
        }
      />
      <Route path={ROUTES.LOGIN} element={<LoginPage />} />
      <Route path={ROUTES.FORGOT_PASSWORD} element={<ForgotPasswordPage />} />
      <Route path="*" element={<Navigate to={ROUTES.HOME} replace />} />
    </Routes>
  );
}
