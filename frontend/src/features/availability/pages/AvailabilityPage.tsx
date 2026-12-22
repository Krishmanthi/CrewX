import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  DashboardLayout,
  type NavSection,
} from '../../../components/layout/DashboardLayout';
import { ROUTES } from '../../../constants/routes';
import { useAuth } from '../../../hooks/useAuth';
import {
  INITIAL_AVAILABILITY_ROWS,
  WEEK_DAYS,
} from '../data/mockAvailability';
import type {
  AvailabilityStatus,
  DayKey,
  EmployeeAvailabilityRow,
} from '../types/availability';

const STATUS_CYCLE: AvailabilityStatus[] = [
  'Available',
  'Standby',
  'Unavailable',
];

function badgeClasses(status: AvailabilityStatus) {
  if (status === 'Available') {
    return 'border-emerald-500/30 bg-emerald-950/60 text-emerald-400';
  }
  if (status === 'Standby') {
    return 'border-sky-500/30 bg-sky-950/50 text-sky-300';
  }
  if (status === 'On Leave') {
    return 'border-amber-500/30 bg-[#221f1c] text-[#e4c698]';
  }
  return 'border-white/[0.08] bg-[#141c2f] text-slate-400';
}

export function AvailabilityPage() {
  const navigate = useNavigate();
  const { user, offlineNotice, logout } = useAuth();
  const [signingOut, setSigningOut] = useState(false);

  const [rows, setRows] = useState<EmployeeAvailabilityRow[]>(
    INITIAL_AVAILABILITY_ROWS
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [deptFilter, setDeptFilter] = useState('All');
  const [savedNotice, setSavedNotice] = useState('');

  const isEmployee = user?.role === 'Employee';
  const canViewDirectory =
    user?.role === 'Administrator' ||
    user?.role === 'HR' ||
    user?.role === 'Manager';

  const navSections: NavSection[] = [
    {
      title: 'Core Operations',
      items: [
        { label: 'Dashboard' },
        ...(canViewDirectory ? [{ label: 'Employee Management' }] : []),
        { label: isEmployee ? 'My Availability' : 'Availability & Leave' },
        { label: isEmployee ? 'My Leave Requests' : 'Leave Management' },
        ...(user?.role === 'Administrator'
          ? [{ label: 'User Management' }]
          : []),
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
    if (label === 'Employee Management') navigate(ROUTES.EMPLOYEES);
    if (label === 'User Management') navigate(ROUTES.USERS);
    if (label === 'Leave Management' || label === 'My Leave Requests') {
      navigate(ROUTES.LEAVE);
    }
  }

  function handleCycleDay(rowId: string, day: DayKey) {
    setSavedNotice('');
    setRows((prev) =>
      prev.map((row) => {
        if (row.id !== rowId) return row;
        const current = row.days[day];
        if (current === 'On Leave') return row;
        const nextIdx = (STATUS_CYCLE.indexOf(current) + 1) % STATUS_CYCLE.length;
        return {
          ...row,
          days: { ...row.days, [day]: STATUS_CYCLE[nextIdx] },
        };
      })
    );
  }

  function handlePreferredWindowChange(rowId: string, value: string) {
    setSavedNotice('');
    setRows((prev) =>
      prev.map((row) =>
        row.id === rowId ? { ...row, preferredWindow: value } : row
      )
    );
  }

  const myRow = rows.find((r) => r.empCode === 'EMP-4829') || rows[0];

  const departments = ['All', ...Array.from(new Set(rows.map((r) => r.department)))];

  const filteredRows = rows.filter((row) => {
    const q = searchQuery.trim().toLowerCase();
    const matchesSearch =
      !q ||
      row.name.toLowerCase().includes(q) ||
      row.empCode.toLowerCase().includes(q) ||
      row.department.toLowerCase().includes(q) ||
      row.roleTitle.toLowerCase().includes(q);
    const matchesDept = deptFilter === 'All' || row.department === deptFilter;
    return matchesSearch && matchesDept;
  });

  return (
    <DashboardLayout
      portalLabel={isEmployee ? 'Employee Portal' : 'Crew OS'}
      breadcrumbSection="Workforce Availability"
      breadcrumbPage={isEmployee ? 'My Availability' : 'Team Availability'}
      navSections={navSections}
      activeNav={isEmployee ? 'My Availability' : 'Availability & Leave'}
      onSelectNav={handleSelectNav}
      searchPlaceholder="Search staff, department, role..."
      searchQuery={searchQuery}
      onSearchChange={setSearchQuery}
      displayName={user?.name || 'Alex Rivera'}
      displayRole={user?.role || 'Employee'}
      offlineNotice={offlineNotice}
      signingOut={signingOut}
      onSignOut={handleSignOut}
    >
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[10px] font-semibold tracking-[0.16em] text-[#d4b483] uppercase">
            Module 3 • Cycle W45 (Mar 17 - Mar 23, 2025)
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-white">
            {isEmployee ? 'My Weekly Availability' : 'Team Availability Matrix'}
          </h1>
          <p className="mt-0.5 text-xs text-slate-400">
            {isEmployee
              ? 'Click any day below to update your availability before roster generation.'
              : 'Review and adjust departmental crew availability across the 7-day cycle.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => navigate(ROUTES.LEAVE)}
            className="rounded-xl border border-white/10 bg-[#111b30] px-4 py-2 text-xs font-medium text-slate-200 hover:border-white/25 cursor-pointer"
          >
            {isEmployee ? 'My Leave Requests' : 'Manage Leave Queue'}
          </button>
          <button
            type="button"
            onClick={() =>
              setSavedNotice('Weekly availability saved for Cycle W45.')
            }
            className="rounded-xl bg-[#dfc090] px-4 py-2 text-xs font-semibold text-[#0b1120] hover:bg-[#e8cca0] cursor-pointer"
          >
            Save Availability
          </button>
        </div>
      </div>

      {savedNotice && (
        <div className="rounded-xl border border-emerald-500/30 bg-emerald-950/40 px-4 py-2.5 text-xs text-emerald-300">
          {savedNotice}
        </div>
      )}

      {isEmployee ? (
        <section className="rounded-2xl border border-white/[0.08] bg-[#0d1424]/95 p-6 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/[0.07] pb-4">
            <div>
              <h2 className="text-sm font-semibold text-white">
                {myRow.name} ({myRow.empCode})
              </h2>
              <p className="text-xs text-slate-400">
                {myRow.department} • {myRow.roleTitle}
              </p>
            </div>

            <div className="flex items-center gap-2.5">
              <label className="text-xs text-slate-300">
                Preferred Shift Window:
              </label>
              <select
                value={myRow.preferredWindow}
                onChange={(e) =>
                  handlePreferredWindowChange(myRow.id, e.target.value)
                }
                className="rounded-xl border border-white/10 bg-[#090f1d] px-3 py-1.5 text-xs text-white focus:border-[#dfc090]/60 focus:outline-none"
              >
                <option value="06:00 - 14:30">Morning (06:00 - 14:30)</option>
                <option value="08:30 - 16:30">Day (08:30 - 16:30)</option>
                <option value="13:00 - 21:00">Evening (13:00 - 21:00)</option>
                <option value="Flexible">Flexible</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7">
            {WEEK_DAYS.map((d) => {
              const status = myRow.days[d.key];
              return (
                <button
                  key={d.key}
                  type="button"
                  onClick={() => handleCycleDay(myRow.id, d.key)}
                  className="rounded-2xl border border-white/[0.08] bg-[#111b30]/85 p-4 text-center hover:border-[#dfc090]/40 transition cursor-pointer"
                >
                  <p className="text-xs font-semibold text-white">
                    {d.label} {d.date}
                  </p>
                  <p className="mt-0.5 text-[10px] text-slate-400">Mar 2025</p>
                  <span
                    className={`mt-3 inline-block w-full rounded-lg border py-1.5 text-[11px] font-medium ${badgeClasses(
                      status
                    )}`}
                  >
                    {status}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-5 border-t border-white/[0.07] pt-4 text-[11px] text-slate-400">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-emerald-400" />
              Available
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-sky-400" />
              Standby
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-slate-500" />
              Unavailable
            </span>
            <span className="text-slate-500">
              Click any day card to cycle status
            </span>
          </div>
        </section>
      ) : (
        <section className="rounded-2xl border border-white/[0.08] bg-[#0d1424]/95 p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <select
              value={deptFilter}
              onChange={(e) => setDeptFilter(e.target.value)}
              className="rounded-xl border border-white/10 bg-[#090f1d] px-3 py-1.5 text-xs text-slate-200 focus:border-[#dfc090]/60 focus:outline-none"
            >
              {departments.map((dept) => (
                <option key={dept} value={dept}>
                  {dept === 'All' ? 'All Departments' : dept}
                </option>
              ))}
            </select>

            <span className="text-xs text-slate-400">
              Showing{' '}
              <strong className="text-white">{filteredRows.length}</strong> crew
              members (click cells to adjust)
            </span>
          </div>

          <div className="overflow-x-auto">
            <div className="min-w-[760px] space-y-2">
              <div className="grid grid-cols-[190px_110px_repeat(7,minmax(0,1fr))] gap-1.5 px-2 text-[10px] font-semibold tracking-wider text-slate-400 uppercase">
                <div>Crew Member</div>
                <div>Window</div>
                {WEEK_DAYS.map((d) => (
                  <div key={d.key} className="text-center">
                    {d.label} {d.date}
                  </div>
                ))}
              </div>

              {filteredRows.map((row) => (
                <div
                  key={row.id}
                  className="grid grid-cols-[190px_110px_repeat(7,minmax(0,1fr))] items-center gap-1.5 rounded-xl border border-white/[0.06] bg-[#111b30]/70 px-2.5 py-2.5"
                >
                  <div className="min-w-0 pr-2">
                    <p className="truncate text-xs font-semibold text-white">
                      {row.name}
                    </p>
                    <p className="truncate text-[10px] text-slate-400">
                      {row.department} • {row.empCode}
                    </p>
                  </div>

                  <div className="font-mono text-[10px] text-slate-300 truncate">
                    {row.preferredWindow}
                  </div>

                  {WEEK_DAYS.map((d) => {
                    const status = row.days[d.key];
                    return (
                      <button
                        key={d.key}
                        type="button"
                        onClick={() => handleCycleDay(row.id, d.key)}
                        disabled={status === 'On Leave'}
                        className={`rounded-md border py-1 text-center text-[10px] font-medium transition cursor-pointer disabled:cursor-not-allowed ${badgeClasses(
                          status
                        )}`}
                      >
                        {status}
                      </button>
                    );
                  })}
                </div>
              ))}
            </div>
          </div>
        </section>
      )}
    </DashboardLayout>
  );
}
