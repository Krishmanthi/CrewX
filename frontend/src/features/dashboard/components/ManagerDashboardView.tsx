import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  DashboardLayout,
  type NavSection,
} from '../../../components/layout/DashboardLayout';
import { ROUTES } from '../../../constants/routes';
import type { User } from '../../../types/auth';

interface ManagerDashboardViewProps {
  user: User | null;
  offlineNotice: string;
  signingOut: boolean;
  onSignOut: () => void;
}

interface TeamShiftRow {
  initials: string;
  name: string;
  roleTitle: string;
  shiftPattern: string;
  hours: string;
  status: 'Confirmed' | 'Conflict' | 'Standby' | 'On Leave';
  note?: string;
}

interface TeamLeaveItem {
  id: string;
  employeeName: string;
  type: string;
  dates: string;
  reason: string;
  status: 'Pending' | 'Approved' | 'Rejected';
}

interface ManagerActivity {
  id: string;
  title: string;
  time: string;
  description: string;
  tone: 'emerald' | 'amber' | 'rose' | 'indigo';
}

const INITIAL_TEAM_SHIFTS: TeamShiftRow[] = [
  {
    initials: 'SJ',
    name: 'Sarah Jenkins',
    roleTitle: 'Ops Lead',
    shiftPattern: 'Morning (06:00 - 14:30) • Mon-Fri',
    hours: '40h / 40h',
    status: 'Confirmed',
  },
  {
    initials: 'DK',
    name: 'David Kim',
    roleTitle: 'Lead Tech',
    shiftPattern: 'Day (08:30 - 16:30) • Tue-Sat',
    hours: '40h / 40h',
    status: 'Conflict',
    note: 'Overlaps Fri training block',
  },
  {
    initials: 'MP',
    name: 'Maya Patel',
    roleTitle: 'Coordinator',
    shiftPattern: 'Evening (13:00 - 21:00) • Mon-Fri',
    hours: '40h / 40h',
    status: 'Confirmed',
  },
  {
    initials: 'AR',
    name: 'Alex Rivera',
    roleTitle: 'Crew Specialist',
    shiftPattern: 'Standby Reserve • Wed-Sun',
    hours: '32h / 40h',
    status: 'Standby',
  },
  {
    initials: 'ER',
    name: 'Elena Rostova',
    roleTitle: 'Shift Supervisor',
    shiftPattern: 'Approved Leave • Mon-Fri',
    hours: '0h / 40h',
    status: 'On Leave',
  },
];

const INITIAL_LEAVE_QUEUE: TeamLeaveItem[] = [
  {
    id: 'lv-1',
    employeeName: 'Alex Rivera',
    type: 'Annual Leave',
    dates: 'Mar 24 - Mar 26, 2025',
    reason: 'Family travel',
    status: 'Pending',
  },
  {
    id: 'lv-2',
    employeeName: 'Maya Patel',
    type: 'Personal Leave',
    dates: 'Mar 28, 2025',
    reason: 'Medical appointment',
    status: 'Pending',
  },
];

const INITIAL_ACTIVITIES: ManagerActivity[] = [
  {
    id: '1',
    title: 'Draft roster generated for Cycle W46',
    time: '18 mins ago',
    description:
      'Operations department schedule drafted with 23 of 24 shifts covered.',
    tone: 'indigo',
  },
  {
    id: '2',
    title: 'Scheduling conflict flagged',
    time: '45 mins ago',
    description: 'David Kim has an overlapping shift block on Fri, Mar 21.',
    tone: 'amber',
  },
  {
    id: '3',
    title: 'Cycle W45 roster published',
    time: 'Yesterday',
    description: 'Published final schedule to 24 Operations team members.',
    tone: 'emerald',
  },
];

const NAV_SECTIONS: NavSection[] = [
  {
    title: 'Core Operations',
    items: [
      { label: 'Dashboard' },
      { label: 'Smart Scheduling' },
      { label: 'Team Roster' },
      { label: 'Leave Approvals' },
      { label: 'Team Availability' },
    ],
  },
  {
    title: 'Governance & Insights',
    items: [
      { label: 'Notifications', badge: '3' },
      { label: 'Coverage Reports' },
      { label: 'My Profile' },
    ],
  },
];

export function ManagerDashboardView({
  user,
  offlineNotice,
  signingOut,
  onSignOut,
}: ManagerDashboardViewProps) {
  const [activeNav, setActiveNav] = useState('Dashboard');
  const [searchQuery, setSearchQuery] = useState('');
  const [shifts, setShifts] = useState<TeamShiftRow[]>(INITIAL_TEAM_SHIFTS);
  const [leaveQueue, setLeaveQueue] =
    useState<TeamLeaveItem[]>(INITIAL_LEAVE_QUEUE);
  const [activities, setActivities] =
    useState<ManagerActivity[]>(INITIAL_ACTIVITIES);
  const [rosterStatus, setRosterStatus] = useState<'Draft' | 'Published'>(
    'Draft'
  );

  const [showGenerateModal, setShowGenerateModal] = useState(false);
  const [genDept, setGenDept] = useState('Operations');
  const [genCycle, setGenCycle] = useState('2025-W46');
  const [genMinStaff, setGenMinStaff] = useState('4');

  const navigate = useNavigate();
  const displayName = user?.name || 'Sarah Jenkins';
  const displayRole = user?.role || 'Manager';

  function handleSelectNav(label: string) {
    if (label === 'Leave Approvals') {
      navigate(ROUTES.LEAVE);
      return;
    }
    if (label === 'Team Availability') {
      navigate(ROUTES.AVAILABILITY);
      return;
    }
    if (label === 'Smart Scheduling' || label === 'Team Roster') {
      navigate(ROUTES.SCHEDULING);
      return;
    }
    if (label === 'Notifications') {
      navigate(ROUTES.NOTIFICATIONS);
      return;
    }
    if (label === 'Coverage Reports') {
      navigate(ROUTES.REPORTS);
      return;
    }
    if (label === 'My Profile') {
      navigate(ROUTES.PROFILE);
      return;
    }
    setActiveNav(label);
  }

  const filteredShifts = shifts.filter((row) => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return true;
    return (
      row.name.toLowerCase().includes(q) ||
      row.roleTitle.toLowerCase().includes(q) ||
      row.shiftPattern.toLowerCase().includes(q) ||
      row.status.toLowerCase().includes(q)
    );
  });

  const conflictCount = shifts.filter((s) => s.status === 'Conflict').length;
  const pendingLeaveCount = leaveQueue.filter(
    (l) => l.status === 'Pending'
  ).length;

  function handleResolveConflict(name: string) {
    setShifts((prev) =>
      prev.map((row) =>
        row.name === name
          ? {
              ...row,
              status: 'Confirmed',
              note: undefined,
            }
          : row
      )
    );
    setActivities((prev) => [
      {
        id: String(Date.now()),
        title: 'Scheduling conflict resolved',
        time: 'Just now',
        description: `${name}'s overlapping assignment adjusted by ${displayName}.`,
        tone: 'emerald',
      },
      ...prev,
    ]);
  }

  function handleReviewLeave(id: string, decision: 'Approved' | 'Rejected') {
    const target = leaveQueue.find((l) => l.id === id);
    if (!target) return;
    setLeaveQueue((prev) =>
      prev.map((l) => (l.id === id ? { ...l, status: decision } : l))
    );
    setActivities((prev) => [
      {
        id: String(Date.now()),
        title: `Leave request ${decision.toLowerCase()}`,
        time: 'Just now',
        description: `${target.employeeName} (${target.dates}) marked ${decision} by ${displayName}.`,
        tone: decision === 'Approved' ? 'emerald' : 'rose',
      },
      ...prev,
    ]);
  }

  function handleGenerateRoster(e: FormEvent) {
    e.preventDefault();
    setRosterStatus('Draft');
    setActivities((prev) => [
      {
        id: String(Date.now()),
        title: `Proposed roster generated (${genCycle})`,
        time: 'Just now',
        description: `Generated draft schedule for ${genDept} (${genMinStaff} staff/shift minimum).`,
        tone: 'indigo',
      },
      ...prev,
    ]);
    setShowGenerateModal(false);
  }

  function handlePublishRoster() {
    setRosterStatus('Published');
    setActivities((prev) => [
      {
        id: String(Date.now()),
        title: 'Team roster published',
        time: 'Just now',
        description: `${genDept} schedule (${genCycle}) published to team members.`,
        tone: 'emerald',
      },
      ...prev,
    ]);
  }

  return (
    <DashboardLayout
      portalLabel="Manager Portal"
      breadcrumbSection="Department Operations"
      breadcrumbPage="Manager Dashboard"
      navSections={NAV_SECTIONS}
      activeNav={activeNav}
      onSelectNav={handleSelectNav}
      searchPlaceholder="Search team, shifts, conflicts..."
      searchQuery={searchQuery}
      onSearchChange={setSearchQuery}
      displayName={displayName}
      displayRole={displayRole}
      offlineNotice={offlineNotice}
      signingOut={signingOut}
      onSignOut={onSignOut}
    >
      {/* Header & Quick Actions */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[10px] font-semibold tracking-[0.16em] text-[#d4b483] uppercase">
            Department Operations • Scheduling &amp; Approvals
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-white">
            Manager Dashboard
          </h1>
          <p className="mt-0.5 text-xs text-slate-400">
            Team roster coverage, conflict resolution, and pending leave
            approvals.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handlePublishRoster}
            disabled={rosterStatus === 'Published' || conflictCount > 0}
            className="rounded-xl border border-emerald-500/30 bg-emerald-950/50 px-4 py-2 text-xs font-medium text-emerald-400 hover:bg-emerald-950 disabled:opacity-50 transition cursor-pointer"
          >
            {rosterStatus === 'Published'
              ? 'Roster Published'
              : 'Publish Roster'}
          </button>
          <button
            type="button"
            onClick={() => setShowGenerateModal(true)}
            className="rounded-xl bg-[#dfc090] px-4 py-2 text-xs font-semibold text-[#0b1120] hover:bg-[#e8cca0] transition cursor-pointer"
          >
            + Generate Roster
          </button>
        </div>
      </div>

      {/* 4 KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-2xl border border-white/[0.08] bg-[#0d1424]/95 p-5 space-y-2.5">
          <span className="text-[10px] font-semibold tracking-[0.14em] text-slate-400 uppercase">
            Department Team
          </span>
          <p className="text-3xl font-bold text-white">24</p>
          <p className="text-[11px] text-slate-400">
            Operations Department • 3 Teams
          </p>
        </div>

        <div className="rounded-2xl border border-white/[0.08] bg-[#0d1424]/95 p-5 space-y-2.5">
          <span className="text-[10px] font-semibold tracking-[0.14em] text-slate-400 uppercase">
            Roster Coverage
          </span>
          <p className="text-3xl font-bold text-emerald-400">96.2%</p>
          <p className="text-[11px] text-slate-400">
            Status: <strong className="text-white">{rosterStatus}</strong>
          </p>
        </div>

        <div className="rounded-2xl border border-white/[0.08] bg-[#0d1424]/95 p-5 space-y-2.5">
          <span className="text-[10px] font-semibold tracking-[0.14em] text-slate-400 uppercase">
            Scheduling Conflicts
          </span>
          <p
            className={`text-3xl font-bold ${
              conflictCount > 0 ? 'text-amber-300' : 'text-emerald-400'
            }`}
          >
            {conflictCount}
          </p>
          <p className="text-[11px] text-slate-400">
            {conflictCount > 0
              ? 'Resolve before publishing'
              : 'All shifts conflict-free'}
          </p>
        </div>

        <div className="rounded-2xl border border-white/[0.08] bg-[#0d1424]/95 p-5 space-y-2.5">
          <span className="text-[10px] font-semibold tracking-[0.14em] text-slate-400 uppercase">
            Pending Leave Queue
          </span>
          <p className="text-3xl font-bold text-[#e4c698]">
            {pendingLeaveCount}
          </p>
          <p className="text-[11px] text-slate-400">
            Awaiting manager decision
          </p>
        </div>
      </div>

      {/* Main 2-Column Content */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-[1.65fr_1fr]">
        {/* Left: Team Roster & Conflicts */}
        <section className="rounded-2xl border border-white/[0.08] bg-[#0d1424]/95 p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-sm font-semibold text-white">
                Team Schedule &amp; Conflict Review ({genCycle})
              </h2>
              <p className="text-xs text-slate-400">
                Review generated assignments and resolve overlapping constraints
              </p>
            </div>
            <span
              className={`rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${
                rosterStatus === 'Published'
                  ? 'border-emerald-500/30 bg-emerald-950/60 text-emerald-400'
                  : 'border-amber-500/30 bg-[#221f1c] text-[#e4c698]'
              }`}
            >
              {rosterStatus}
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-y border-white/[0.07] text-[10px] font-semibold tracking-wider text-slate-400 uppercase">
                  <th className="py-2.5 pr-3">Crew Member</th>
                  <th className="py-2.5 px-3">Assigned Pattern</th>
                  <th className="py-2.5 px-3">Hours</th>
                  <th className="py-2.5 pl-3 text-right">Status / Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.05]">
                {filteredShifts.map((row) => {
                  const badgeClass =
                    row.status === 'Confirmed'
                      ? 'border-emerald-500/30 bg-emerald-950/60 text-emerald-400'
                      : row.status === 'Conflict'
                        ? 'border-rose-500/30 bg-rose-950/60 text-rose-300'
                        : row.status === 'Standby'
                          ? 'border-amber-500/30 bg-[#221f1c] text-[#e4c698]'
                          : 'border-white/10 bg-[#141c2f] text-slate-400';

                  return (
                    <tr key={row.name} className="hover:bg-white/[0.02]">
                      <td className="py-3 pr-3">
                        <div className="flex items-center gap-2.5">
                          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-white/10 bg-[#182238] text-[11px] font-semibold text-[#e4c698]">
                            {row.initials}
                          </div>
                          <div>
                            <p className="font-medium text-white whitespace-nowrap">
                              {row.name}
                            </p>
                            <p className="text-[10px] text-slate-400">
                              {row.roleTitle}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-3 text-slate-300">
                        <p className="whitespace-nowrap">{row.shiftPattern}</p>
                        {row.note && (
                          <p className="text-[10px] text-rose-300">
                            {row.note}
                          </p>
                        )}
                      </td>
                      <td className="py-3 px-3 font-mono text-[11px] text-slate-400 whitespace-nowrap">
                        {row.hours}
                      </td>
                      <td className="py-3 pl-3 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-2">
                          <span
                            className={`rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${badgeClass}`}
                          >
                            {row.status}
                          </span>
                          {row.status === 'Conflict' && (
                            <button
                              type="button"
                              onClick={() => handleResolveConflict(row.name)}
                              className="rounded-lg border border-[#dfc090]/40 bg-[#dfc090]/10 px-2 py-1 text-[10px] font-semibold text-[#e4c698] hover:bg-[#dfc090]/20 cursor-pointer"
                            >
                              Resolve
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>

        {/* Right: Leave Approvals & Recent Activity */}
        <div className="space-y-5">
          <section className="rounded-2xl border border-white/[0.08] bg-[#0d1424]/95 p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-white">
                Team Leave Approvals
              </h2>
              <span className="text-xs text-[#e4c698]">
                {pendingLeaveCount} Pending
              </span>
            </div>

            <div className="space-y-3">
              {leaveQueue.map((item) => (
                <div
                  key={item.id}
                  className="rounded-xl border border-white/[0.07] bg-[#111b30] p-3.5 space-y-2.5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-xs font-semibold text-white">
                        {item.employeeName}
                      </p>
                      <p className="text-[11px] text-slate-400">
                        {item.type} • {item.dates}
                      </p>
                    </div>
                    <span
                      className={`rounded border px-2 py-0.5 text-[10px] font-medium ${
                        item.status === 'Approved'
                          ? 'border-emerald-500/30 bg-emerald-950/60 text-emerald-400'
                          : item.status === 'Rejected'
                            ? 'border-rose-500/30 bg-rose-950/60 text-rose-300'
                            : 'border-amber-500/30 bg-[#221f1c] text-[#e4c698]'
                      }`}
                    >
                      {item.status}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-400">
                    Reason: {item.reason}
                  </p>
                  {item.status === 'Pending' && (
                    <div className="grid grid-cols-2 gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => handleReviewLeave(item.id, 'Rejected')}
                        className="rounded-lg border border-rose-500/30 bg-rose-950/40 py-1.5 text-xs font-medium text-rose-300 hover:bg-rose-950/70 cursor-pointer"
                      >
                        Reject
                      </button>
                      <button
                        type="button"
                        onClick={() => handleReviewLeave(item.id, 'Approved')}
                        className="rounded-lg border border-emerald-500/30 bg-emerald-950/60 py-1.5 text-xs font-medium text-emerald-400 hover:bg-emerald-950 cursor-pointer"
                      >
                        Approve
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </section>

          <section className="rounded-2xl border border-white/[0.08] bg-[#0d1424]/95 p-5 space-y-4">
            <h2 className="text-sm font-semibold text-white">
              Scheduling Activity
            </h2>
            <div className="space-y-3.5">
              {activities.slice(0, 4).map((item) => {
                const dotClass =
                  item.tone === 'emerald'
                    ? 'bg-emerald-400'
                    : item.tone === 'amber'
                      ? 'bg-[#e4c698]'
                      : item.tone === 'rose'
                        ? 'bg-rose-400'
                        : 'bg-indigo-400';

                return (
                  <div key={item.id} className="flex items-start gap-2.5">
                    <span
                      className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${dotClass}`}
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-xs font-medium text-white">
                          {item.title}
                        </p>
                        <span className="text-[10px] text-slate-500 whitespace-nowrap">
                          {item.time}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-400">
                        {item.description}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        </div>
      </div>

      {/* Generate Roster Modal */}
      {showGenerateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 px-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl border border-white/10 bg-[#0d1424] p-6 shadow-2xl">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-white">
                Generate Team Roster
              </h2>
              <button
                type="button"
                onClick={() => setShowGenerateModal(false)}
                className="text-xs text-slate-400 hover:text-white cursor-pointer"
              >
                Close
              </button>
            </div>
            <form onSubmit={handleGenerateRoster} className="mt-4 space-y-3.5">
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-200">
                  Department
                </label>
                <select
                  value={genDept}
                  onChange={(e) => setGenDept(e.target.value)}
                  className="w-full rounded-xl border border-white/10 bg-[#090f1d] px-3.5 py-2 text-sm text-white focus:border-[#dfc090]/60 focus:outline-none"
                >
                  <option value="Operations">Operations</option>
                  <option value="Line Maintenance">Line Maintenance</option>
                  <option value="Station Logistics">Station Logistics</option>
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-200">
                    Schedule Cycle
                  </label>
                  <input
                    type="text"
                    value={genCycle}
                    onChange={(e) => setGenCycle(e.target.value)}
                    className="w-full rounded-xl border border-white/10 bg-[#090f1d] px-3 py-2 text-xs text-white focus:border-[#dfc090]/60 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-200">
                    Min Staff / Shift
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={20}
                    value={genMinStaff}
                    onChange={(e) => setGenMinStaff(e.target.value)}
                    className="w-full rounded-xl border border-white/10 bg-[#090f1d] px-3 py-2 text-xs text-white focus:border-[#dfc090]/60 focus:outline-none"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowGenerateModal(false)}
                  className="rounded-xl border border-white/10 bg-[#111b30] px-4 py-2 text-xs font-medium text-slate-300 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-[#dfc090] px-4 py-2 text-xs font-semibold text-[#0b1120] hover:bg-[#e8cca0] cursor-pointer"
                >
                  Run Smart Generator
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
