import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  DashboardLayout,
  type NavSection,
} from '../../../components/layout/DashboardLayout';
import { ROUTES } from '../../../constants/routes';
import type { User } from '../../../types/auth';

interface AdminDashboardViewProps {
  user: User | null;
  offlineNotice: string;
  signingOut: boolean;
  onSignOut: () => void;
}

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
    description: 'Marcus Vance updated system permissions to Administrator.',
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

const NAV_SECTIONS: NavSection[] = [
  {
    title: 'Core Operations',
    items: [
      { label: 'Dashboard' },
      { label: 'Employee Management' },
      { label: 'Availability & Leave' },
      { label: 'Smart Scheduling' },
      { label: 'Roster Management' },
    ],
  },
  {
    title: 'Governance & Insights',
    items: [
      { label: 'Notifications', badge: '4' },
      { label: 'Reports & Analytics' },
      { label: 'My Profile' },
    ],
  },
];

export function AdminDashboardView({
  user,
  offlineNotice,
  signingOut,
  onSignOut,
}: AdminDashboardViewProps) {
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

  const navigate = useNavigate();
  const displayName = user?.name || 'Marcus Vance';
  const displayRole = user?.role || 'Administrator';

  function handleSelectNav(label: string) {
    if (label === 'Employee Management') {
      navigate(ROUTES.EMPLOYEES);
      return;
    }
    if (label === 'Availability & Leave') {
      navigate(ROUTES.AVAILABILITY);
      return;
    }
    if (label === 'Smart Scheduling' || label === 'Roster Management') {
      navigate(ROUTES.SCHEDULING);
      return;
    }
    if (label === 'Notifications') {
      navigate(ROUTES.NOTIFICATIONS);
      return;
    }
    if (label === 'Reports & Analytics') {
      navigate(ROUTES.REPORTS);
      return;
    }
    if (label === 'System Settings' || label === 'My Profile') {
      navigate(ROUTES.PROFILE);
      return;
    }
    setActiveNav(label);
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
    <DashboardLayout
      portalLabel="Crew OS"
      breadcrumbSection="System Administration"
      breadcrumbPage="Administrator Dashboard"
      navSections={NAV_SECTIONS}
      activeNav={activeNav}
      onSelectNav={handleSelectNav}
      searchPlaceholder="Search staff, accounts, roles..."
      searchQuery={searchQuery}
      onSearchChange={setSearchQuery}
      displayName={displayName}
      displayRole={displayRole}
      offlineNotice={offlineNotice}
      signingOut={signingOut}
      onSignOut={onSignOut}
    >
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
            onClick={() => navigate(ROUTES.USERS)}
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
            <span className="font-medium text-emerald-400">+6 this cycle</span>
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
          <p className="text-3xl font-bold text-emerald-400">{activeCount}</p>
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

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-[1.65fr_1fr]">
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
                onClick={() => navigate(ROUTES.USERS)}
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
                              acc.active ? 'text-emerald-400' : 'text-slate-500'
                            }`}
                          >
                            <span
                              className={`h-1.5 w-1.5 rounded-full ${
                                acc.active ? 'bg-emerald-400' : 'bg-slate-500'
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

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.07] pt-3.5 text-xs text-slate-400">
            <span>
              Showing <strong className="text-white">1-6</strong> of{' '}
              <strong className="text-white">{totalCount}</strong> registered
              accounts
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
    </DashboardLayout>
  );
}
