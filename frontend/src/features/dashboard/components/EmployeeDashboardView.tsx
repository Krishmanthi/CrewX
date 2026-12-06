import { useState, type FormEvent } from 'react';
import type { User } from '../../../lib/api';

interface EmployeeDashboardViewProps {
  user: User | null;
  offlineNotice: string;
  signingOut: boolean;
  onSignOut: () => void;
}

interface ShiftItem {
  id: string;
  dateLabel: string;
  timeRange: string;
  shiftType: string;
  location: string;
  status: 'Confirmed' | 'Updated' | 'Standby';
}

interface LeaveFiling {
  id: string;
  title: string;
  range: string;
  manager: string;
  submitted: string;
  status: 'In Review' | 'Approved' | 'Rejected';
}

interface AvailabilityDay {
  day: string;
  date: string;
  status: 'OFF DUTY' | 'SCHEDULED' | 'AVAILABLE' | 'RESERVE';
}

const UPCOMING_SHIFTS: ShiftItem[] = [
  {
    id: '1',
    dateLabel: 'Tue, Mar 18',
    timeRange: '06:00 - 14:30',
    shiftType: 'Morning Shift',
    location: 'Terminal A (T-04) • Ramp Operations',
    status: 'Confirmed',
  },
  {
    id: '2',
    dateLabel: 'Wed, Mar 19',
    timeRange: '08:30 - 16:30',
    shiftType: 'Day Shift',
    location: 'Terminal A (T-04) • Baggage Handling',
    status: 'Confirmed',
  },
  {
    id: '3',
    dateLabel: 'Fri, Mar 21',
    timeRange: '13:00 - 21:00',
    shiftType: 'Evening Shift',
    location: 'Logistics Hub 2 • Cargo Dispatch',
    status: 'Updated',
  },
  {
    id: '4',
    dateLabel: 'Sat, Mar 22',
    timeRange: '07:00 - 15:00',
    shiftType: 'Standby Reserve',
    location: 'Station Standby Center • General Dispatch',
    status: 'Standby',
  },
];

const INITIAL_AVAILABILITY: AvailabilityDay[] = [
  { day: 'Mon', date: '17', status: 'OFF DUTY' },
  { day: 'Tue', date: '18', status: 'SCHEDULED' },
  { day: 'Wed', date: '19', status: 'SCHEDULED' },
  { day: 'Thu', date: '20', status: 'AVAILABLE' },
  { day: 'Fri', date: '21', status: 'SCHEDULED' },
  { day: 'Sat', date: '22', status: 'RESERVE' },
  { day: 'Sun', date: '23', status: 'OFF DUTY' },
];

const RECENT_NOTIFICATIONS = [
  {
    id: '1',
    title: 'New roster published for Cycle W46',
    detail: 'Operational schedules finalized',
    time: '2 hours ago',
    tone: 'emerald',
  },
  {
    id: '2',
    title: 'Shift reassignment notice',
    detail: 'Fri Mar 21 shift moved to Logistics Hub 2',
    time: 'Yesterday',
    tone: 'blue',
  },
  {
    id: '3',
    title: 'Leave request approved',
    detail: 'Feb 28 Annual Leave approved by Operations Manager',
    time: 'Mar 12',
    tone: 'gold',
  },
  {
    id: '4',
    title: 'Quarterly safety briefing verified',
    detail: 'Ramp operations clearance active through Q3',
    time: 'Mar 10',
    tone: 'slate',
  },
];

const EMPLOYEE_NAV_ITEMS = [
  { label: 'Dashboard' },
  { label: 'My Roster' },
  { label: 'My Availability' },
  { label: 'My Leave Requests' },
  { label: 'Notifications', badge: '2' },
  { label: 'My Profile' },
];

export function EmployeeDashboardView({
  user,
  offlineNotice,
  signingOut,
  onSignOut,
}: EmployeeDashboardViewProps) {
  const [activeNav, setActiveNav] = useState('Dashboard');
  const [searchQuery, setSearchQuery] = useState('');
  const [availability, setAvailability] =
    useState<AvailabilityDay[]>(INITIAL_AVAILABILITY);
  const [leaveFilings, setLeaveFilings] = useState<LeaveFiling[]>([
    {
      id: '1',
      title: 'Personal Leave • 3 Days',
      range: 'Mar 24 - Mar 26, 2025',
      manager: 'Manager: Marcus Vance',
      submitted: 'Sub. Mar 16',
      status: 'In Review',
    },
  ]);

  const [showLeaveModal, setShowLeaveModal] = useState(false);
  const [leaveType, setLeaveType] = useState('Annual Leave');
  const [leaveStart, setLeaveStart] = useState('');
  const [leaveEnd, setLeaveEnd] = useState('');
  const [leaveReason, setLeaveReason] = useState('');

  const displayName = user?.name || 'Alex Mercer';
  const firstName = displayName.split(/\s+/)[0] || displayName;
  const displayRole = user?.role || 'Operations Specialist';
  const displayInitials = displayName
    .split(/\s+/)
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const filteredShifts = UPCOMING_SHIFTS.filter((shift) => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return true;
    return (
      shift.dateLabel.toLowerCase().includes(q) ||
      shift.shiftType.toLowerCase().includes(q) ||
      shift.location.toLowerCase().includes(q) ||
      shift.status.toLowerCase().includes(q)
    );
  });

  function handleCycleAvailability(dayName: string) {
    const order: AvailabilityDay['status'][] = [
      'AVAILABLE',
      'OFF DUTY',
      'RESERVE',
      'SCHEDULED',
    ];
    setAvailability((prev) =>
      prev.map((item) => {
        if (item.day !== dayName) return item;
        const nextIndex = (order.indexOf(item.status) + 1) % order.length;
        return { ...item, status: order[nextIndex] };
      })
    );
  }

  function handleSubmitLeave(e: FormEvent) {
    e.preventDefault();
    if (!leaveStart || !leaveEnd) return;
    setLeaveFilings((prev) => [
      {
        id: String(Date.now()),
        title: `${leaveType}`,
        range: `${leaveStart} - ${leaveEnd}`,
        manager: 'Manager: Marcus Vance',
        submitted: 'Submitted just now',
        status: 'In Review',
      },
      ...prev,
    ]);
    setLeaveStart('');
    setLeaveEnd('');
    setLeaveReason('');
    setShowLeaveModal(false);
  }

  const latestLeave = leaveFilings[0];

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
                Employee Portal
              </p>
            </div>
          </div>

          <nav className="space-y-1">
            {EMPLOYEE_NAV_ITEMS.map((item) => {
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
        {/* Top Bar */}
        <header className="border-b border-white/[0.07] bg-[#090f1d]/90 px-6 py-3.5 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-xs text-slate-400">
            <span className="font-semibold text-white">CrewX</span>
            <span>/</span>
            <span className="hidden sm:inline">Employee Portal</span>
            <span className="hidden sm:inline">/</span>
            <span className="font-medium text-[#e4c698]">Dashboard</span>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="relative">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search shifts, roster, requests..."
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

          {/* Header & Actions */}
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-[10px] font-semibold tracking-[0.16em] text-[#d4b483] uppercase">
                Employee Self-Service Portal • EMP-4829
              </p>
              <h1 className="mt-1 text-2xl font-bold tracking-tight text-white">
                Welcome Back, {firstName}
              </h1>
              <p className="mt-0.5 text-xs text-slate-400">
                Overview of your upcoming shifts, weekly hours, and leave
                status.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => setShowLeaveModal(true)}
                className="rounded-xl bg-[#dfc090] px-4 py-2 text-xs font-semibold text-[#0b1120] hover:bg-[#e8cca0] transition cursor-pointer"
              >
                + Request Leave
              </button>
              <button
                type="button"
                onClick={() => setActiveNav('My Roster')}
                className="rounded-xl border border-white/10 bg-[#111b30] px-4 py-2 text-xs font-medium text-slate-200 hover:border-white/25 transition cursor-pointer"
              >
                View My Roster
              </button>
              <button
                type="button"
                onClick={() => setActiveNav('My Availability')}
                className="rounded-xl border border-white/10 bg-[#111b30] px-4 py-2 text-xs font-medium text-slate-200 hover:border-white/25 transition cursor-pointer"
              >
                Update Availability
              </button>
            </div>
          </div>

          {/* 4 KPI Cards */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <div className="rounded-2xl border border-white/[0.08] bg-[#0d1424]/95 p-5 flex flex-col justify-between gap-3">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-semibold tracking-[0.14em] text-slate-400 uppercase">
                  Next Shift
                </span>
                <span className="rounded-lg border border-white/10 bg-[#131c31] px-2 py-1 text-[10px] text-slate-300">
                  06:00 - 14:30
                </span>
              </div>
              <p className="text-2xl font-bold text-white">Tue, Mar 18</p>
              <p className="text-[11px] text-emerald-400">
                • Terminal A (T-04) • Ramp Operations
              </p>
            </div>

            <div className="rounded-2xl border border-white/[0.08] bg-[#0d1424]/95 p-5 flex flex-col justify-between gap-3">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-semibold tracking-[0.14em] text-slate-400 uppercase">
                  Scheduled This Week
                </span>
                <span className="text-[11px] font-semibold text-emerald-400">
                  85% Goal
                </span>
              </div>
              <p className="text-2xl font-bold text-white">
                34.0h{' '}
                <span className="text-xs font-normal text-slate-400">
                  / 40.0h Target
                </span>
              </p>
              <div className="h-1.5 w-full rounded-full bg-[#131c31] overflow-hidden">
                <div className="h-full w-[85%] rounded-full bg-emerald-400" />
              </div>
            </div>

            <div className="rounded-2xl border border-white/[0.08] bg-[#0d1424]/95 p-5 flex flex-col justify-between gap-3">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-semibold tracking-[0.14em] text-slate-400 uppercase">
                  Pending Leave Filings
                </span>
                <span className="h-2 w-2 rounded-full bg-[#e4c698]" />
              </div>
              <p className="text-2xl font-bold text-white">
                {leaveFilings.length}{' '}
                {leaveFilings.length === 1 ? 'Request' : 'Requests'}
              </p>
              <p className="text-[11px] text-[#e4c698]">
                Awaiting Manager Review • Sub. Mar 16
              </p>
            </div>

            <div className="rounded-2xl border border-white/[0.08] bg-[#0d1424]/95 p-5 flex flex-col justify-between gap-3">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-semibold tracking-[0.14em] text-slate-400 uppercase">
                  Available Leave Balance
                </span>
                <span className="text-[10px] text-slate-400">Annual</span>
              </div>
              <p className="text-2xl font-bold text-white">14 Days</p>
              <p className="text-[11px] text-slate-400">
                11 Annual • 3 Personal
              </p>
            </div>
          </div>

          {/* Main 2-Column Content */}
          <div className="grid grid-cols-1 gap-5 xl:grid-cols-[1.65fr_1fr]">
            {/* Left Column: Upcoming Shifts + Current Week Availability */}
            <div className="space-y-5">
              {/* Upcoming Shifts */}
              <section className="rounded-2xl border border-white/[0.08] bg-[#0d1424]/95 p-5">
                <div className="flex items-center justify-between pb-4">
                  <div>
                    <h2 className="text-xs font-semibold tracking-wider text-white uppercase">
                      Upcoming Shifts
                    </h2>
                    <p className="mt-0.5 text-xs text-slate-400">
                      Your next 4 scheduled roster assignments
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveNav('My Roster')}
                    className="text-xs font-medium text-[#e4c698] hover:text-[#f2d9b3] cursor-pointer"
                  >
                    View Full Roster
                  </button>
                </div>

                <div className="space-y-2.5">
                  {filteredShifts.map((shift) => {
                    const accentBorder =
                      shift.status === 'Confirmed'
                        ? 'border-l-emerald-400'
                        : shift.status === 'Updated'
                          ? 'border-l-sky-400'
                          : 'border-l-slate-500';

                    const badgeStyle =
                      shift.status === 'Confirmed'
                        ? 'border-emerald-500/30 bg-emerald-950/60 text-emerald-400'
                        : shift.status === 'Updated'
                          ? 'border-sky-500/30 bg-sky-950/60 text-sky-300'
                          : 'border-white/10 bg-[#141c2f] text-slate-300';

                    return (
                      <div
                        key={shift.id}
                        className={`flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/[0.06] border-l-2 ${accentBorder} bg-[#111b30]/80 px-4 py-3`}
                      >
                        <div className="space-y-0.5">
                          <div className="flex flex-wrap items-center gap-2 text-xs">
                            <span className="font-semibold text-white">
                              {shift.dateLabel}
                            </span>
                            <span className="text-slate-500">•</span>
                            <span
                              className={`font-mono text-[11px] ${
                                shift.status === 'Updated'
                                  ? 'text-sky-300'
                                  : 'text-emerald-400'
                              }`}
                            >
                              {shift.timeRange}
                            </span>
                            <span className="text-slate-500">•</span>
                            <span className="text-slate-300">
                              {shift.shiftType}
                            </span>
                          </div>
                          <p className="text-[11px] text-slate-400">
                            {shift.location}
                          </p>
                        </div>

                        <span
                          className={`rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${badgeStyle}`}
                        >
                          • {shift.status}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </section>

              {/* Current Week Availability */}
              <section className="rounded-2xl border border-white/[0.08] bg-[#0d1424]/95 p-5">
                <div className="flex items-center justify-between pb-4">
                  <div>
                    <h2 className="text-xs font-semibold tracking-wider text-white uppercase">
                      Current Week Availability
                    </h2>
                    <p className="mt-0.5 text-xs text-slate-400">
                      Cycle W45 • Mon 17 - Sun 23 Mar 2025 (click a day to
                      toggle)
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveNav('My Availability')}
                    className="text-xs font-medium text-[#e4c698] hover:text-[#f2d9b3] cursor-pointer"
                  >
                    Manage Availability
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-7">
                  {availability.map((item) => {
                    const pillClass =
                      item.status === 'SCHEDULED'
                        ? 'border-emerald-500/30 bg-emerald-950/60 text-emerald-400'
                        : item.status === 'AVAILABLE'
                          ? 'border-sky-500/30 bg-sky-950/60 text-sky-300'
                          : item.status === 'RESERVE'
                            ? 'border-indigo-400/30 bg-indigo-950/60 text-indigo-300'
                            : 'border-white/10 bg-[#141c2f] text-slate-400';

                    return (
                      <button
                        key={item.day}
                        type="button"
                        onClick={() => handleCycleAvailability(item.day)}
                        className="rounded-xl border border-white/[0.07] bg-[#111b30]/80 p-2.5 text-center hover:border-[#dfc090]/40 transition cursor-pointer"
                      >
                        <p className="text-[11px] font-medium text-slate-300">
                          {item.day} {item.date}
                        </p>
                        <span
                          className={`mt-2 inline-block w-full rounded-md border px-1 py-1 text-[9px] font-semibold tracking-wide ${pillClass}`}
                        >
                          {item.status}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </section>
            </div>

            {/* Right Column: Leave Requests + Recent Activity */}
            <div className="space-y-5">
              {/* Leave Requests */}
              <section className="rounded-2xl border border-white/[0.08] bg-[#0d1424]/95 p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-xs font-semibold tracking-wider text-white uppercase">
                    Leave Requests
                  </h2>
                  <button
                    type="button"
                    onClick={() => setActiveNav('My Leave Requests')}
                    className="text-xs font-medium text-[#e4c698] hover:text-[#f2d9b3] cursor-pointer"
                  >
                    View All
                  </button>
                </div>

                <div className="grid grid-cols-3 gap-2.5 text-center">
                  <div className="rounded-xl border border-white/[0.06] bg-[#111b30] p-3">
                    <p className="text-lg font-bold text-[#e4c698]">
                      {leaveFilings.length}
                    </p>
                    <p className="text-[10px] text-slate-400">Pending</p>
                  </div>
                  <div className="rounded-xl border border-white/[0.06] bg-[#111b30] p-3">
                    <p className="text-lg font-bold text-emerald-400">4</p>
                    <p className="text-[10px] text-slate-400">Approved</p>
                  </div>
                  <div className="rounded-xl border border-white/[0.06] bg-[#111b30] p-3">
                    <p className="text-lg font-bold text-rose-400">1</p>
                    <p className="text-[10px] text-slate-400">Rejected</p>
                  </div>
                </div>

                {latestLeave && (
                  <div className="rounded-xl border border-amber-500/25 bg-[#161926] p-3.5 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-xs font-semibold text-white">
                        {latestLeave.title}
                      </p>
                      <span className="rounded border border-amber-500/30 bg-[#221f1c] px-2 py-0.5 text-[10px] font-medium text-[#e4c698]">
                        {latestLeave.status}
                      </span>
                    </div>
                    <p className="font-mono text-[11px] text-slate-300">
                      {latestLeave.range}
                    </p>
                    <div className="flex items-center justify-between text-[10px] text-slate-400">
                      <span>{latestLeave.manager}</span>
                      <span>{latestLeave.submitted}</span>
                    </div>
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => setShowLeaveModal(true)}
                  className="w-full rounded-xl border border-white/10 bg-[#111b30] py-2.5 text-xs font-medium text-slate-200 hover:border-[#dfc090]/40 hover:text-white transition cursor-pointer"
                >
                  + New Leave Filing
                </button>
              </section>

              {/* Recent Activity */}
              <section className="rounded-2xl border border-white/[0.08] bg-[#0d1424]/95 p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-xs font-semibold tracking-wider text-white uppercase">
                    Recent Activity
                  </h2>
                  <button
                    type="button"
                    onClick={() => setActiveNav('Notifications')}
                    className="text-xs font-medium text-[#e4c698] hover:text-[#f2d9b3] cursor-pointer"
                  >
                    Notifications
                  </button>
                </div>

                <div className="space-y-3.5">
                  {RECENT_NOTIFICATIONS.map((item) => {
                    const dotColor =
                      item.tone === 'emerald'
                        ? 'bg-emerald-400'
                        : item.tone === 'blue'
                          ? 'bg-sky-400'
                          : item.tone === 'gold'
                            ? 'bg-[#e4c698]'
                            : 'bg-slate-500';

                    return (
                      <div key={item.id} className="flex items-start gap-2.5">
                        <span
                          className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${dotColor}`}
                        />
                        <div className="min-w-0">
                          <p className="text-xs font-medium text-white">
                            {item.title}
                          </p>
                          <p className="text-[11px] text-slate-400">
                            {item.detail}
                          </p>
                          <p className="mt-0.5 text-[10px] text-slate-500">
                            {item.time}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>
            </div>
          </div>
        </main>
      </div>

      {/* Request Leave Modal */}
      {showLeaveModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 px-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl border border-white/10 bg-[#0d1424] p-6 shadow-2xl">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-white">Request Leave</h2>
              <button
                type="button"
                onClick={() => setShowLeaveModal(false)}
                className="text-xs text-slate-400 hover:text-white cursor-pointer"
              >
                Close
              </button>
            </div>

            <form onSubmit={handleSubmitLeave} className="mt-4 space-y-3.5">
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-200">
                  Leave Type
                </label>
                <select
                  value={leaveType}
                  onChange={(e) => setLeaveType(e.target.value)}
                  className="w-full rounded-xl border border-white/10 bg-[#090f1d] px-3.5 py-2 text-sm text-white focus:border-[#dfc090]/60 focus:outline-none"
                >
                  <option value="Annual Leave">Annual Leave</option>
                  <option value="Personal Leave">Personal Leave</option>
                  <option value="Sick Leave">Sick Leave</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-200">
                    Start Date
                  </label>
                  <input
                    type="date"
                    required
                    value={leaveStart}
                    onChange={(e) => setLeaveStart(e.target.value)}
                    className="w-full rounded-xl border border-white/10 bg-[#090f1d] px-3 py-2 text-xs text-white focus:border-[#dfc090]/60 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-200">
                    End Date
                  </label>
                  <input
                    type="date"
                    required
                    value={leaveEnd}
                    onChange={(e) => setLeaveEnd(e.target.value)}
                    className="w-full rounded-xl border border-white/10 bg-[#090f1d] px-3 py-2 text-xs text-white focus:border-[#dfc090]/60 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-slate-200">
                  Reason
                </label>
                <textarea
                  rows={3}
                  value={leaveReason}
                  onChange={(e) => setLeaveReason(e.target.value)}
                  placeholder="Optional note for your manager..."
                  className="w-full rounded-xl border border-white/10 bg-[#090f1d] px-3.5 py-2 text-xs text-white focus:border-[#dfc090]/60 focus:outline-none"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowLeaveModal(false)}
                  className="rounded-xl border border-white/10 bg-[#111b30] px-4 py-2 text-xs font-medium text-slate-300 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-[#dfc090] px-4 py-2 text-xs font-semibold text-[#0b1120] hover:bg-[#e8cca0] cursor-pointer"
                >
                  Submit Request
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
