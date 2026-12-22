import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  DashboardLayout,
  type NavSection,
} from '../../../components/layout/DashboardLayout';
import { DataTable, type Column } from '../../../components/tables/DataTable';
import { ROUTES } from '../../../constants/routes';
import { useAuth } from '../../../hooks/useAuth';
import { DEPARTMENT_REPORTS, STAFF_DISTRIBUTION } from '../data/mockReports';
import type { StaffDistributionRow } from '../types/report';

export function ReportsPage() {
  const navigate = useNavigate();
  const { user, offlineNotice, logout } = useAuth();
  const [signingOut, setSigningOut] = useState(false);

  const [cycle, setCycle] = useState<'W45' | 'W46'>('W45');
  const [deptFilter, setDeptFilter] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [exportNotice, setExportNotice] = useState('');

  const navSections: NavSection[] = [
    {
      title: 'Core Operations',
      items: [
        { label: 'Dashboard' },
        { label: 'Employee Management' },
        { label: 'Availability & Leave' },
        { label: 'Leave Management' },
        { label: 'Smart Scheduling' },
      ],
    },
    {
      title: 'Governance & Insights',
      items: [
        { label: 'Notifications', badge: '2' },
        { label: 'Reports & Analytics' },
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
    if (label === 'Availability & Leave') navigate(ROUTES.AVAILABILITY);
    if (label === 'Leave Management') navigate(ROUTES.LEAVE);
    if (label === 'Smart Scheduling') navigate(ROUTES.SCHEDULING);
    if (label === 'Notifications') navigate(ROUTES.NOTIFICATIONS);
    if (label === 'User Management') navigate(ROUTES.USERS);
  }

  const deptRows = DEPARTMENT_REPORTS[cycle].filter(
    (d) => deptFilter === 'All' || d.department === deptFilter
  );

  const staffRows = STAFF_DISTRIBUTION.filter((row) => {
    const matchesDept =
      deptFilter === 'All' || row.department === deptFilter;
    const q = searchQuery.trim().toLowerCase();
    const matchesSearch =
      !q ||
      row.name.toLowerCase().includes(q) ||
      row.empCode.toLowerCase().includes(q) ||
      row.department.toLowerCase().includes(q);
    return matchesDept && matchesSearch;
  });

  const totalHours = deptRows.reduce((s, d) => s + d.scheduledHours, 0);
  const avgCoverage = deptRows.length
    ? (
        deptRows.reduce((s, d) => s + d.coverageRate, 0) / deptRows.length
      ).toFixed(1)
    : '0.0';
  const totalLeaveDays = deptRows.reduce((s, d) => s + d.leaveDays, 0);
  const totalConflictsResolved = deptRows.reduce(
    (s, d) => s + d.conflictsResolved,
    0
  );

  function handleExportCsv() {
    const header =
      'Employee,Code,Department,Shifts,Total Hours,Standby,Leave Days\n';
    const body = staffRows
      .map(
        (r) =>
          `${r.name},${r.empCode},${r.department},${r.shiftsAssigned},${r.totalHours},${r.standbyCount},${r.leaveDays}`
      )
      .join('\n');
    const blob = new Blob([header + body], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `crewx-report-${cycle.toLowerCase()}.csv`;
    link.click();
    URL.revokeObjectURL(url);
    setExportNotice(`Exported crewx-report-${cycle.toLowerCase()}.csv`);
  }

  const staffColumns: Column<StaffDistributionRow>[] = [
    {
      key: 'name',
      header: 'Employee',
      render: (r) => (
        <div>
          <p className="font-medium text-white whitespace-nowrap">{r.name}</p>
          <p className="font-mono text-[10px] text-slate-400">{r.empCode}</p>
        </div>
      ),
    },
    {
      key: 'dept',
      header: 'Department',
      render: (r) => <span className="text-slate-300">{r.department}</span>,
    },
    {
      key: 'shifts',
      header: 'Shifts',
      render: (r) => (
        <span className="font-medium text-white">{r.shiftsAssigned}</span>
      ),
    },
    {
      key: 'hours',
      header: 'Scheduled Hours',
      render: (r) => (
        <span className="font-mono text-emerald-400">{r.totalHours}h</span>
      ),
    },
    {
      key: 'standby',
      header: 'Standby',
      render: (r) => (
        <span className="text-sky-300">{r.standbyCount}</span>
      ),
    },
    {
      key: 'leave',
      header: 'Leave Days',
      align: 'right',
      render: (r) => (
        <span className="text-[#e4c698]">{r.leaveDays}</span>
      ),
    },
  ];

  return (
    <DashboardLayout
      portalLabel="Crew OS"
      breadcrumbSection="Governance & Insights"
      breadcrumbPage="Reports & Analytics"
      navSections={navSections}
      activeNav="Reports & Analytics"
      onSelectNav={handleSelectNav}
      searchPlaceholder="Search employee or department..."
      searchQuery={searchQuery}
      onSearchChange={setSearchQuery}
      displayName={user?.name || 'Marcus Vance'}
      displayRole={user?.role || 'Administrator'}
      offlineNotice={offlineNotice}
      signingOut={signingOut}
      onSignOut={handleSignOut}
    >
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[10px] font-semibold tracking-[0.16em] text-[#d4b483] uppercase">
            Module 6 • Workforce &amp; Scheduling Reports
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-white">
            Reports &amp; Analytics
          </h1>
          <p className="mt-0.5 text-xs text-slate-400">
            Department coverage, scheduled hours, shift distribution, and leave
            summaries.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="flex rounded-xl border border-white/10 bg-[#0d1424] p-1">
            {(['W45', 'W46'] as const).map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setCycle(c)}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium cursor-pointer ${
                  cycle === c
                    ? 'bg-[#dfc090] text-[#0b1120]'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                Cycle {c}
              </button>
            ))}
          </div>

          <select
            value={deptFilter}
            onChange={(e) => setDeptFilter(e.target.value)}
            className="rounded-xl border border-white/10 bg-[#0d1424] px-3 py-2 text-xs text-slate-200 focus:outline-none"
          >
            <option value="All">All Departments</option>
            <option value="Operations">Operations</option>
            <option value="Line Maintenance">Line Maintenance</option>
            <option value="Cabin Services">Cabin Services</option>
            <option value="Station Logistics">Station Logistics</option>
          </select>

          <button
            type="button"
            onClick={handleExportCsv}
            className="rounded-xl bg-[#dfc090] px-4 py-2 text-xs font-semibold text-[#0b1120] hover:bg-[#e8cca0] cursor-pointer"
          >
            Export CSV
          </button>
        </div>
      </div>

      {exportNotice && (
        <div className="rounded-xl border border-emerald-500/30 bg-emerald-950/40 px-4 py-2.5 text-xs text-emerald-300">
          {exportNotice}
        </div>
      )}

      {/* 4 KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-2xl border border-white/[0.08] bg-[#0d1424]/95 p-5">
          <span className="text-[10px] font-semibold tracking-[0.14em] text-slate-400 uppercase">
            Total Scheduled Hours
          </span>
          <p className="mt-2 text-3xl font-bold text-white">
            {totalHours.toLocaleString()}h
          </p>
        </div>
        <div className="rounded-2xl border border-white/[0.08] bg-[#0d1424]/95 p-5">
          <span className="text-[10px] font-semibold tracking-[0.14em] text-slate-400 uppercase">
            Staffing Coverage
          </span>
          <p className="mt-2 text-3xl font-bold text-emerald-400">
            {avgCoverage}%
          </p>
        </div>
        <div className="rounded-2xl border border-white/[0.08] bg-[#0d1424]/95 p-5">
          <span className="text-[10px] font-semibold tracking-[0.14em] text-slate-400 uppercase">
            Approved Leave Days
          </span>
          <p className="mt-2 text-3xl font-bold text-[#e4c698]">
            {totalLeaveDays}
          </p>
        </div>
        <div className="rounded-2xl border border-white/[0.08] bg-[#0d1424]/95 p-5">
          <span className="text-[10px] font-semibold tracking-[0.14em] text-slate-400 uppercase">
            Conflicts Resolved
          </span>
          <p className="mt-2 text-3xl font-bold text-sky-300">
            {totalConflictsResolved}
          </p>
        </div>
      </div>

      {/* Department Utilisation */}
      <section className="rounded-2xl border border-white/[0.08] bg-[#0d1424]/95 p-5 space-y-4">
        <div>
          <h2 className="text-sm font-semibold text-white">
            Department Utilisation &amp; Coverage (Cycle {cycle})
          </h2>
          <p className="text-xs text-slate-400">
            Workforce utilisation across operational departments
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {deptRows.map((dept) => (
            <div
              key={dept.department}
              className="rounded-xl border border-white/[0.06] bg-[#111b30]/80 p-4 space-y-3"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold text-white">
                    {dept.department}
                  </p>
                  <p className="text-[11px] text-slate-400">
                    {dept.totalStaff} staff • {dept.scheduledHours}h scheduled
                  </p>
                </div>
                <span className="rounded-full border border-emerald-500/30 bg-emerald-950/50 px-2.5 py-0.5 text-[11px] font-medium text-emerald-400">
                  {dept.coverageRate}% Coverage
                </span>
              </div>

              <div className="h-2 w-full rounded-full bg-[#090f1d] overflow-hidden">
                <div
                  className="h-full rounded-full bg-[#dfc090]"
                  style={{ width: `${dept.coverageRate}%` }}
                />
              </div>

              <div className="flex items-center justify-between text-[11px] text-slate-400">
                <span>Adherence: {dept.adherenceRate}%</span>
                <span>Leave Days: {dept.leaveDays}</span>
                <span>Conflicts: {dept.conflictsResolved}</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Employee Shift Distribution */}
      <section className="rounded-2xl border border-white/[0.08] bg-[#0d1424]/95 p-5 space-y-4">
        <div>
          <h2 className="text-sm font-semibold text-white">
            Employee Shift Distribution
          </h2>
          <p className="text-xs text-slate-400">
            Assigned shifts, weekly hours, standby duties, and leave days per
            employee
          </p>
        </div>

        <DataTable
          columns={staffColumns}
          rows={staffRows}
          rowKey={(r) => r.id}
        />
      </section>
    </DashboardLayout>
  );
}
