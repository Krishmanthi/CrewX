import { useState, type FormEvent } from 'react';
import type { User } from '../../../lib/api';

interface HrDashboardViewProps {
  user: User | null;
  offlineNotice: string;
  signingOut: boolean;
  onSignOut: () => void;
}

interface EmployeeRecord {
  initials: string;
  name: string;
  empId: string;
  department: string;
  role: string;
  dutyStatus: 'Active' | 'On Leave' | 'Pending';
}

interface HrActivityItem {
  id: string;
  title: string;
  time: string;
  description: string;
  tone: 'indigo' | 'amber' | 'emerald' | 'blue';
}

type AvailabilityCell = 'Available' | 'Standby' | 'On Leave' | 'Off Duty';

interface MatrixRow {
  name: string;
  dept: string;
  days: AvailabilityCell[];
}

const INITIAL_EMPLOYEES: EmployeeRecord[] = [
  {
    initials: 'SJ',
    name: 'Sarah Jenkins',
    empId: 'EMP-8812',
    department: 'Operations',
    role: 'Operations Manager',
    dutyStatus: 'Active',
  },
  {
    initials: 'DK',
    name: 'David Kim',
    empId: 'EMP-7104',
    department: 'Line Maintenance',
    role: 'Lead Avionics Tech',
    dutyStatus: 'Active',
  },
  {
    initials: 'ER',
    name: 'Elena Rostova',
    empId: 'EMP-3391',
    department: 'Cabin Services',
    role: 'Senior Purser',
    dutyStatus: 'On Leave',
  },
  {
    initials: 'TT',
    name: 'Tyler Thorne',
    empId: 'EMP-1029',
    department: 'Ground Handling',
    role: 'Ramp Agent Lead',
    dutyStatus: 'Pending',
  },
  {
    initials: 'CM',
    name: 'Chloe Martin',
    empId: 'EMP-4429',
    department: 'Station Logistics',
    role: 'Dispatch Coordinator',
    dutyStatus: 'Active',
  },
];

const AVAILABILITY_MATRIX: MatrixRow[] = [
  {
    name: 'S. Jenkins',
    dept: 'OPS',
    days: [
      'Available',
      'Available',
      'Available',
      'Standby',
      'Available',
      'Off Duty',
      'Off Duty',
    ],
  },
  {
    name: 'D. Kim',
    dept: 'MAINT',
    days: [
      'Standby',
      'Available',
      'Available',
      'Available',
      'Available',
      'Available',
      'Off Duty',
    ],
  },
  {
    name: 'E. Rostova',
    dept: 'CABIN',
    days: [
      'On Leave',
      'On Leave',
      'On Leave',
      'On Leave',
      'On Leave',
      'Off Duty',
      'Off Duty',
    ],
  },
  {
    name: 'T. Thorne',
    dept: 'GROUND',
    days: [
      'Available',
      'Available',
      'Standby',
      'Available',
      'Off Duty',
      'Available',
      'Available',
    ],
  },
];

const INITIAL_HR_ACTIVITIES: HrActivityItem[] = [
  {
    id: '1',
    title: 'Employee info updated',
    time: '2 hours ago',
    description: 'Sarah Jenkins work base updated to Central Station.',
    tone: 'indigo',
  },
  {
    id: '2',
    title: 'Leave request submitted',
    time: '4 hours ago',
    description: 'Chloe Martin filed 3-day personal leave request.',
    tone: 'amber',
  },
  {
    id: '3',
    title: 'Annual leave approved',
    time: 'Yesterday',
    description: 'K. Sterling leave application authorized by HR.',
    tone: 'emerald',
  },
  {
    id: '4',
    title: 'New employee onboarded',
    time: '2 days ago',
    description: 'Elena Rostova onboarding checklist finalized.',
    tone: 'blue',
  },
];

const CORE_NAV_ITEMS = [
  'Dashboard',
  'Employee Management',
  'Availability & Leave',
  'Smart Scheduling',
  'Leave Management',
];

const GOVERNANCE_NAV_ITEMS = [
  { label: 'Notifications', badge: '4' },
  { label: 'Reports & Analytics' },
  { label: 'System Settings' },
];

export function HrDashboardView({
  user,
  offlineNotice,
  signingOut,
  onSignOut,
}: HrDashboardViewProps) {
  const [activeNav, setActiveNav] = useState('Dashboard');
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);

  const [employees, setEmployees] =
    useState<EmployeeRecord[]>(INITIAL_EMPLOYEES);
  const [activities, setActivities] =
    useState<HrActivityItem[]>(INITIAL_HR_ACTIVITIES);

  const [pendingLeaves, setPendingLeaves] = useState(5);
  const [approvedLeaves, setApprovedLeaves] = useState(18);
  const [priorityApproved, setPriorityApproved] = useState(false);

  const [showAddModal, setShowAddModal] = useState(false);
  const [newName, setNewName] = useState('');
  const [newEmpId, setNewEmpId] = useState('');
  const [newDept, setNewDept] = useState('Operations');
  const [newRole, setNewRole] = useState('');

  const displayName = user?.name || 'Rachel Morgan';
  const displayRole = user?.role || 'HR Director';
  const displayInitials = displayName
    .split(/\s+/)
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const filteredEmployees = employees.filter((emp) => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return true;
    return (
      emp.name.toLowerCase().includes(q) ||
      emp.empId.toLowerCase().includes(q) ||
      emp.department.toLowerCase().includes(q) ||
      emp.role.toLowerCase().includes(q)
    );
  });

  function handleAddEmployee(e: FormEvent) {
    e.preventDefault();
    const trimmedName = newName.trim();
    const trimmedRole = newRole.trim();
    if (!trimmedName || !trimmedRole) return;

    const parts = trimmedName.split(/\s+/);
    const initials = (
      (parts[0]?.[0] || '') + (parts[1]?.[0] || parts[0]?.[1] || '')
    ).toUpperCase();
    const empCode =
      newEmpId.trim() || `EMP-${Math.floor(1000 + Math.random() * 9000)}`;

    setEmployees((prev) => [
      {
        initials,
        name: trimmedName,
        empId: empCode,
        department: newDept,
        role: trimmedRole,
        dutyStatus: 'Active',
      },
      ...prev,
    ]);
    setActivities((prev) => [
      {
        id: String(Date.now()),
        title: 'New employee onboarded',
        time: 'Just now',
        description: `${trimmedName} (${empCode}) added to ${newDept} as ${trimmedRole}.`,
        tone: 'emerald',
      },
      ...prev,
    ]);
    setNewName('');
    setNewEmpId('');
    setNewRole('');
    setShowAddModal(false);
  }

  function handleQuickApprove() {
    if (priorityApproved) return;
    setPriorityApproved(true);
    setPendingLeaves((p) => Math.max(0, p - 1));
    setApprovedLeaves((a) => a + 1);
    setActivities((prev) => [
      {
        id: String(Date.now()),
        title: 'Personal leave approved',
        time: 'Just now',
        description: `Chloe Martin 3-day personal leave approved by ${displayName}.`,
        tone: 'emerald',
      },
      ...prev,
    ]);
  }

  const totalEmployees = employees.length + 123;

  return (
    <div className="min-h-screen bg-[#070b14] text-slate-100 flex selection:bg-[#dfc090]/30 selection:text-[#f5dfc0]">
      {/* Left Sidebar */}
      <aside className="hidden lg:flex w-64 shrink-0 flex-col justify-between border-r border-white/[0.07] bg-[#080d1a] p-4">
        <div className="space-y-6">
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
              <p className="text-sm font-bold text-white leading-tight">CrewX</p>
              <p className="text-[10px] tracking-[0.14em] text-slate-400 uppercase">
                Crew OS
              </p>
            </div>
          </div>

          <div className="space-y-1.5">
            <p className="px-3 text-[10px] font-semibold tracking-[0.16em] text-slate-500 uppercase">
              Core Operations
            </p>
            <nav className="space-y-1">
              {CORE_NAV_ITEMS.map((label) => {
                const isSelected = activeNav === label;
                return (
                  <button
                    key={label}
                    type="button"
                    onClick={() => setActiveNav(label)}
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
                    {label}
                  </button>
                );
              })}
            </nav>
          </div>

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
            onClick={onSignOut}
            disabled={signingOut}
            className="w-full rounded-xl border border-white/10 bg-[#111b30] py-2 text-xs font-medium text-slate-300 hover:border-[#dfc090]/40 hover:text-white disabled:opacity-50 transition cursor-pointer"
          >
            {signingOut ? 'Signing out...' : 'Sign Out'}
          </button>
        </div>
      </aside>

      {/* Main Column */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Header */}
        <header className="border-b border-white/[0.07] bg-[#090f1d]/90 px-6 py-3.5 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-xs text-slate-400">
            <span className="font-semibold text-white">CrewX</span>
            <span>/</span>
            <span className="hidden sm:inline">Workforce Operations</span>
            <span className="hidden sm:inline">/</span>
            <span className="font-medium text-[#e4c698]">HR Dashboard</span>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="relative">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search staff, ID, department..."
                className="w-52 sm:w-64 rounded-xl border border-white/10 bg-[#0d1424] py-1.5 pr-12 pl-3 text-xs text-white placeholder:text-slate-500 focus:border-[#dfc090]/60 focus:outline-none"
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

        <main className="flex-1 p-6 space-y-6">
          {offlineNotice && (
            <div className="rounded-xl border border-amber-500/25 bg-amber-950/30 px-4 py-2.5 text-xs text-[#e4c698]">
              {offlineNotice}
            </div>
          )}

          {/* Title & Action Buttons */}
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-[10px] font-semibold tracking-[0.16em] text-[#d4b483] uppercase">
                Workforce Management • HR Operations
              </p>
              <h1 className="mt-1 text-2xl font-bold tracking-tight text-white">
                HR Dashboard
              </h1>
              <p className="mt-0.5 text-xs text-slate-400">
                Workforce headcount, leave management, and employee availability
                monitoring.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="rounded-xl border border-white/10 bg-[#111b30] px-4 py-2 text-xs font-medium text-slate-200 hover:border-white/25 transition cursor-pointer"
              >
                View Directory
              </button>
              <button
                type="button"
                onClick={() => setActiveNav('Leave Management')}
                className="rounded-xl border border-white/10 bg-[#111b30] px-4 py-2 text-xs font-medium text-slate-200 hover:border-white/25 transition cursor-pointer"
              >
                Manage Leave Requests
              </button>
              <button
                type="button"
                onClick={() => setShowAddModal(true)}
                className="rounded-xl bg-[#dfc090] px-4 py-2 text-xs font-semibold text-[#0b1120] hover:bg-[#e8cca0] transition cursor-pointer"
              >
                + Add Employee
              </button>
            </div>
          </div>

          {/* 4 KPI Cards */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <div className="rounded-2xl border border-white/[0.08] bg-[#0d1424]/95 p-5 space-y-3">
              <span className="text-[10px] font-semibold tracking-[0.14em] text-slate-400 uppercase">
                Total Employees
              </span>
              <p className="text-3xl font-bold text-white">{totalEmployees}</p>
              <div className="flex items-center justify-between text-[11px]">
                <span className="font-medium text-emerald-400">
                  +5 onboarded this quarter
                </span>
                <span className="text-slate-400">4 departments</span>
              </div>
            </div>

            <div className="rounded-2xl border border-white/[0.08] bg-[#0d1424]/95 p-5 space-y-3">
              <span className="text-[10px] font-semibold tracking-[0.14em] text-slate-400 uppercase">
                Active On Duty / Scheduled
              </span>
              <p className="text-3xl font-bold text-emerald-400">114</p>
              <div className="flex items-center justify-between text-[11px]">
                <span className="rounded-full border border-emerald-500/30 bg-emerald-950/50 px-2.5 py-0.5 font-medium text-emerald-400">
                  89.1% Staffing Rate
                </span>
                <span className="text-slate-400">Provisioned</span>
              </div>
            </div>

            <div className="rounded-2xl border border-white/[0.08] bg-[#0d1424]/95 p-5 space-y-3">
              <span className="text-[10px] font-semibold tracking-[0.14em] text-slate-400 uppercase">
                On Approved Leave
              </span>
              <p className="text-3xl font-bold text-white">9</p>
              <div className="flex items-center justify-between text-[11px] text-slate-400">
                <span>7 Annual Leave • 2 Medical</span>
                <span className="text-slate-300">Authorized</span>
              </div>
            </div>

            <div className="rounded-2xl border border-white/[0.08] bg-[#0d1424]/95 p-5 space-y-3">
              <span className="text-[10px] font-semibold tracking-[0.14em] text-slate-400 uppercase">
                Pending Leave Filings
              </span>
              <p className="text-3xl font-bold text-[#e4c698]">
                {pendingLeaves}
              </p>
              <div className="flex items-center justify-between text-[11px]">
                <span className="text-amber-300">Requires review</span>
                <button
                  type="button"
                  onClick={() => setActiveNav('Leave Management')}
                  className="text-slate-300 hover:text-white cursor-pointer"
                >
                  Process Queue
                </button>
              </div>
            </div>
          </div>

          {/* Middle Grid: Employee Directory Overview + Leave Management */}
          <div className="grid grid-cols-1 gap-5 xl:grid-cols-[1.65fr_1fr]">
            {/* Employee Directory Overview */}
            <section className="rounded-2xl border border-white/[0.08] bg-[#0d1424]/95 p-5 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between pb-4">
                  <div>
                    <h2 className="text-sm font-semibold text-white">
                      Employee Directory Overview
                    </h2>
                    <p className="text-xs text-slate-400">
                      Recently updated workforce records
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    className="text-xs font-medium text-[#e4c698] hover:text-[#f2d9b3] cursor-pointer"
                  >
                    View All Employees
                  </button>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-y border-white/[0.07] text-[10px] font-semibold tracking-wider text-slate-400 uppercase">
                        <th className="py-2.5 pr-3">Employee</th>
                        <th className="py-2.5 px-3">Employee ID</th>
                        <th className="py-2.5 px-3">Department</th>
                        <th className="py-2.5 px-3">Position / Role</th>
                        <th className="py-2.5 pl-3 text-right">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/[0.05]">
                      {filteredEmployees.map((emp) => {
                        const statusClass =
                          emp.dutyStatus === 'Active'
                            ? 'text-emerald-400'
                            : emp.dutyStatus === 'On Leave'
                              ? 'text-[#e4c698]'
                              : 'text-rose-300';

                        return (
                          <tr
                            key={emp.empId}
                            className="hover:bg-white/[0.02]"
                          >
                            <td className="py-3 pr-3">
                              <div className="flex items-center gap-2.5">
                                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-white/10 bg-[#182238] text-[11px] font-semibold text-[#e4c698]">
                                  {emp.initials}
                                </div>
                                <span className="font-medium text-white whitespace-nowrap">
                                  {emp.name}
                                </span>
                              </div>
                            </td>
                            <td className="py-3 px-3 font-mono text-[11px] text-slate-400 whitespace-nowrap">
                              {emp.empId}
                            </td>
                            <td className="py-3 px-3 text-slate-300 whitespace-nowrap">
                              {emp.department}
                            </td>
                            <td className="py-3 px-3 text-slate-400 whitespace-nowrap">
                              {emp.role}
                            </td>
                            <td
                              className={`py-3 pl-3 text-right text-[11px] font-medium whitespace-nowrap ${statusClass}`}
                            >
                              • {emp.dutyStatus}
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
                  Showing <strong className="text-white">1-5</strong> of{' '}
                  <strong className="text-white">{totalEmployees}</strong>{' '}
                  employees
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
                    onClick={() => setCurrentPage(26)}
                    className="rounded-lg border border-white/10 bg-[#111b30] px-2.5 py-1 text-[11px] text-slate-300 hover:text-white cursor-pointer"
                  >
                    26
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

            {/* Leave Management */}
            <section className="rounded-2xl border border-white/[0.08] bg-[#0d1424]/95 p-5 flex flex-col justify-between gap-4">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-sm font-semibold text-white">
                      Leave Management
                    </h2>
                    <p className="text-xs text-slate-400">
                      Authorization cycle review
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveNav('Leave Management')}
                    className="text-xs font-medium text-[#e4c698] hover:text-[#f2d9b3] cursor-pointer"
                  >
                    Review All
                  </button>
                </div>

                <div className="space-y-2.5 text-xs">
                  <div className="flex items-center justify-between rounded-xl border border-white/[0.06] bg-[#111b30] px-3.5 py-2.5">
                    <div>
                      <p className="font-medium text-white">Pending Approval</p>
                      <p className="text-[10px] text-slate-400">
                        Awaiting HR review
                      </p>
                    </div>
                    <span className="rounded-md border border-amber-500/30 bg-[#221f1c] px-2 py-0.5 text-xs font-semibold text-[#e4c698]">
                      {pendingLeaves}
                    </span>
                  </div>

                  <div className="flex items-center justify-between rounded-xl border border-white/[0.06] bg-[#111b30] px-3.5 py-2.5">
                    <span className="font-medium text-slate-200">
                      Approved (This Cycle)
                    </span>
                    <span className="font-semibold text-emerald-400">
                      {approvedLeaves}
                    </span>
                  </div>

                  <div className="flex items-center justify-between rounded-xl border border-white/[0.06] bg-[#111b30] px-3.5 py-2.5">
                    <span className="font-medium text-slate-200">
                      Rejected / Returned
                    </span>
                    <span className="font-semibold text-rose-400">2</span>
                  </div>
                </div>
              </div>

              <div className="rounded-xl border border-white/[0.07] bg-[#111b30] p-3.5 space-y-3">
                <div className="flex items-center justify-between text-[10px]">
                  <span className="font-semibold tracking-wider text-[#d4b483] uppercase">
                    Priority Queue Item
                  </span>
                  <span className="text-slate-400">Submitted 4h ago</span>
                </div>

                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-xs font-semibold text-white">
                      Chloe Martin
                    </p>
                    <p className="text-[11px] text-slate-400">
                      Personal Leave • 3 Days (Mar 24-26)
                    </p>
                  </div>
                  <span className="rounded border border-white/10 bg-[#172238] px-2 py-0.5 text-[10px] text-slate-300">
                    Station Logistics
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setActiveNav('Leave Management')}
                    className="rounded-lg border border-white/10 bg-[#0d1424] py-1.5 text-xs font-medium text-slate-300 hover:text-white cursor-pointer"
                  >
                    Review
                  </button>
                  <button
                    type="button"
                    onClick={handleQuickApprove}
                    disabled={priorityApproved}
                    className="rounded-lg border border-emerald-500/30 bg-emerald-950/60 py-1.5 text-xs font-medium text-emerald-400 hover:bg-emerald-950 disabled:opacity-60 cursor-pointer"
                  >
                    {priorityApproved ? 'Approved' : 'Quick Approve'}
                  </button>
                </div>
              </div>
            </section>
          </div>

          {/* Bottom Grid: Current Week Availability Matrix + Recent HR Activities */}
          <div className="grid grid-cols-1 gap-5 xl:grid-cols-[1.65fr_1fr]">
            {/* Current Week Availability Matrix */}
            <section className="rounded-2xl border border-white/[0.08] bg-[#0d1424]/95 p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-sm font-semibold text-white">
                    Current Week Availability Matrix
                  </h2>
                  <p className="text-xs text-slate-400">
                    Live duty status across operational shifts
                  </p>
                </div>
                <span className="rounded-lg border border-white/10 bg-[#111b30] px-3 py-1.5 font-mono text-[11px] text-slate-300">
                  Mar 17 - Mar 23, 2025
                </span>
              </div>

              <div className="overflow-x-auto">
                <div className="min-w-[600px] space-y-2">
                  <div className="grid grid-cols-[140px_repeat(7,minmax(0,1fr))] gap-1.5 px-1 text-[10px] font-semibold tracking-wider text-slate-400 uppercase">
                    <div>Personnel</div>
                    <div className="text-center">Mon 17</div>
                    <div className="text-center">Tue 18</div>
                    <div className="text-center">Wed 19</div>
                    <div className="text-center">Thu 20</div>
                    <div className="text-center">Fri 21</div>
                    <div className="text-center">Sat 22</div>
                    <div className="text-center">Sun 23</div>
                  </div>

                  {AVAILABILITY_MATRIX.map((row) => (
                    <div
                      key={row.name}
                      className="grid grid-cols-[140px_repeat(7,minmax(0,1fr))] items-center gap-1.5 rounded-xl border border-white/[0.05] bg-[#111b30]/60 px-2 py-2"
                    >
                      <div className="truncate text-xs font-medium text-white">
                        {row.name}{' '}
                        <span className="text-[10px] text-slate-500">
                          {row.dept}
                        </span>
                      </div>

                      {row.days.map((status, idx) => {
                        const cellClass =
                          status === 'Available'
                            ? 'border-emerald-500/30 bg-emerald-950/60 text-emerald-400'
                            : status === 'Standby'
                              ? 'border-sky-500/30 bg-sky-950/50 text-sky-300'
                              : status === 'On Leave'
                                ? 'border-amber-500/30 bg-[#221f1c] text-[#e4c698]'
                                : 'border-white/[0.06] bg-[#141c2f] text-slate-500';

                        return (
                          <span
                            key={`${row.name}-${idx}`}
                            className={`rounded-md border py-1 text-center text-[10px] font-medium ${cellClass}`}
                          >
                            {status}
                          </span>
                        );
                      })}
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-4 pt-1 text-[11px] text-slate-400">
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-emerald-400" />
                  Available (Active)
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-[#e4c698]" />
                  On Leave
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-sky-400" />
                  Standby Reserve
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-slate-600" />
                  Off Duty
                </span>
              </div>
            </section>

            {/* Recent HR Activities */}
            <section className="rounded-2xl border border-white/[0.08] bg-[#0d1424]/95 p-5 flex flex-col justify-between">
              <div>
                <div className="pb-4">
                  <h2 className="text-sm font-semibold text-white">
                    Recent HR Activities
                  </h2>
                  <p className="mt-0.5 flex items-center gap-1.5 text-[11px] text-slate-400">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                    Recent employee &amp; leave updates
                  </p>
                </div>

                <div className="space-y-4">
                  {activities.slice(0, 4).map((item) => {
                    const dotColor =
                      item.tone === 'emerald'
                        ? 'border-emerald-500/30 bg-emerald-950/60 text-emerald-400'
                        : item.tone === 'amber'
                          ? 'border-amber-500/30 bg-[#221f1c] text-[#e4c698]'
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

              <div className="mt-4 border-t border-white/[0.07] pt-3.5">
                <button
                  type="button"
                  onClick={() => setActiveNav('Reports & Analytics')}
                  className="text-xs font-medium text-[#e4c698] hover:text-[#f2d9b3] cursor-pointer"
                >
                  View HR Activity Log
                </button>
              </div>
            </section>
          </div>
        </main>
      </div>

      {/* Add Employee Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 px-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl border border-white/10 bg-[#0d1424] p-6 shadow-2xl">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-white">Add Employee</h2>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="text-xs text-slate-400 hover:text-white cursor-pointer"
              >
                Close
              </button>
            </div>

            <form onSubmit={handleAddEmployee} className="mt-4 space-y-3.5">
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-200">
                  Full Name
                </label>
                <input
                  type="text"
                  required
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="e.g. Maya Patel"
                  className="w-full rounded-xl border border-white/10 bg-[#090f1d] px-3.5 py-2 text-sm text-white focus:border-[#dfc090]/60 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-200">
                    Employee ID
                  </label>
                  <input
                    type="text"
                    value={newEmpId}
                    onChange={(e) => setNewEmpId(e.target.value)}
                    placeholder="EMP-5102"
                    className="w-full rounded-xl border border-white/10 bg-[#090f1d] px-3 py-2 text-xs text-white focus:border-[#dfc090]/60 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-200">
                    Department
                  </label>
                  <select
                    value={newDept}
                    onChange={(e) => setNewDept(e.target.value)}
                    className="w-full rounded-xl border border-white/10 bg-[#090f1d] px-3 py-2 text-xs text-white focus:border-[#dfc090]/60 focus:outline-none"
                  >
                    <option value="Operations">Operations</option>
                    <option value="Line Maintenance">Line Maintenance</option>
                    <option value="Cabin Services">Cabin Services</option>
                    <option value="Ground Handling">Ground Handling</option>
                    <option value="Station Logistics">Station Logistics</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-slate-200">
                  Position / Role
                </label>
                <input
                  type="text"
                  required
                  value={newRole}
                  onChange={(e) => setNewRole(e.target.value)}
                  placeholder="e.g. Shift Coordinator"
                  className="w-full rounded-xl border border-white/10 bg-[#090f1d] px-3.5 py-2 text-sm text-white focus:border-[#dfc090]/60 focus:outline-none"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="rounded-xl border border-white/10 bg-[#111b30] px-4 py-2 text-xs font-medium text-slate-300 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-[#dfc090] px-4 py-2 text-xs font-semibold text-[#0b1120] hover:bg-[#e8cca0] cursor-pointer"
                >
                  Save Employee
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
