import { useEffect, useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { ROUTES } from '../../../constants/routes';
import { ApiError, authApi, type User } from '../../../lib/api';

interface AccountRecord {
  initials: string;
  name: string;
  email: string;
  role: string;
  roleTone: 'gold' | 'indigo' | 'blue' | 'slate';
  active: boolean;
}

interface ActivityItem {
  id: string;
  title: string;
  time: string;
  description: string;
  tone: 'emerald' | 'indigo' | 'rose' | 'blue';
}

const INITIAL_ACCOUNTS: AccountRecord[] = [
  {
    initials: 'MV',
    name: 'Marcus Vance',
    email: 'm.vance@crewx-workforce.com',
    role: 'Administrator',
    roleTone: 'gold',
    active: true,
  },
  {
    initials: 'SJ',
    name: 'Sarah Jenkins',
    email: 's.jenkins@crewx-workforce.com',
    role: 'Operations Manager',
    roleTone: 'gold',
    active: true,
  },
  {
    initials: 'RM',
    name: 'Rachel Morgan',
    email: 'r.morgan@crewx-workforce.com',
    role: 'HR Coordinator',
    roleTone: 'blue',
    active: true,
  },
  {
    initials: 'ER',
    name: 'Elena Rostova',
    email: 'e.rostova@crewx-workforce.com',
    role: 'Shift Supervisor',
    roleTone: 'gold',
    active: true,
  },
  {
    initials: 'DK',
    name: 'David Kim',
    email: 'd.kim@crewx-workforce.com',
    role: 'Employee / Lead Tech',
    roleTone: 'indigo',
    active: true,
  },
  {
    initials: 'TS',
    name: 'Thomas Sterling',
    email: 't.sterling@crewx-workforce.com',
    role: 'Inactive Account',
    roleTone: 'slate',
    active: false,
  },
];

const INITIAL_ACTIVITIES: ActivityItem[] = [
  {
    id: '1',
    title: 'User account created',
    time: '12 mins ago',
    description:
      'Elena Rostova provisioned with Shift Supervisor role by Marcus Vance.',
    tone: 'emerald',
  },
  {
    id: '2',
    title: 'User role updated',
    time: '2 hours ago',
    description:
      'Marcus Vance updated system permissions to Administrator.',
    tone: 'indigo',
  },
  {
    id: '3',
    title: 'Account activated',
    time: 'Yesterday',
    description:
      'Rachel Morgan completed account verification and first login.',
    tone: 'emerald',
  },
  {
    id: '4',
    title: 'Account deactivated',
    time: 'Oct 22, 2024',
    description:
      'Thomas Sterling account archived following contract conclusion.',
    tone: 'rose',
  },
  {
    id: '5',
    title: 'Password reset dispatched',
    time: 'Oct 20, 2024',
    description:
      'Self-service recovery verification link sent to David Kim.',
    tone: 'blue',
  },
];

const CORE_NAV_ITEMS = [
  { label: 'Dashboard', active: true },
  { label: 'Employee Management', active: false },
  { label: 'Availability & Leave', active: false },
  { label: 'Smart Scheduling', active: false },
  { label: 'Roster Management', active: false },
];

const GOVERNANCE_NAV_ITEMS = [
  { label: 'Notifications', badge: '4' },
  { label: 'Reports & Analytics' },
  { label: 'System Settings' },
];

export function DashboardPage() {
  const navigate = useNavigate();
  const [user, setUser] = useState<User | null>(null);
  const [offlineNotice, setOfflineNotice] = useState('');
  const [signingOut, setSigningOut] = useState(false);

  const [accounts, setAccounts] = useState<AccountRecord[]>(INITIAL_ACCOUNTS);
  const [activities, setActivities] =
    useState<ActivityItem[]>(INITIAL_ACTIVITIES);
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [activeNav, setActiveNav] = useState('Dashboard');

  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newName, setNewName] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newRole, setNewRole] = useState('Employee');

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

  async function signOut() {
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

  function handleCreateUser(e: FormEvent) {
    e.preventDefault();
    const trimmedName = newName.trim();
    const trimmedEmail = newEmail.trim();
    if (!trimmedName || !trimmedEmail) return;

    const parts = trimmedName.split(/\s+/);
    const initials = (
      (parts[0]?.[0] || '') + (parts[1]?.[0] || parts[0]?.[1] || '')
    ).toUpperCase();

    const roleTone: AccountRecord['roleTone'] =
      newRole === 'Administrator' || newRole === 'Manager'
        ? 'gold'
        : newRole === 'HR'
          ? 'blue'
          : 'indigo';

    const created: AccountRecord = {
      initials,
      name: trimmedName,
      email: trimmedEmail,
      role: newRole,
      roleTone,
      active: true,
    };

    setAccounts((prev) => [created, ...prev]);
    setActivities((prev) => [
      {
        id: String(Date.now()),
        title: 'User account created',
        time: 'Just now',
        description: `${trimmedName} provisioned with ${newRole} role by ${displayName}.`,
        tone: 'emerald',
      },
      ...prev,
    ]);
    setNewName('');
    setNewEmail('');
    setNewRole('Employee');
    setShowCreateModal(false);
  }

  const displayName = user?.name || 'Marcus Vance';
  const displayRole = user?.role || 'Administrator';
  const displayInitials = displayName
    .split(/\s+/)
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const filteredAccounts = accounts.filter((acc) => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return true;
    return (
      acc.name.toLowerCase().includes(q) ||
      acc.email.toLowerCase().includes(q) ||
      acc.role.toLowerCase().includes(q)
    );
  });

  const activeCount = accounts.filter((a) => a.active).length + 116;
  const totalCount = accounts.length + 122;
  const inactiveCount = totalCount - activeCount;

  return (
    <div className="min-h-screen bg-[#070b14] text-slate-100 flex selection:bg-[#dfc090]/30 selection:text-[#f5dfc0]">
      {/* Left Sidebar */}
      <aside className="hidden lg:flex w-64 shrink-0 flex-col justify-between border-r border-white/[0.07] bg-[#080d1a] p-4">
        <div className="space-y-6">
          {/* Brand */}
          <div className="flex items-center gap-3 px-2 pt-1">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 bg-[#131c31]">
              <svg
                className="h-4 w-4 text-[#dfc090]"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M12 2 4 6.5v11L12 22l8-4.5v-11L12 2Z" />
                <circle cx="12" cy="12" r="2.2" fill="currentColor" />
              </svg>
            </div>
            <div>
              <p className="text-sm font-bold text-white leading-tight">
                CrewX
              </p>
              <p className="text-[10px] tracking-[0.14em] text-slate-400 uppercase">
                Crew OS
              </p>
            </div>
          </div>

          {/* Core Operations */}
          <div className="space-y-1.5">
            <p className="px-3 text-[10px] font-semibold tracking-[0.16em] text-slate-500 uppercase">
              Core Operations
            </p>
            <nav className="space-y-1">
              {CORE_NAV_ITEMS.map((item) => {
                const isSelected = activeNav === item.label;
                return (
                  <button
                    key={item.label}
                    type="button"
                    onClick={() => setActiveNav(item.label)}
                    className={`flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-medium transition cursor-pointer ${
                      isSelected
                        ? 'border border-[#dfc090]/25 bg-[#131c31] text-[#e4c698]'
                        : 'text-slate-400 hover:bg-white/[0.04] hover:text-slate-200'
                    }`}
                  >
                    <span
                      className={`h-1.5 w-1.5 rounded-full ${
                        isSelected ? 'bg-[#dfc090]' : 'bg-slate-600'
                      }`}
                    />
                    {item.label}
                  </button>
                );
              })}
            </nav>
          </div>

          {/* Governance & Insights */}
          <div className="space-y-1.5">
            <p className="px-3 text-[10px] font-semibold tracking-[0.16em] text-slate-500 uppercase">
              Governance &amp; Insights
            </p>
            <nav className="space-y-1">
              {GOVERNANCE_NAV_ITEMS.map((item) => {
                const isSelected = activeNav === item.label;
                return (
                  <button
                    key={item.label}
                    type="button"
                    onClick={() => setActiveNav(item.label)}
                    className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-xs font-medium transition cursor-pointer ${
                      isSelected
                        ? 'border border-[#dfc090]/25 bg-[#131c31] text-[#e4c698]'
                        : 'text-slate-400 hover:bg-white/[0.04] hover:text-slate-200'
                    }`}
                  >
                    <span className="flex items-center gap-2.5">
                      <span
                        className={`h-1.5 w-1.5 rounded-full ${
                          isSelected ? 'bg-[#dfc090]' : 'bg-slate-600'
                        }`}
                      />
                      {item.label}
                    </span>
                    {item.badge && (
                      <span className="rounded-md bg-[#1a2540] px-1.5 py-0.5 text-[10px] font-semibold text-[#e4c698]">
                        {item.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>
          </div>
        </div>

        {/* Bottom Node & Sign Out */}
        <div className="space-y-2.5">
          <div className="rounded-xl border border-white/[0.07] bg-[#0d1424] p-3">
            <div className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-emerald-400" />
              <span className="text-xs font-semibold text-white">
                CrewX Workspace
              </span>
            </div>
            <p className="mt-1 text-[10px] text-slate-400">
              Status: Operational
            </p>
          </div>

          <button
            type="button"
            onClick={signOut}
            disabled={signingOut}
            className="w-full rounded-xl border border-white/10 bg-[#111b30] py-2 text-xs font-medium text-slate-300 hover:border-[#dfc090]/40 hover:text-white disabled:opacity-50 transition cursor-pointer"
          >
            {signingOut ? 'Signing out...' : 'Sign Out'}
          </button>
        </div>
      </aside>

      {/* Main Column */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Bar */}
        <header className="border-b border-white/[0.07] bg-[#090f1d]/90 px-6 py-3.5 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-xs text-slate-400">
            <span className="font-semibold text-white">CrewX</span>
            <span>/</span>
            <span className="hidden sm:inline">System Administration</span>
            <span className="hidden sm:inline">/</span>
            <span className="font-medium text-[#e4c698]">
              Administrator Dashboard
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="relative">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search staff, accounts, roles..."
                className="w-52 sm:w-64 rounded-xl border border-white/10 bg-[#0d1424] py-1.5 pr-10 pl-3 text-xs text-white placeholder:text-slate-500 focus:border-[#dfc090]/60 focus:outline-none"
              />
              <span className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 rounded border border-white/10 bg-[#131c31] px-1.5 py-0.5 text-[10px] text-slate-400">
                Ctrl K
              </span>
            </div>

            <div className="hidden sm:inline-flex items-center gap-1.5 rounded-full border border-emerald-500/25 bg-[#0f1a2b] px-3 py-1 text-[11px] font-medium text-slate-200">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
              Sync: Active
            </div>

            <div className="flex items-center gap-2.5 rounded-xl border border-white/[0.08] bg-[#0d1424] px-3 py-1.5">
              <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#1c263b] text-[11px] font-semibold text-[#e4c698]">
                {displayInitials}
              </div>
              <div className="hidden sm:block leading-tight">
                <p className="text-xs font-semibold text-white">
                  {displayName}
                </p>
                <p className="text-[10px] text-slate-400">{displayRole}</p>
              </div>
            </div>
          </div>
        </header>

        {/* Dashboard Body */}
        <main className="flex-1 p-6 space-y-6">
          {offlineNotice && (
            <div className="rounded-xl border border-amber-500/25 bg-amber-950/30 px-4 py-2.5 text-xs text-[#e4c698]">
              {offlineNotice}
            </div>
          )}

          {/* Page Title & Actions */}
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-white">
                Dashboard
              </h1>
              <p className="mt-0.5 text-xs text-slate-400">
                Overview of user accounts and administrative activity.
              </p>
            </div>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="rounded-xl border border-white/10 bg-[#111b30] px-4 py-2 text-xs font-medium text-slate-200 hover:border-white/25 transition cursor-pointer"
              >
                View User Accounts
              </button>
              <button
                type="button"
                onClick={() => setShowCreateModal(true)}
                className="rounded-xl bg-[#dfc090] px-4 py-2 text-xs font-semibold text-[#0b1120] hover:bg-[#e8cca0] transition cursor-pointer"
              >
                + Create User
              </button>
            </div>
          </div>

          {/* 3 Stat Cards */}
          <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
            <div className="rounded-2xl border border-white/[0.08] bg-[#0d1424]/95 p-5 space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-semibold tracking-[0.14em] text-slate-400 uppercase">
                  Total User Accounts
                </span>
                <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 bg-[#131c31] text-slate-300">
                  <svg
                    className="h-4 w-4"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                  >
                    <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
                    <circle cx="9" cy="7" r="4" />
                    <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
                    <path d="M16 3.13a4 4 0 0 1 0 7.75" />
                  </svg>
                </div>
              </div>
              <p className="text-3xl font-bold text-white">{totalCount}</p>
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-emerald-400">
                  +6 this cycle
                </span>
                <span className="text-slate-400">across divisions</span>
              </div>
            </div>

            <div className="rounded-2xl border border-white/[0.08] bg-[#0d1424]/95 p-5 space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-semibold tracking-[0.14em] text-slate-400 uppercase">
                  Active Accounts
                </span>
                <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 bg-[#131c31] text-emerald-400">
                  <svg
                    className="h-4 w-4"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                  >
                    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                  </svg>
                </div>
              </div>
              <p className="text-3xl font-bold text-emerald-400">
                {activeCount}
              </p>
              <div className="flex items-center justify-between text-xs">
                <span className="rounded-full border border-emerald-500/30 bg-emerald-950/50 px-2.5 py-0.5 text-[11px] font-medium text-emerald-400">
                  94.5% Active Rate
                </span>
                <span className="text-slate-400">Provisioned status</span>
              </div>
            </div>

            <div className="rounded-2xl border border-white/[0.08] bg-[#0d1424]/95 p-5 space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-semibold tracking-[0.14em] text-slate-400 uppercase">
                  Inactive Accounts
                </span>
                <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 bg-[#131c31] text-slate-400">
                  <svg
                    className="h-4 w-4"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                  >
                    <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
                    <circle cx="9" cy="7" r="4" />
                    <line x1="17" y1="8" x2="22" y2="13" />
                    <line x1="22" y1="8" x2="17" y2="13" />
                  </svg>
                </div>
              </div>
              <p className="text-3xl font-bold text-white">{inactiveCount}</p>
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-400">
                  4 pending activation • 3 suspended
                </span>
                <span className="font-medium text-slate-300">5.5% total</span>
              </div>
            </div>
          </div>

          {/* Bottom Grid: Accounts Table & Activity Feed */}
          <div className="grid grid-cols-1 gap-5 xl:grid-cols-[1.65fr_1fr]">
            {/* User Account Overview */}
            <section className="rounded-2xl border border-white/[0.08] bg-[#0d1424]/95 p-5 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between gap-3 pb-4">
                  <div>
                    <h2 className="text-sm font-semibold text-white">
                      User Account Overview
                    </h2>
                    <p className="text-xs text-slate-400">
                      Recently created or updated user accounts
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    className="text-xs font-medium text-[#e4c698] hover:text-[#f2d9b3] transition cursor-pointer"
                  >
                    View All Users
                  </button>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-y border-white/[0.07] text-[10px] font-semibold tracking-wider text-slate-400 uppercase">
                        <th className="py-2.5 pr-3">User</th>
                        <th className="py-2.5 px-3">Email</th>
                        <th className="py-2.5 px-3">Assigned Role</th>
                        <th className="py-2.5 pl-3 text-right">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/[0.05]">
                      {filteredAccounts.map((acc) => {
                        const roleClass =
                          acc.roleTone === 'gold'
                            ? 'border-amber-500/25 bg-[#221f1c] text-[#e4c698]'
                            : acc.roleTone === 'blue'
                              ? 'border-blue-400/25 bg-[#17223b] text-sky-300'
                              : acc.roleTone === 'indigo'
                                ? 'border-indigo-400/25 bg-[#1a2540] text-slate-200'
                                : 'border-white/10 bg-[#141c2f] text-slate-400';

                        return (
                          <tr key={acc.email} className="hover:bg-white/[0.02]">
                            <td className="py-3 pr-3">
                              <div className="flex items-center gap-2.5">
                                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-white/10 bg-[#182238] text-[11px] font-semibold text-[#e4c698]">
                                  {acc.initials}
                                </div>
                                <span className="font-medium text-white whitespace-nowrap">
                                  {acc.name}
                                </span>
                              </div>
                            </td>
                            <td className="py-3 px-3 font-mono text-[11px] text-slate-400">
                              {acc.email}
                            </td>
                            <td className="py-3 px-3">
                              <span
                                className={`inline-block rounded-full border px-2.5 py-0.5 text-[11px] font-medium whitespace-nowrap ${roleClass}`}
                              >
                                {acc.role}
                              </span>
                            </td>
                            <td className="py-3 pl-3 text-right">
                              <span
                                className={`inline-flex items-center gap-1.5 text-[11px] font-medium ${
                                  acc.active
                                    ? 'text-emerald-400'
                                    : 'text-slate-500'
                                }`}
                              >
                                <span
                                  className={`h-1.5 w-1.5 rounded-full ${
                                    acc.active
                                      ? 'bg-emerald-400'
                                      : 'bg-slate-500'
                                  }`}
                                />
                                {acc.active ? 'Active' : 'Inactive'}
                              </span>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Pagination */}
              <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.07] pt-3.5 text-xs text-slate-400">
                <span>
                  Showing <strong className="text-white">1-6</strong> of{' '}
                  <strong className="text-white">{totalCount}</strong>{' '}
                  registered accounts
                </span>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                    className="rounded-lg border border-white/10 bg-[#111b30] px-2.5 py-1 text-[11px] text-slate-300 hover:text-white cursor-pointer"
                  >
                    Previous
                  </button>
                  {[1, 2, 3].map((page) => (
                    <button
                      key={page}
                      type="button"
                      onClick={() => setCurrentPage(page)}
                      className={`rounded-lg px-2.5 py-1 text-[11px] font-medium cursor-pointer ${
                        currentPage === page
                          ? 'bg-[#dfc090] text-[#0b1120]'
                          : 'border border-white/10 bg-[#111b30] text-slate-300 hover:text-white'
                      }`}
                    >
                      {page}
                    </button>
                  ))}
                  <span className="px-1 text-slate-500">...</span>
                  <button
                    type="button"
                    onClick={() => setCurrentPage(22)}
                    className="rounded-lg border border-white/10 bg-[#111b30] px-2.5 py-1 text-[11px] text-slate-300 hover:text-white cursor-pointer"
                  >
                    22
                  </button>
                  <button
                    type="button"
                    onClick={() => setCurrentPage((p) => p + 1)}
                    className="rounded-lg border border-white/10 bg-[#111b30] px-2.5 py-1 text-[11px] text-slate-300 hover:text-white cursor-pointer"
                  >
                    Next
                  </button>
                </div>
              </div>
            </section>

            {/* Administrative Activity */}
            <section className="rounded-2xl border border-white/[0.08] bg-[#0d1424]/95 p-5 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between pb-4">
                  <div>
                    <h2 className="text-sm font-semibold text-white">
                      Administrative Activity
                    </h2>
                    <p className="mt-0.5 flex items-center gap-1.5 text-[11px] text-slate-400">
                      <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                      Recent account &amp; role updates
                    </p>
                  </div>
                </div>

                <div className="space-y-4">
                  {activities.slice(0, 5).map((item) => {
                    const dotColor =
                      item.tone === 'emerald'
                        ? 'border-emerald-500/30 bg-emerald-950/60 text-emerald-400'
                        : item.tone === 'rose'
                          ? 'border-rose-500/30 bg-rose-950/60 text-rose-400'
                          : item.tone === 'blue'
                            ? 'border-sky-500/30 bg-sky-950/60 text-sky-400'
                            : 'border-indigo-400/30 bg-indigo-950/60 text-indigo-300';

                    return (
                      <div key={item.id} className="flex items-start gap-3">
                        <div
                          className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border ${dotColor}`}
                        >
                          <span className="h-2 w-2 rounded-full bg-current" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-2">
                            <p className="text-xs font-semibold text-white">
                              {item.title}
                            </p>
                            <span className="text-[10px] text-slate-500 whitespace-nowrap">
                              {item.time}
                            </span>
                          </div>
                          <p className="mt-0.5 text-[11px] leading-relaxed text-slate-400">
                            {item.description}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="mt-5 border-t border-white/[0.07] pt-3.5 space-y-2">
                <button
                  type="button"
                  onClick={() => setActiveNav('Reports & Analytics')}
                  className="text-xs font-medium text-[#e4c698] hover:text-[#f2d9b3] transition cursor-pointer"
                >
                  View Full Audit Log
                </button>
                <p className="text-[10px] leading-relaxed text-slate-500">
                  All administrative actions are logged for role-based access
                  governance.
                </p>
              </div>
            </section>
          </div>
        </main>
      </div>

      {/* Create User Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 px-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl border border-white/10 bg-[#0d1424] p-6 shadow-2xl">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-white">Create User</h2>
              <button
                type="button"
                onClick={() => setShowCreateModal(false)}
                className="text-xs text-slate-400 hover:text-white cursor-pointer"
              >
                Close
              </button>
            </div>
            <form onSubmit={handleCreateUser} className="mt-4 space-y-3.5">
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-200">
                  Full Name
                </label>
                <input
                  type="text"
                  required
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="e.g. Alex Rivera"
                  className="w-full rounded-xl border border-white/10 bg-[#090f1d] px-3.5 py-2 text-sm text-white focus:border-[#dfc090]/60 focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-200">
                  Work Email
                </label>
                <input
                  type="email"
                  required
                  value={newEmail}
                  onChange={(e) => setNewEmail(e.target.value)}
                  placeholder="name@crewx-workforce.com"
                  className="w-full rounded-xl border border-white/10 bg-[#090f1d] px-3.5 py-2 text-sm text-white focus:border-[#dfc090]/60 focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-200">
                  Assigned Role
                </label>
                <select
                  value={newRole}
                  onChange={(e) => setNewRole(e.target.value)}
                  className="w-full rounded-xl border border-white/10 bg-[#090f1d] px-3.5 py-2 text-sm text-white focus:border-[#dfc090]/60 focus:outline-none"
                >
                  <option value="Administrator">Administrator</option>
                  <option value="HR">HR</option>
                  <option value="Manager">Manager</option>
                  <option value="Employee">Employee</option>
                </select>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="rounded-xl border border-white/10 bg-[#111b30] px-4 py-2 text-xs font-medium text-slate-300 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-[#dfc090] px-4 py-2 text-xs font-semibold text-[#0b1120] hover:bg-[#e8cca0] cursor-pointer"
                >
                  Create Account
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
