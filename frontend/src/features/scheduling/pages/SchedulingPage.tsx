import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { Modal } from '../../../components/feedback/Modal';
import {
  DashboardLayout,
  type NavSection,
} from '../../../components/layout/DashboardLayout';
import { DataTable, type Column } from '../../../components/tables/DataTable';
import { ROUTES } from '../../../constants/routes';
import { useAuth } from '../../../hooks/useAuth';
import {
  ELIGIBLE_STAFF_POOL,
  INITIAL_ASSIGNMENTS,
  INITIAL_ENGINE_LOGS,
  INITIAL_SCHEDULING_RULES,
  SHIFT_PATTERNS,
} from '../data/mockScheduling';
import type {
  ScheduleAssignment,
  ScheduleStatus,
  SchedulingLogEntry,
  SchedulingRule,
  ShiftPattern,
} from '../types/scheduling';

type SchedulingTab = 'configure' | 'roster' | 'calendar';

const DAYS_ORDER = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export function SchedulingPage() {
  const navigate = useNavigate();
  const { user, offlineNotice, logout } = useAuth();
  const [signingOut, setSigningOut] = useState(false);

  const [tab, setTab] = useState<SchedulingTab>('roster');
  const [searchQuery, setSearchQuery] = useState('');

  const [department, setDepartment] = useState('Operations');
  const [cycle, setCycle] = useState('2025-W46');
  const [scheduleStatus, setScheduleStatus] = useState<ScheduleStatus>('Draft');
  const [patterns, setPatterns] = useState<ShiftPattern[]>(SHIFT_PATTERNS);
  const [rules, setRules] = useState<SchedulingRule[]>(
    INITIAL_SCHEDULING_RULES
  );
  const [assignments, setAssignments] =
    useState<ScheduleAssignment[]>(INITIAL_ASSIGNMENTS);
  const [engineLogs, setEngineLogs] =
    useState<SchedulingLogEntry[]>(INITIAL_ENGINE_LOGS);
  const [bannerMessage, setBannerMessage] = useState('');

  const [reassignTarget, setReassignTarget] =
    useState<ScheduleAssignment | null>(null);
  const [selectedStaffCode, setSelectedStaffCode] = useState(
    ELIGIBLE_STAFF_POOL[0].empCode
  );

  const navSections: NavSection[] = [
    {
      title: 'Core Operations',
      items: [
        { label: 'Dashboard' },
        { label: 'Employee Management' },
        { label: 'Availability & Leave' },
        { label: 'Leave Management' },
        { label: 'Smart Scheduling' },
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
    if (label === 'User Management') navigate(ROUTES.USERS);
  }

  function handlePatternStaffChange(id: string, count: number) {
    setPatterns((prev) =>
      prev.map((p) =>
        p.id === id ? { ...p, requiredStaff: Math.max(1, count) } : p
      )
    );
  }

  function handleToggleRule(id: string) {
    setRules((prev) =>
      prev.map((r) => (r.id === id ? { ...r, enabled: !r.enabled } : r))
    );
  }

  function handleGenerateRoster(e: FormEvent) {
    e.preventDefault();
    setScheduleStatus('Draft');
    setAssignments(
      INITIAL_ASSIGNMENTS.map((item) => ({
        ...item,
        department,
      }))
    );
    setEngineLogs([
      {
        id: String(Date.now()),
        employeeName: `${department} Cycle ${cycle}`,
        decision: 'Assigned',
        reason: `Generated roster using ${rules.filter((r) => r.enabled).length} active rules.`,
      },
      ...INITIAL_ENGINE_LOGS,
    ]);
    setBannerMessage(
      `Proposed roster generated for ${department} (${cycle}). Review flagged conflicts below before publishing.`
    );
    setTab('roster');
  }

  function handleReassignSubmit(e: FormEvent) {
    e.preventDefault();
    if (!reassignTarget) return;
    const staff = ELIGIBLE_STAFF_POOL.find(
      (s) => s.empCode === selectedStaffCode
    );
    if (!staff) return;

    setAssignments((prev) =>
      prev.map((item) =>
        item.id === reassignTarget.id
          ? {
              ...item,
              employeeCode: staff.empCode,
              employeeName: staff.name,
              roleTitle: staff.roleTitle,
              status: 'Assigned',
              conflictReason: undefined,
            }
          : item
      )
    );
    setEngineLogs((prev) => [
      {
        id: String(Date.now()),
        employeeName: `${staff.name} (${staff.empCode})`,
        decision: 'Assigned',
        reason: `Manually assigned to ${reassignTarget.day} ${reassignTarget.patternName} by ${user?.name || 'Manager'}.`,
      },
      ...prev,
    ]);
    setBannerMessage(
      `Updated ${reassignTarget.day} ${reassignTarget.patternName} assignment to ${staff.name}.`
    );
    setReassignTarget(null);
  }

  function handleSubmitForReview() {
    setScheduleStatus('Under Review');
    setBannerMessage(`Schedule ${cycle} moved to Under Review.`);
  }

  function handlePublishRoster() {
    setScheduleStatus('Published');
    setBannerMessage(
      `Schedule ${cycle} for ${department} is now Published. Affected employees can view their confirmed shifts.`
    );
    setTab('calendar');
  }

  const filteredAssignments = assignments.filter((a) => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return true;
    return (
      a.employeeName.toLowerCase().includes(q) ||
      a.patternName.toLowerCase().includes(q) ||
      a.day.toLowerCase().includes(q) ||
      a.status.toLowerCase().includes(q)
    );
  });

  const assignedCount = assignments.filter(
    (a) => a.status === 'Assigned'
  ).length;
  const conflictCount = assignments.filter(
    (a) => a.status === 'Conflict'
  ).length;
  const unfilledCount = assignments.filter(
    (a) => a.status === 'Unfilled'
  ).length;
  const hasIssues = conflictCount > 0 || unfilledCount > 0;

  const columns: Column<ScheduleAssignment>[] = [
    {
      key: 'day',
      header: 'Day & Shift',
      render: (row) => (
        <div>
          <p className="font-semibold text-white whitespace-nowrap">
            {row.day}, {row.date}
          </p>
          <p className="text-[10px] text-slate-400">
            {row.patternName} ({row.timeRange})
          </p>
        </div>
      ),
    },
    {
      key: 'employee',
      header: 'Assigned Employee',
      render: (row) => (
        <div>
          <p className="font-medium text-slate-200 whitespace-nowrap">
            {row.employeeName}
          </p>
          <p className="font-mono text-[10px] text-slate-400">
            {row.employeeCode} • {row.roleTitle}
          </p>
        </div>
      ),
    },
    {
      key: 'explanation',
      header: 'Constraint Check',
      render: (row) =>
        row.conflictReason ? (
          <p className="max-w-xs text-[11px] text-rose-300">
            {row.conflictReason}
          </p>
        ) : (
          <span className="text-[11px] text-emerald-400">
            All hard constraints satisfied
          </span>
        ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (row) => {
        const style =
          row.status === 'Assigned'
            ? 'border-emerald-500/30 bg-emerald-950/60 text-emerald-400'
            : row.status === 'Conflict'
              ? 'border-rose-500/30 bg-rose-950/60 text-rose-300'
              : 'border-amber-500/30 bg-[#221f1c] text-[#e4c698]';

        return (
          <span
            className={`inline-block rounded-full border px-2.5 py-0.5 text-[11px] font-medium whitespace-nowrap ${style}`}
          >
            {row.status}
          </span>
        );
      },
    },
    {
      key: 'action',
      header: 'Action',
      align: 'right',
      render: (row) => (
        <button
          type="button"
          onClick={() => {
            setReassignTarget(row);
            setSelectedStaffCode(ELIGIBLE_STAFF_POOL[0].empCode);
          }}
          className="rounded-lg border border-[#dfc090]/30 bg-[#dfc090]/10 px-3 py-1 text-[11px] font-medium text-[#e4c698] hover:bg-[#dfc090]/20 cursor-pointer"
        >
          {row.status === 'Assigned' ? 'Adjust' : 'Resolve / Assign'}
        </button>
      ),
    },
  ];

  const statusBadgeClass =
    scheduleStatus === 'Published'
      ? 'border-emerald-500/30 bg-emerald-950/60 text-emerald-400'
      : scheduleStatus === 'Under Review'
        ? 'border-sky-500/30 bg-sky-950/60 text-sky-300'
        : 'border-amber-500/30 bg-[#221f1c] text-[#e4c698]';

  return (
    <DashboardLayout
      portalLabel="Crew OS"
      breadcrumbSection="Smart Scheduling"
      breadcrumbPage="Roster Workspace"
      navSections={navSections}
      activeNav="Smart Scheduling"
      onSelectNav={handleSelectNav}
      searchPlaceholder="Search employee, shift, day..."
      searchQuery={searchQuery}
      onSearchChange={setSearchQuery}
      displayName={user?.name || 'Sarah Jenkins'}
      displayRole={user?.role || 'Manager'}
      offlineNotice={offlineNotice}
      signingOut={signingOut}
      onSignOut={handleSignOut}
    >
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[10px] font-semibold tracking-[0.16em] text-[#d4b483] uppercase">
            Module 4 • Smart Scheduling Workspace
          </p>
          <div className="mt-1 flex flex-wrap items-center gap-3">
            <h1 className="text-2xl font-bold tracking-tight text-white">
              Roster Generation &amp; Conflict Resolution
            </h1>
            <span
              className={`rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${statusBadgeClass}`}
            >
              {scheduleStatus}
            </span>
          </div>
          <p className="mt-0.5 text-xs text-slate-400">
            Configure shift requirements, generate rule-checked rosters, resolve
            conflicts, and publish schedules.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {scheduleStatus === 'Draft' && (
            <button
              type="button"
              onClick={handleSubmitForReview}
              className="rounded-xl border border-white/10 bg-[#111b30] px-4 py-2 text-xs font-medium text-slate-200 hover:border-white/25 cursor-pointer"
            >
              Submit for Review
            </button>
          )}
          <button
            type="button"
            onClick={handlePublishRoster}
            disabled={hasIssues || scheduleStatus === 'Published'}
            className="rounded-xl bg-[#dfc090] px-4 py-2 text-xs font-semibold text-[#0b1120] hover:bg-[#e8cca0] disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
          >
            {scheduleStatus === 'Published'
              ? 'Roster Published'
              : 'Publish Roster'}
          </button>
        </div>
      </div>

      {bannerMessage && (
        <div className="rounded-xl border border-[#dfc090]/30 bg-[#dfc090]/10 px-4 py-2.5 text-xs text-[#f2d9b3]">
          {bannerMessage}
        </div>
      )}

      {/* KPI Strip */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="rounded-2xl border border-white/[0.08] bg-[#0d1424]/95 p-4">
          <span className="text-[10px] font-semibold tracking-[0.14em] text-slate-400 uppercase">
            Total Shift Slots
          </span>
          <p className="mt-1.5 text-2xl font-bold text-white">
            {assignments.length}
          </p>
        </div>
        <div className="rounded-2xl border border-white/[0.08] bg-[#0d1424]/95 p-4">
          <span className="text-[10px] font-semibold tracking-[0.14em] text-slate-400 uppercase">
            Valid Assignments
          </span>
          <p className="mt-1.5 text-2xl font-bold text-emerald-400">
            {assignedCount}
          </p>
        </div>
        <div className="rounded-2xl border border-white/[0.08] bg-[#0d1424]/95 p-4">
          <span className="text-[10px] font-semibold tracking-[0.14em] text-slate-400 uppercase">
            Flagged Conflicts
          </span>
          <p
            className={`mt-1.5 text-2xl font-bold ${
              conflictCount > 0 ? 'text-rose-400' : 'text-emerald-400'
            }`}
          >
            {conflictCount}
          </p>
        </div>
        <div className="rounded-2xl border border-white/[0.08] bg-[#0d1424]/95 p-4">
          <span className="text-[10px] font-semibold tracking-[0.14em] text-slate-400 uppercase">
            Unfilled Slots
          </span>
          <p
            className={`mt-1.5 text-2xl font-bold ${
              unfilledCount > 0 ? 'text-[#e4c698]' : 'text-emerald-400'
            }`}
          >
            {unfilledCount}
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 rounded-xl border border-white/10 bg-[#0d1424] p-1.5 w-fit">
        {(
          [
            { id: 'configure', label: '1. Configure & Generate' },
            { id: 'roster', label: '2. Roster & Conflicts' },
            { id: 'calendar', label: '3. Schedule Calendar' },
          ] as const
        ).map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id)}
            className={`rounded-lg px-3.5 py-1.5 text-xs font-medium cursor-pointer ${
              tab === item.id
                ? 'bg-[#dfc090] text-[#0b1120]'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* Tab 1: Configure & Generate */}
      {tab === 'configure' && (
        <form
          onSubmit={handleGenerateRoster}
          className="grid grid-cols-1 gap-5 lg:grid-cols-2"
        >
          <section className="rounded-2xl border border-white/[0.08] bg-[#0d1424]/95 p-5 space-y-4">
            <h2 className="text-sm font-semibold text-white">
              Scheduling Scope &amp; Shift Requirements
            </h2>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-300">
                  Department
                </label>
                <select
                  value={department}
                  onChange={(e) => setDepartment(e.target.value)}
                  className="w-full rounded-xl border border-white/10 bg-[#090f1d] px-3 py-2 text-xs text-white focus:outline-none"
                >
                  <option value="Operations">Operations</option>
                  <option value="Line Maintenance">Line Maintenance</option>
                  <option value="Cabin Services">Cabin Services</option>
                  <option value="Station Logistics">Station Logistics</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-300">
                  Scheduling Period
                </label>
                <input
                  type="text"
                  value={cycle}
                  onChange={(e) => setCycle(e.target.value)}
                  className="w-full rounded-xl border border-white/10 bg-[#090f1d] px-3 py-2 text-xs text-white focus:outline-none"
                />
              </div>
            </div>

            <div className="space-y-2.5 pt-1">
              <p className="text-xs font-medium text-slate-300">
                Shift Patterns &amp; Headcount
              </p>
              {patterns.map((pat) => (
                <div
                  key={pat.id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-white/[0.06] bg-[#111b30] px-3.5 py-2.5"
                >
                  <div>
                    <p className="text-xs font-semibold text-white">
                      {pat.name}{' '}
                      <span className="font-mono text-[10px] text-slate-400">
                        ({pat.timeRange})
                      </span>
                    </p>
                    <p className="text-[10px] text-slate-400">
                      Skill: {pat.requiredSkill}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] text-slate-400">Staff:</span>
                    <input
                      type="number"
                      min={1}
                      max={15}
                      value={pat.requiredStaff}
                      onChange={(e) =>
                        handlePatternStaffChange(pat.id, Number(e.target.value))
                      }
                      className="w-14 rounded-lg border border-white/10 bg-[#090f1d] px-2 py-1 text-center text-xs text-white"
                    />
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className="rounded-2xl border border-white/[0.08] bg-[#0d1424]/95 p-5 flex flex-col justify-between gap-4">
            <div className="space-y-3">
              <h2 className="text-sm font-semibold text-white">
                Hard &amp; Soft Scheduling Rules
              </h2>
              {rules.map((rule) => (
                <label
                  key={rule.id}
                  className="flex items-start justify-between gap-3 rounded-xl border border-white/[0.06] bg-[#111b30] p-3 cursor-pointer"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-semibold text-white">
                        {rule.name}
                      </span>
                      <span
                        className={`rounded px-1.5 py-0.5 text-[9px] font-semibold ${
                          rule.level === 'Hard Constraint'
                            ? 'bg-rose-950/60 text-rose-300'
                            : 'bg-sky-950/60 text-sky-300'
                        }`}
                      >
                        {rule.level}
                      </span>
                    </div>
                    <p className="mt-0.5 text-[11px] text-slate-400">
                      {rule.description}
                    </p>
                  </div>
                  <input
                    type="checkbox"
                    checked={rule.enabled}
                    onChange={() => handleToggleRule(rule.id)}
                    className="mt-1 h-4 w-4 accent-[#dfc090] cursor-pointer"
                  />
                </label>
              ))}
            </div>

            <button
              type="submit"
              className="w-full rounded-xl bg-[#dfc090] py-2.5 text-xs font-semibold text-[#0b1120] hover:bg-[#e8cca0] cursor-pointer"
            >
              Generate Proposed Roster
            </button>
          </section>
        </form>
      )}

      {/* Tab 2: Roster & Conflicts */}
      {tab === 'roster' && (
        <div className="grid grid-cols-1 gap-5 xl:grid-cols-[1.65fr_1fr]">
          <section className="rounded-2xl border border-white/[0.08] bg-[#0d1424]/95 p-5 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-sm font-semibold text-white">
                  Proposed Roster ({department} • {cycle})
                </h2>
                <p className="text-xs text-slate-400">
                  Resolve all conflicts and unfilled slots to unlock publishing.
                </p>
              </div>
            </div>

            <DataTable
              columns={columns}
              rows={filteredAssignments}
              rowKey={(row) => row.id}
            />
          </section>

          <section className="rounded-2xl border border-white/[0.08] bg-[#0d1424]/95 p-5 space-y-4">
            <div>
              <h2 className="text-sm font-semibold text-white">
                Scheduling Engine Explanations
              </h2>
              <p className="text-xs text-slate-400">
                Why employees were assigned, skipped, or flagged
              </p>
            </div>

            <div className="space-y-3">
              {engineLogs.map((log) => {
                const badge =
                  log.decision === 'Assigned'
                    ? 'border-emerald-500/30 bg-emerald-950/60 text-emerald-400'
                    : log.decision === 'Flagged'
                      ? 'border-rose-500/30 bg-rose-950/60 text-rose-300'
                      : 'border-amber-500/30 bg-[#221f1c] text-[#e4c698]';

                return (
                  <div
                    key={log.id}
                    className="rounded-xl border border-white/[0.06] bg-[#111b30] p-3 space-y-1.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-white">
                        {log.employeeName}
                      </span>
                      <span
                        className={`rounded border px-2 py-0.5 text-[10px] font-medium ${badge}`}
                      >
                        {log.decision}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-400">{log.reason}</p>
                  </div>
                );
              })}
            </div>
          </section>
        </div>
      )}

      {/* Tab 3: Schedule Calendar */}
      {tab === 'calendar' && (
        <section className="rounded-2xl border border-white/[0.08] bg-[#0d1424]/95 p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-sm font-semibold text-white">
                Weekly Schedule Calendar ({department} • {cycle})
              </h2>
              <p className="text-xs text-slate-400">
                7-day operational shift view ({scheduleStatus})
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-7">
            {DAYS_ORDER.map((day) => {
              const dayShifts = assignments.filter((a) => a.day === day);
              return (
                <div
                  key={day}
                  className="rounded-xl border border-white/[0.07] bg-[#111b30]/80 p-3 space-y-2.5"
                >
                  <p className="border-b border-white/[0.07] pb-2 text-xs font-semibold text-[#e4c698]">
                    {day}
                  </p>
                  {dayShifts.length === 0 ? (
                    <p className="text-[11px] text-slate-500">No shifts</p>
                  ) : (
                    dayShifts.map((s) => (
                      <div
                        key={s.id}
                        className={`rounded-lg border p-2.5 text-[11px] space-y-1 ${
                          s.status === 'Assigned'
                            ? 'border-emerald-500/25 bg-emerald-950/30'
                            : s.status === 'Conflict'
                              ? 'border-rose-500/30 bg-rose-950/30'
                              : 'border-amber-500/30 bg-[#221f1c]'
                        }`}
                      >
                        <p className="font-semibold text-white">
                          {s.employeeName}
                        </p>
                        <p className="text-slate-300">{s.patternName}</p>
                        <p className="font-mono text-[10px] text-slate-400">
                          {s.timeRange}
                        </p>
                      </div>
                    ))
                  )}
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Reassign / Resolve Modal */}
      <Modal
        open={Boolean(reassignTarget)}
        title="Adjust Shift Assignment"
        subtitle={
          reassignTarget
            ? `${reassignTarget.day}, ${reassignTarget.date} • ${reassignTarget.patternName} (${reassignTarget.timeRange})`
            : ''
        }
        onClose={() => setReassignTarget(null)}
      >
        <form onSubmit={handleReassignSubmit} className="space-y-4">
          {reassignTarget?.conflictReason && (
            <div className="rounded-xl border border-rose-500/30 bg-rose-950/40 p-3 text-xs text-rose-300">
              {reassignTarget.conflictReason}
            </div>
          )}

          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-200">
              Select Eligible Crew Member
            </label>
            <select
              value={selectedStaffCode}
              onChange={(e) => setSelectedStaffCode(e.target.value)}
              className="w-full rounded-xl border border-white/10 bg-[#090f1d] px-3.5 py-2 text-xs text-white focus:border-[#dfc090]/60 focus:outline-none"
            >
              {ELIGIBLE_STAFF_POOL.map((staff) => (
                <option key={staff.empCode} value={staff.empCode}>
                  {staff.name} ({staff.empCode}) - {staff.roleTitle}
                </option>
              ))}
            </select>
          </div>

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setReassignTarget(null)}
              className="rounded-xl border border-white/10 bg-[#111b30] px-4 py-2 text-xs font-medium text-slate-300 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-xl bg-[#dfc090] px-4 py-2 text-xs font-semibold text-[#0b1120] hover:bg-[#e8cca0] cursor-pointer"
            >
              Confirm Assignment
            </button>
          </div>
        </form>
      </Modal>
    </DashboardLayout>
  );
}
