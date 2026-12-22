import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  DashboardLayout,
  type NavSection,
} from '../../../components/layout/DashboardLayout';
import { ROUTES } from '../../../constants/routes';
import { useAuth } from '../../../hooks/useAuth';

export function ProfilePage() {
  const navigate = useNavigate();
  const { user, offlineNotice, logout } = useAuth();
  const [signingOut, setSigningOut] = useState(false);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [statusMessage, setStatusMessage] = useState('');
  const [isError, setIsError] = useState(false);

  const isAdmin = user?.role === 'Administrator';
  const isEmployee = user?.role === 'Employee';
  const canManage =
    user?.role === 'Administrator' ||
    user?.role === 'HR' ||
    user?.role === 'Manager';

  const navSections: NavSection[] = [
    {
      title: 'Account',
      items: [
        { label: 'Dashboard' },
        ...(isEmployee ? [{ label: 'My Roster' }] : []),
        { label: isEmployee ? 'My Availability' : 'Availability & Leave' },
        { label: isEmployee ? 'My Leave Requests' : 'Leave Management' },
        ...(canManage ? [{ label: 'Reports & Analytics' }] : []),
        { label: 'Notifications', badge: '2' },
        { label: 'My Profile' },
      ],
    },
  ];

  async function handleSignOut() {
    setSigningOut(true);
    try {
      await logout();
      navigate(ROUTES.LOGIN, { replace: true });
    } finally {
      setSigningOut(false);
    }
  }

  function handleSelectNav(label: string) {
    if (label === 'Dashboard') navigate(ROUTES.DASHBOARD);
    if (label === 'My Roster') navigate(ROUTES.MY_ROSTER);
    if (label === 'My Availability' || label === 'Availability & Leave') {
      navigate(ROUTES.AVAILABILITY);
    }
    if (label === 'My Leave Requests' || label === 'Leave Management') {
      navigate(ROUTES.LEAVE);
    }
    if (label === 'Reports & Analytics') navigate(ROUTES.REPORTS);
    if (label === 'Notifications') navigate(ROUTES.NOTIFICATIONS);
  }

  function handlePasswordSubmit(e: FormEvent) {
    e.preventDefault();
    if (!currentPassword || !newPassword || !confirmPassword) {
      setIsError(true);
      setStatusMessage('Please complete all password fields.');
      return;
    }
    if (newPassword.length < 8) {
      setIsError(true);
      setStatusMessage('New password must be at least 8 characters.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setIsError(true);
      setStatusMessage('New password and confirmation do not match.');
      return;
    }
    setIsError(false);
    setStatusMessage('Password updated successfully (preview mode).');
    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
  }

  return (
    <DashboardLayout
      portalLabel={isEmployee ? 'Employee Portal' : 'Crew OS'}
      breadcrumbSection="Account"
      breadcrumbPage="My Profile"
      navSections={navSections}
      activeNav="My Profile"
      onSelectNav={handleSelectNav}
      searchPlaceholder="Search..."
      searchQuery=""
      onSearchChange={() => {}}
      displayName={user?.name || 'Alex Rivera'}
      displayRole={user?.role || 'Employee'}
      offlineNotice={offlineNotice}
      signingOut={signingOut}
      onSignOut={handleSignOut}
    >
      <div>
        <p className="text-[10px] font-semibold tracking-[0.16em] text-[#d4b483] uppercase">
          Account &amp; Security
        </p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-white">
          My Profile &amp; Permissions
        </h1>
        <p className="mt-0.5 text-xs text-slate-400">
          View your account details, RBAC permissions, and update your password.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <section className="rounded-2xl border border-white/[0.08] bg-[#0d1424]/95 p-6 space-y-5">
          <div>
            <h2 className="text-sm font-semibold text-white">
              Account Information
            </h2>
            <p className="text-xs text-slate-400">
              Resolved from your authenticated CrewX session
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3 rounded-xl border border-white/[0.07] bg-[#111b30] p-4 text-xs">
            <div>
              <p className="text-slate-400">Name</p>
              <p className="mt-0.5 font-semibold text-white">
                {user?.name || 'Preview User'}
              </p>
            </div>
            <div>
              <p className="text-slate-400">Role</p>
              <p className="mt-0.5 font-semibold text-[#e4c698]">
                {user?.role || 'Employee'}
              </p>
            </div>
            <div className="col-span-2">
              <p className="text-slate-400">Email</p>
              <p className="mt-0.5 font-mono text-slate-200">
                {user?.email || 'employee@example.com'}
              </p>
            </div>
          </div>

          <div>
            <h3 className="text-xs font-semibold tracking-wider text-slate-400 uppercase">
              Granted Permissions ({user?.permissions.length || 0})
            </h3>
            <div className="mt-2.5 flex flex-wrap gap-2">
              {(user?.permissions || ['profile.view']).map((perm) => (
                <span
                  key={perm}
                  className="rounded-lg border border-white/10 bg-[#111b30] px-2.5 py-1 font-mono text-[11px] text-slate-300"
                >
                  {perm}
                </span>
              ))}
            </div>
          </div>
        </section>

        {isAdmin ? (
          <section className="rounded-2xl border border-white/[0.08] bg-[#0d1424]/95 p-6 space-y-4">
            <div>
              <h2 className="text-sm font-semibold text-white">
                Change Password
              </h2>
              <p className="text-xs text-slate-400">
                Administrator privilege: use at least 8 characters.
              </p>
            </div>

            <form onSubmit={handlePasswordSubmit} className="space-y-3.5">
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-200">
                  Current Password
                </label>
                <input
                  type="password"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  className="w-full rounded-xl border border-white/10 bg-[#090f1d] px-3.5 py-2 text-xs text-white focus:border-[#dfc090]/60 focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-slate-200">
                  New Password
                </label>
                <input
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="w-full rounded-xl border border-white/10 bg-[#090f1d] px-3.5 py-2 text-xs text-white focus:border-[#dfc090]/60 focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-slate-200">
                  Confirm New Password
                </label>
                <input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full rounded-xl border border-white/10 bg-[#090f1d] px-3.5 py-2 text-xs text-white focus:border-[#dfc090]/60 focus:outline-none"
                />
              </div>

              {statusMessage && (
                <div
                  className={`rounded-lg border px-3 py-2 text-xs ${
                    isError
                      ? 'border-rose-500/30 bg-rose-950/50 text-rose-300'
                      : 'border-emerald-500/30 bg-emerald-950/50 text-emerald-300'
                  }`}
                >
                  {statusMessage}
                </div>
              )}

              <button
                type="submit"
                className="w-full rounded-xl bg-[#dfc090] py-2.5 text-xs font-semibold text-[#0b1120] hover:bg-[#e8cca0] cursor-pointer"
              >
                Update Password
              </button>
            </form>
          </section>
        ) : (
          <section className="rounded-2xl border border-white/[0.08] bg-[#0d1424]/95 p-6 flex flex-col justify-between gap-4">
            <div className="space-y-3">
              <span className="inline-block rounded-full border border-amber-500/30 bg-[#221f1c] px-2.5 py-0.5 text-[10px] font-semibold text-[#e4c698] uppercase">
                Security Policy
              </span>
              <h2 className="text-sm font-semibold text-white">
                Password &amp; Credential Management
              </h2>
              <p className="text-xs leading-relaxed text-slate-400">
                Password changes and credential resets are restricted to System
                Administrators. If you need to update your password or recover
                access, please contact your CrewX Administrator.
              </p>
            </div>

            <div className="rounded-xl border border-white/[0.07] bg-[#111b30] p-3.5 text-xs text-slate-300">
              Your account role (<strong className="text-white">{user?.role}</strong>)
              has read-only access to profile and permission details.
            </div>
          </section>
        )}
      </div>
    </DashboardLayout>
  );
}
