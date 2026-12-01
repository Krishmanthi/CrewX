import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ROUTES } from '../../../constants/routes';

type RosterFilter = 'all' | 'active' | 'standby';

interface RosterEntry {
  initials: string;
  name: string;
  role: string;
  department: string;
  category: 'active' | 'standby';
  shiftLabel: string;
  spanClass: string;
  barTone: 'indigo' | 'amber' | 'emerald';
  hours: string;
  status: string;
  statusTone: 'emerald' | 'amber' | 'slate';
}

const ROSTER_ENTRIES: RosterEntry[] = [
  {
    initials: 'SJ',
    name: 'Sarah Jenkins',
    role: 'Ops Lead',
    department: 'Operations • Unit A',
    category: 'active',
    shiftLabel: 'D1 Primary Shift (Mon–Thu)',
    spanClass: 'col-span-3',
    barTone: 'indigo',
    hours: '40h / 40h',
    status: 'On Duty',
    statusTone: 'emerald',
  },
  {
    initials: 'DK',
    name: 'David Kim',
    role: 'Specialist',
    department: 'Technical Services',
    category: 'standby',
    shiftLabel: 'Standby Coverage (Tue–Thu)',
    spanClass: 'col-span-3 col-start-2',
    barTone: 'amber',
    hours: '36h / 40h',
    status: 'Standby',
    statusTone: 'amber',
  },
  {
    initials: 'MP',
    name: 'Maya Patel',
    role: 'Coordinator',
    department: 'Regional Dispatch',
    category: 'active',
    shiftLabel: 'Regional Dispatch (Wed–Fri)',
    spanClass: 'col-span-3 col-start-3',
    barTone: 'emerald',
    hours: '40h / 40h',
    status: 'On Duty',
    statusTone: 'emerald',
  },
  {
    initials: 'AR',
    name: 'Alex Rivera',
    role: 'Crew Member',
    department: 'Field Support',
    category: 'standby',
    shiftLabel: 'Morning Rotation (Mon–Wed)',
    spanClass: 'col-span-2',
    barTone: 'indigo',
    hours: '32h / 40h',
    status: 'Leave Fri',
    statusTone: 'slate',
  },
];

export function LandingPage() {
  const navigate = useNavigate();
  const [filter, setFilter] = useState<RosterFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const onSignIn = () => navigate(ROUTES.LOGIN);
  const onForgotPassword = () => navigate(ROUTES.FORGOT_PASSWORD);

  const filteredRoster = ROSTER_ENTRIES.filter((entry) => {
    const matchesFilter = filter === 'all' || entry.category === filter;
    const q = searchQuery.trim().toLowerCase();
    const matchesSearch =
      !q ||
      entry.name.toLowerCase().includes(q) ||
      entry.role.toLowerCase().includes(q) ||
      entry.department.toLowerCase().includes(q);
    return matchesFilter && matchesSearch;
  });

  return (
    <div className="min-h-screen bg-[#070b14] text-slate-100 selection:bg-[#dfc090]/30 selection:text-[#f5dfc0]">
      {/* Sticky Top Navbar */}
      <header className="sticky top-0 z-40 border-b border-white/[0.07] bg-[#070b14]/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-6 py-3.5">
          <a href="#overview" className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 bg-[#131c31]">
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
            <span className="text-base font-bold tracking-tight text-white">
              CrewX
            </span>
            <span className="hidden sm:inline-block rounded border border-white/10 bg-[#131c31] px-2 py-0.5 text-[10px] font-medium text-slate-300">
              Workforce OS
            </span>
          </a>

          <nav className="hidden md:flex items-center gap-6 text-xs font-medium text-slate-300">
            <a href="#overview" className="hover:text-white transition">
              Overview
            </a>
            <a href="#challenges" className="hover:text-white transition">
              Challenges
            </a>
            <a href="#features" className="hover:text-white transition">
              Capabilities
            </a>
            <a href="#roster" className="hover:text-white transition">
              Roster Matrix
            </a>
          </nav>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onSignIn}
              className="text-xs font-medium text-slate-300 hover:text-white transition cursor-pointer"
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={onSignIn}
              className="rounded-lg bg-[#dfc090] px-3.5 py-2 text-xs font-semibold text-[#0b1120] hover:bg-[#e8cca0] transition cursor-pointer"
            >
              Open Workspace →
            </button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section
        id="overview"
        className="relative overflow-hidden border-b border-white/[0.06] bg-gradient-to-b from-[#0b1120] to-[#070b14]"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 left-1/4 h-[380px] w-[380px] rounded-full bg-indigo-500/[0.06] blur-3xl"
        />

        <div className="relative z-10 mx-auto grid max-w-6xl grid-cols-1 items-center gap-10 px-6 py-16 lg:grid-cols-[1fr_1.05fr] lg:py-20">
          {/* Left Hero Copy */}
          <div className="space-y-6">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-[#111a2e] px-3 py-1 text-[10px] font-semibold tracking-[0.16em] text-[#e4c698] uppercase">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
              Smart Crew Scheduling &amp; Workforce Management
            </span>

            <h1 className="text-3xl sm:text-4xl lg:text-[44px] font-bold tracking-tight leading-[1.12] text-white">
              Structured Precision for{' '}
              <span className="block text-[#e4c698]">
                Workforce Scheduling &amp; Crew Control.
              </span>
            </h1>

            <p className="max-w-xl text-sm sm:text-base leading-relaxed text-slate-400">
              Centralize crew records, coordinate multi-day shift rosters, and
              manage leave approvals in one role-based operational workspace.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={onSignIn}
                className="rounded-xl bg-[#dfc090] px-5 py-3 text-sm font-semibold text-[#0b1120] shadow-lg shadow-[#dfc090]/10 hover:bg-[#e8cca0] transition cursor-pointer"
              >
                Sign In to Workspace →
              </button>
              <a
                href="#roster"
                className="rounded-xl border border-white/10 bg-[#111b30] px-5 py-3 text-sm font-medium text-slate-200 hover:border-white/25 hover:text-white transition"
              >
                Explore Live Roster ↓
              </a>
            </div>

            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-2 text-xs text-slate-400">
              <span className="inline-flex items-center gap-1.5">
                <span className="text-emerald-400">✓</span> Role-Based Access
                Control
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="text-emerald-400">✓</span> Leave &amp; Shift
                Workflows
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="text-emerald-400">✓</span> Conflict-Free
                Rosters
              </span>
            </div>
          </div>

          {/* Right Hero Card: Weekly Roster Preview */}
          <div className="rounded-2xl border border-white/[0.08] bg-[#0d1424]/95 p-5 shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/[0.07] pb-3">
              <div className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-rose-400/70" />
                <span className="h-2.5 w-2.5 rounded-full bg-amber-400/70" />
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-400/70" />
                <span className="ml-2 font-mono text-[11px] text-slate-400">
                  CrewX Roster Grid
                </span>
              </div>
              <span className="rounded-full border border-emerald-500/30 bg-emerald-950/60 px-2.5 py-0.5 text-[10px] font-medium text-emerald-400">
                • 99.4% Adherence
              </span>
            </div>

            <div className="mt-4 space-y-3">
              <div className="grid grid-cols-[120px_repeat(5,minmax(0,1fr))] gap-1.5 text-[10px] font-semibold tracking-wider text-slate-400 uppercase">
                <div>Crew</div>
                <div className="text-center">Mon</div>
                <div className="text-center">Tue</div>
                <div className="text-center">Wed</div>
                <div className="text-center">Thu</div>
                <div className="text-center">Fri</div>
              </div>

              <div className="grid grid-cols-[120px_repeat(5,minmax(0,1fr))] items-center gap-1.5 rounded-xl border border-white/[0.06] bg-[#111b30]/80 p-2.5">
                <div className="min-w-0">
                  <p className="truncate text-xs font-semibold text-white">
                    Sarah Jenkins
                  </p>
                  <p className="truncate text-[10px] text-slate-400">
                    Ops Lead
                  </p>
                </div>
                <div className="col-span-3 rounded-lg border border-indigo-400/25 bg-[#1a2540] px-2 py-1.5 text-center text-[10px] font-medium text-slate-200">
                  Primary Shift
                </div>
                <div className="col-span-2 rounded-lg border border-emerald-500/30 bg-emerald-950/50 px-2 py-1.5 text-center text-[10px] font-medium text-emerald-400">
                  Buffer OK
                </div>
              </div>

              <div className="grid grid-cols-[120px_repeat(5,minmax(0,1fr))] items-center gap-1.5 rounded-xl border border-white/[0.06] bg-[#111b30]/80 p-2.5">
                <div className="min-w-0">
                  <p className="truncate text-xs font-semibold text-white">
                    David Kim
                  </p>
                  <p className="truncate text-[10px] text-slate-400">
                    Specialist
                  </p>
                </div>
                <div className="col-span-2 rounded-lg border border-amber-500/25 bg-[#221f1c] px-2 py-1.5 text-center text-[10px] font-medium text-[#e4c698]">
                  Standby
                </div>
                <div className="col-span-3 rounded-lg border border-indigo-400/25 bg-[#1a2540] px-2 py-1.5 text-center text-[10px] font-medium text-slate-200">
                  Tech Services
                </div>
              </div>

              <div className="grid grid-cols-[120px_repeat(5,minmax(0,1fr))] items-center gap-1.5 rounded-xl border border-white/[0.06] bg-[#111b30]/80 p-2.5">
                <div className="min-w-0">
                  <p className="truncate text-xs font-semibold text-white">
                    Maya Patel
                  </p>
                  <p className="truncate text-[10px] text-slate-400">
                    Coordinator
                  </p>
                </div>
                <div className="col-span-4 rounded-lg border border-blue-400/25 bg-[#17223b] px-2 py-1.5 text-center text-[10px] font-medium text-slate-200">
                  Regional Dispatch
                </div>
                <div className="col-span-1 rounded-lg border border-white/10 bg-[#141c2f] px-1 py-1.5 text-center text-[10px] text-slate-400">
                  Off
                </div>
              </div>
            </div>

            <div className="mt-4 flex items-center justify-between border-t border-white/[0.07] pt-3 text-[11px] text-slate-400">
              <span>Cycle W45 • All Teams Synced</span>
              <span className="font-medium text-emerald-400">
                0 Conflicts Detected
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Section 2: Challenges */}
      <section id="challenges" className="mx-auto max-w-6xl px-6 py-16">
        <div className="max-w-2xl space-y-3">
          <span className="inline-block rounded-full border border-white/10 bg-[#111a2e] px-3 py-1 text-[10px] font-semibold tracking-[0.16em] text-[#d4b483] uppercase">
            Operational Challenges
          </span>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
            The Reality of Workforce Coordination
          </h2>
          <p className="text-sm leading-relaxed text-slate-400">
            Legacy spreadsheets and disconnected tools lead to overlapping
            shifts, delayed leave approvals, and unclear visibility across
            departments.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-2">
          {[
            {
              tag: 'CHALLENGE 01',
              title: 'Shift Scheduling & Coverage',
              desc: 'Balancing team availability, daily rotations, and facility coverage without accidental double-booking.',
              impact: 'Unbalanced shift coverage',
              solution: 'Centralized weekly roster planner',
            },
            {
              tag: 'CHALLENGE 02',
              title: 'Leave & Availability Tracking',
              desc: 'Managing employee leave requests and updating availability before schedules are finalized and published.',
              impact: 'Last-minute staffing gaps',
              solution: 'Integrated leave approval workflow',
            },
            {
              tag: 'CHALLENGE 03',
              title: 'Manual Spreadsheets & Delays',
              desc: 'Replacing error-prone manual sheets and scattered messages with a single source of truth.',
              impact: 'Outdated schedule versions',
              solution: 'Real-time schedule updates',
            },
            {
              tag: 'CHALLENGE 04',
              title: 'Role Visibility & Accountability',
              desc: 'Ensuring Administrators, HR, Managers, and Employees each have clear, scoped access to their tools.',
              impact: 'Uncontrolled data access',
              solution: 'Strict Role-Based Access Control',
            },
          ].map((item) => (
            <div
              key={item.tag}
              className="rounded-2xl border border-white/[0.08] bg-[#0d1424]/95 p-6 flex flex-col justify-between gap-5"
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="rounded-md border border-white/10 bg-[#152036] px-2.5 py-1 font-mono text-[10px] text-slate-300">
                    {item.tag}
                  </span>
                </div>
                <h3 className="mt-4 text-lg font-semibold text-white">
                  {item.title}
                </h3>
                <p className="mt-2 text-xs sm:text-sm leading-relaxed text-slate-400">
                  {item.desc}
                </p>
              </div>

              <div className="border-t border-white/[0.07] pt-3.5 space-y-1.5 text-xs">
                <div className="flex items-center justify-between">
                  <span className="text-slate-500">Issue</span>
                  <span className="text-rose-300">{item.impact}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-500">CrewX Fix</span>
                  <span className="text-emerald-400 font-medium">
                    {item.solution}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Section 3: Four Core Pillars */}
      <section
        id="features"
        className="border-y border-white/[0.06] bg-[#090e1b] py-16"
      >
        <div className="mx-auto max-w-6xl px-6">
          <div className="max-w-2xl space-y-3">
            <span className="inline-block rounded-full border border-white/10 bg-[#111a2e] px-3 py-1 text-[10px] font-semibold tracking-[0.16em] text-[#d4b483] uppercase">
              Core Capabilities
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
              Four Pillars of CrewX Workforce Management
            </h2>
            <p className="text-sm leading-relaxed text-slate-400">
              Built around clear stakeholder workflows to keep crew scheduling,
              leave approvals, and team records organized.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-2">
            {/* Pillar 1 */}
            <div className="rounded-2xl border border-white/[0.08] bg-[#0d1424] p-6 space-y-4">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[10px] text-[#d4b483]">
                  MODULE 01
                </span>
                <span className="rounded-full border border-white/10 bg-[#152036] px-2.5 py-0.5 text-[10px] text-slate-300">
                  Scheduling
                </span>
              </div>
              <h3 className="text-lg font-semibold text-white">
                Smart Shift Scheduling Engine
              </h3>
              <p className="text-xs sm:text-sm leading-relaxed text-slate-400">
                Create, assign, and publish weekly crew rosters while checking
                employee availability in real time.
              </p>
              <div className="rounded-xl border border-white/[0.06] bg-[#111b30]/80 p-3 flex flex-wrap gap-2">
                <span className="rounded-lg border border-indigo-400/25 bg-[#1a2540] px-2.5 py-1 text-[11px] text-slate-200">
                  Morning Shift
                </span>
                <span className="rounded-lg border border-amber-500/25 bg-[#221f1c] px-2.5 py-1 text-[11px] text-[#e4c698]">
                  Standby Pool
                </span>
                <span className="rounded-lg border border-emerald-500/30 bg-emerald-950/50 px-2.5 py-1 text-[11px] text-emerald-400">
                  Validated
                </span>
              </div>
            </div>

            {/* Pillar 2 */}
            <div className="rounded-2xl border border-white/[0.08] bg-[#0d1424] p-6 space-y-4">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[10px] text-[#d4b483]">
                  MODULE 02
                </span>
                <span className="rounded-full border border-white/10 bg-[#152036] px-2.5 py-0.5 text-[10px] text-slate-300">
                  Security
                </span>
              </div>
              <h3 className="text-lg font-semibold text-white">
                Role-Based Access Control (RBAC)
              </h3>
              <p className="text-xs sm:text-sm leading-relaxed text-slate-400">
                Dedicated permissions for Administrator, HR, Manager, and
                Employee accounts enforced on every request.
              </p>
              <div className="rounded-xl border border-white/[0.06] bg-[#111b30]/80 p-3 flex items-center justify-between text-xs">
                <span className="text-slate-300">
                  Active Roles: Admin • HR • Manager • Employee
                </span>
                <span className="rounded bg-emerald-950/60 px-2 py-0.5 text-[10px] font-medium text-emerald-400">
                  Enforced
                </span>
              </div>
            </div>

            {/* Pillar 3 */}
            <div className="rounded-2xl border border-white/[0.08] bg-[#0d1424] p-6 space-y-4">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[10px] text-[#d4b483]">
                  MODULE 03
                </span>
                <span className="rounded-full border border-white/10 bg-[#152036] px-2.5 py-0.5 text-[10px] text-slate-300">
                  Self-Service
                </span>
              </div>
              <h3 className="text-lg font-semibold text-white">
                Employee Self-Service Portal
              </h3>
              <p className="text-xs sm:text-sm leading-relaxed text-slate-400">
                Crew members can view assigned shifts, submit leave requests,
                and track approval status anytime.
              </p>
              <div className="rounded-xl border border-white/[0.06] bg-[#111b30]/80 p-3 space-y-1.5 text-xs">
                <div className="flex justify-between">
                  <span className="text-slate-400">Upcoming Shifts</span>
                  <span className="text-white font-medium">5 Assigned</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Leave Requests</span>
                  <span className="text-[#e4c698] font-medium">1 Pending</span>
                </div>
              </div>
            </div>

            {/* Pillar 4 */}
            <div className="rounded-2xl border border-white/[0.08] bg-[#0d1424] p-6 space-y-4">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[10px] text-[#d4b483]">
                  MODULE 04
                </span>
                <span className="rounded-full border border-white/10 bg-[#152036] px-2.5 py-0.5 text-[10px] text-slate-300">
                  Analytics
                </span>
              </div>
              <h3 className="text-lg font-semibold text-white">
                Leave Approvals &amp; Workforce Reports
              </h3>
              <p className="text-xs sm:text-sm leading-relaxed text-slate-400">
                Managers and HR can review leave applications, monitor team
                workload, and maintain roster adherence.
              </p>
              <div className="rounded-xl border border-white/[0.06] bg-[#111b30]/80 p-3 space-y-1.5 text-xs">
                <div className="flex justify-between">
                  <span className="text-slate-400">Schedule Adherence</span>
                  <span className="text-emerald-400 font-medium">99.4%</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Conflict Alerts</span>
                  <span className="text-white font-medium">0 Open</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Section 4: Interactive Roster Matrix */}
      <section id="roster" className="mx-auto max-w-6xl px-6 py-16">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div className="space-y-2">
            <span className="inline-block rounded-full border border-white/10 bg-[#111a2e] px-3 py-1 text-[10px] font-semibold tracking-[0.16em] text-[#d4b483] uppercase">
              Interactive Preview
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
              Real-Time Operational Roster Matrix
            </h2>
          </div>
          <p className="max-w-md text-xs sm:text-sm text-slate-400">
            Filter shifts or search crew members below to preview how CrewX
            organizes weekly schedules.
          </p>
        </div>

        <div className="mt-8 rounded-2xl border border-white/[0.08] bg-[#0d1424]/95 p-5 shadow-2xl">
          {/* Controls */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.07] pb-4">
            <div className="flex items-center gap-1.5 rounded-xl border border-white/10 bg-[#090f1d] p-1">
              {(
                [
                  { id: 'all', label: 'All Shifts' },
                  { id: 'active', label: 'On Duty' },
                  { id: 'standby', label: 'Standby / Leave' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setFilter(tab.id)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-medium transition cursor-pointer ${
                    filter === tab.id
                      ? 'bg-[#dfc090] text-[#0b1120]'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search crew member or role..."
              className="w-full sm:w-64 rounded-xl border border-white/10 bg-[#090f1d] px-3.5 py-2 text-xs text-white placeholder:text-slate-500 focus:border-[#dfc090]/60 focus:outline-none"
            />
          </div>

          {/* Matrix Table */}
          <div className="mt-4 overflow-x-auto">
            <div className="min-w-[680px] space-y-2.5">
              <div className="grid grid-cols-[190px_repeat(5,minmax(0,1fr))_80px_90px] items-center gap-2 px-2 text-[10px] font-semibold tracking-wider text-slate-400 uppercase">
                <div>Crew Member</div>
                <div className="text-center">Mon</div>
                <div className="text-center">Tue</div>
                <div className="text-center">Wed</div>
                <div className="text-center">Thu</div>
                <div className="text-center">Fri</div>
                <div className="text-right">Hours</div>
                <div className="text-right">Status</div>
              </div>

              {filteredRoster.length === 0 ? (
                <div className="rounded-xl border border-white/[0.06] bg-[#111b30]/60 py-8 text-center text-xs text-slate-400">
                  No crew members match your current filter.
                </div>
              ) : (
                filteredRoster.map((entry) => {
                  const barStyles =
                    entry.barTone === 'amber'
                      ? 'border-amber-500/25 bg-[#221f1c] text-[#e4c698]'
                      : entry.barTone === 'emerald'
                        ? 'border-emerald-500/30 bg-emerald-950/50 text-emerald-300'
                        : 'border-indigo-400/25 bg-[#1a2540] text-slate-200';

                  const statusStyles =
                    entry.statusTone === 'emerald'
                      ? 'text-emerald-400'
                      : entry.statusTone === 'amber'
                        ? 'text-[#e4c698]'
                        : 'text-slate-400';

                  return (
                    <div
                      key={entry.name}
                      className="grid grid-cols-[190px_repeat(5,minmax(0,1fr))_80px_90px] items-center gap-2 rounded-xl border border-white/[0.06] bg-[#111b30]/80 p-2.5"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#1c263b] text-xs font-semibold text-[#e4c698]">
                          {entry.initials}
                        </div>
                        <div className="min-w-0">
                          <p className="truncate text-xs font-semibold text-white">
                            {entry.name}
                          </p>
                          <p className="truncate text-[10px] text-slate-400">
                            {entry.role} • {entry.department}
                          </p>
                        </div>
                      </div>

                      <div className="col-span-5 grid grid-cols-5 gap-1.5">
                        <div
                          className={`${entry.spanClass} rounded-lg border px-2.5 py-1.5 text-center text-[11px] font-medium truncate ${barStyles}`}
                        >
                          {entry.shiftLabel}
                        </div>
                      </div>

                      <div className="text-right font-mono text-xs text-slate-300">
                        {entry.hours}
                      </div>
                      <div
                        className={`text-right text-xs font-medium ${statusStyles}`}
                      >
                        {entry.status}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>

        {/* Metrics Strip */}
        <div className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-4">
          {[
            { value: '99.4%', label: 'Schedule Adherence', tone: 'text-white' },
            {
              value: '100%',
              label: 'RBAC Protected Routes',
              tone: 'text-[#e4c698]',
            },
            {
              value: '0',
              label: 'Unresolved Conflicts',
              tone: 'text-emerald-400',
            },
            {
              value: '4 Roles',
              label: 'Admin • HR • Manager • Staff',
              tone: 'text-white',
            },
          ].map((stat) => (
            <div
              key={stat.label}
              className="rounded-2xl border border-white/[0.08] bg-[#0d1424]/90 p-5 text-center"
            >
              <p className={`text-2xl font-bold ${stat.tone}`}>{stat.value}</p>
              <p className="mt-1 text-xs text-slate-400">{stat.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Bottom CTA Banner */}
      <section className="mx-auto max-w-6xl px-6 pb-16">
        <div className="rounded-2xl border border-white/[0.08] bg-gradient-to-r from-[#0e1628] via-[#121c33] to-[#0e1628] p-8 sm:p-10 flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-xl space-y-2">
            <span className="text-[10px] font-semibold tracking-[0.18em] text-[#d4b483] uppercase">
              Ready to Start
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
              Bring Structured Reliability to Your Workforce Operations.
            </h2>
            <p className="text-xs sm:text-sm text-slate-400">
              Sign in to access your role-based CrewX workspace, view upcoming
              rosters, and manage team schedules.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={onSignIn}
              className="rounded-xl bg-[#dfc090] px-5 py-3 text-sm font-semibold text-[#0b1120] hover:bg-[#e8cca0] transition cursor-pointer"
            >
              Sign In Now →
            </button>
            <a
              href="#roster"
              className="rounded-xl border border-white/10 bg-[#0d1424] px-5 py-3 text-sm font-medium text-slate-200 hover:border-white/25 transition"
            >
              View Roster Matrix
            </a>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/[0.07] bg-[#060911] py-10">
        <div className="mx-auto flex max-w-6xl flex-col gap-8 px-6 md:flex-row md:items-start md:justify-between">
          <div className="max-w-xs space-y-2.5">
            <div className="flex items-center gap-2">
              <span className="text-sm font-bold text-white">CrewX</span>
              <span className="rounded border border-white/10 bg-[#131c31] px-2 py-0.5 text-[10px] text-slate-300">
                Workforce OS
              </span>
            </div>
            <p className="text-xs leading-relaxed text-slate-400">
              Smart Crew Scheduling and Workforce Management System for
              coordinated team operations.
            </p>
            <div className="inline-flex items-center gap-1.5 text-[11px] text-emerald-400">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
              All Systems Operational
            </div>
          </div>

          <div className="grid grid-cols-3 gap-8 text-xs">
            <div className="space-y-2">
              <p className="font-semibold text-white">Platform</p>
              <ul className="space-y-1.5 text-slate-400">
                <li>
                  <a href="#overview" className="hover:text-white transition">
                    Overview
                  </a>
                </li>
                <li>
                  <a href="#challenges" className="hover:text-white transition">
                    Challenges
                  </a>
                </li>
                <li>
                  <a href="#features" className="hover:text-white transition">
                    Capabilities
                  </a>
                </li>
              </ul>
            </div>

            <div className="space-y-2">
              <p className="font-semibold text-white">Modules</p>
              <ul className="space-y-1.5 text-slate-400">
                <li>
                  <a href="#roster" className="hover:text-white transition">
                    Roster Matrix
                  </a>
                </li>
                <li>
                  <a href="#features" className="hover:text-white transition">
                    RBAC Security
                  </a>
                </li>
                <li>
                  <a href="#features" className="hover:text-white transition">
                    Leave Portal
                  </a>
                </li>
              </ul>
            </div>

            <div className="space-y-2">
              <p className="font-semibold text-white">Account</p>
              <ul className="space-y-1.5 text-slate-400">
                <li>
                  <button
                    type="button"
                    onClick={onSignIn}
                    className="hover:text-white transition cursor-pointer"
                  >
                    Sign In
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={onForgotPassword}
                    className="hover:text-white transition cursor-pointer"
                  >
                    Forgot Password
                  </button>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
