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
import { INITIAL_LEAVE_REQUESTS } from '../data/mockLeave';
import type {
  LeaveRequestRecord,
  LeaveStatus,
  LeaveType,
} from '../types/leave';

const PAGE_SIZE = 5;

export function LeavePage() {
  const navigate = useNavigate();
  const { user, offlineNotice, logout } = useAuth();
  const [signingOut, setSigningOut] = useState(false);

  const [requests, setRequests] = useState<LeaveRequestRecord[]>(
    INITIAL_LEAVE_REQUESTS
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | LeaveStatus>('All');
  const [page, setPage] = useState(1);

  const [applyModalOpen, setApplyModalOpen] = useState(false);
  const [leaveType, setLeaveType] = useState<LeaveType>('Annual Leave');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [reason, setReason] = useState('');

  const [reviewing, setReviewing] = useState<LeaveRequestRecord | null>(null);
  const [reviewComment, setReviewComment] = useState('');

  const isEmployee = user?.role === 'Employee';
  const canApprove =
    user?.role === 'HR' ||
    user?.role === 'Manager' ||
    user?.role === 'Administrator';

  const navSections: NavSection[] = [
    {
      title: 'Core Operations',
      items: [
        { label: 'Dashboard' },
        ...(canApprove ? [{ label: 'Employee Management' }] : []),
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
    if (label === 'My Availability' || label === 'Availability & Leave') {
      navigate(ROUTES.AVAILABILITY);
    }
  }

  function handleSubmitLeave(e: FormEvent) {
    e.preventDefault();
    if (!startDate || !endDate) return;

    const startMs = new Date(startDate).getTime();
    const endMs = new Date(endDate).getTime();
    const days = Math.max(1, Math.round((endMs - startMs) / 86400000) + 1);

    const created: LeaveRequestRecord = {
      id: `LV-${100 + requests.length + 1}`,
      empCode: 'EMP-4829',
      employeeName: user?.name || 'Alex Rivera',
      department: 'Operations',
      type: leaveType,
      startDate,
      endDate,
      days,
      reason: reason.trim() || 'Requested via CrewX portal',
      status: 'Pending',
      submittedAt: new Date().toISOString().slice(0, 10),
    };

    setRequests((prev) => [created, ...prev]);
    setStartDate('');
    setEndDate('');
    setReason('');
    setApplyModalOpen(false);
  }

  function handleDecision(decision: 'Approved' | 'Rejected') {
    if (!reviewing) return;
    setRequests((prev) =>
      prev.map((req) =>
        req.id === reviewing.id
          ? {
              ...req,
              status: decision,
              reviewerComment:
                reviewComment.trim() ||
                `${decision} by ${user?.name || 'Reviewer'}`,
            }
          : req
      )
    );
    setReviewing(null);
    setReviewComment('');
  }

  const scopedRequests = isEmployee
    ? requests.filter((r) => r.empCode === 'EMP-4829')
    : requests;

  const filteredRequests = scopedRequests.filter((req) => {
    const q = searchQuery.trim().toLowerCase();
    const matchesSearch =
      !q ||
      req.employeeName.toLowerCase().includes(q) ||
      req.department.toLowerCase().includes(q) ||
      req.type.toLowerCase().includes(q) ||
      req.reason.toLowerCase().includes(q);
    const matchesStatus = statusFilter === 'All' || req.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const totalPages = Math.max(1, Math.ceil(filteredRequests.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginatedRows = filteredRequests.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE
  );

  const pendingCount = scopedRequests.filter(
    (r) => r.status === 'Pending'
  ).length;
  const approvedCount = scopedRequests.filter(
    (r) => r.status === 'Approved'
  ).length;
  const rejectedCount = scopedRequests.filter(
    (r) => r.status === 'Rejected'
  ).length;

  const columns: Column<LeaveRequestRecord>[] = [
    {
      key: 'employee',
      header: 'Employee',
      render: (req) => (
        <div>
          <p className="font-medium text-white whitespace-nowrap">
            {req.employeeName}
          </p>
          <p className="text-[10px] text-slate-400">
            {req.empCode} • {req.department}
          </p>
        </div>
      ),
    },
    {
      key: 'dates',
      header: 'Leave & Dates',
      render: (req) => (
        <div>
          <p className="text-slate-200 whitespace-nowrap">
            {req.type} ({req.days} {req.days === 1 ? 'day' : 'days'})
          </p>
          <p className="font-mono text-[10px] text-slate-400">
            {req.startDate} to {req.endDate}
          </p>
        </div>
      ),
    },
    {
      key: 'reason',
      header: 'Reason / Note',
      render: (req) => (
        <div className="max-w-xs">
          <p className="truncate text-slate-300">{req.reason}</p>
          {req.reviewerComment && (
            <p className="truncate text-[10px] text-slate-500">
              Review: {req.reviewerComment}
            </p>
          )}
        </div>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (req) => {
        const style =
          req.status === 'Approved'
            ? 'border-emerald-500/30 bg-emerald-950/60 text-emerald-400'
            : req.status === 'Rejected'
              ? 'border-rose-500/30 bg-rose-950/60 text-rose-300'
              : 'border-amber-500/30 bg-[#221f1c] text-[#e4c698]';

        return (
          <span
            className={`inline-block rounded-full border px-2.5 py-0.5 text-[11px] font-medium whitespace-nowrap ${style}`}
          >
            {req.status}
          </span>
        );
      },
    },
    {
      key: 'actions',
      header: 'Action',
      align: 'right',
      render: (req) =>
        canApprove && req.status === 'Pending' ? (
          <button
            type="button"
            onClick={() => {
              setReviewing(req);
              setReviewComment('');
            }}
            className="rounded-lg border border-[#dfc090]/30 bg-[#dfc090]/10 px-3 py-1 text-[11px] font-medium text-[#e4c698] hover:bg-[#dfc090]/20 cursor-pointer"
          >
            Review
          </button>
        ) : (
          <span className="text-[11px] text-slate-500">{req.submittedAt}</span>
        ),
    },
  ];

  return (
    <DashboardLayout
      portalLabel={isEmployee ? 'Employee Portal' : 'Crew OS'}
      breadcrumbSection="Leave & Time Off"
      breadcrumbPage={isEmployee ? 'My Leave Requests' : 'Leave Management'}
      navSections={navSections}
      activeNav={isEmployee ? 'My Leave Requests' : 'Leave Management'}
      onSelectNav={handleSelectNav}
      searchPlaceholder="Search employee, type, reason..."
      searchQuery={searchQuery}
      onSearchChange={(val) => {
        setSearchQuery(val);
        setPage(1);
      }}
      displayName={user?.name || 'Alex Rivera'}
      displayRole={user?.role || 'Employee'}
      offlineNotice={offlineNotice}
      signingOut={signingOut}
      onSignOut={handleSignOut}
    >
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[10px] font-semibold tracking-[0.16em] text-[#d4b483] uppercase">
            Module 3 • Leave Requests &amp; Approvals
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-white">
            {isEmployee ? 'My Leave Requests' : 'Leave Approval Queue'}
          </h1>
          <p className="mt-0.5 text-xs text-slate-400">
            {isEmployee
              ? 'Submit leave applications and track manager/HR decisions.'
              : 'Review team leave filings and verify operational coverage before approval.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => navigate(ROUTES.AVAILABILITY)}
            className="rounded-xl border border-white/10 bg-[#111b30] px-4 py-2 text-xs font-medium text-slate-200 hover:border-white/25 cursor-pointer"
          >
            View Availability
          </button>
          <button
            type="button"
            onClick={() => setApplyModalOpen(true)}
            className="rounded-xl bg-[#dfc090] px-4 py-2 text-xs font-semibold text-[#0b1120] hover:bg-[#e8cca0] cursor-pointer"
          >
            + Request Leave
          </button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-white/[0.08] bg-[#0d1424]/95 p-5">
          <span className="text-[10px] font-semibold tracking-[0.14em] text-slate-400 uppercase">
            Pending Review
          </span>
          <p className="mt-2 text-3xl font-bold text-[#e4c698]">
            {pendingCount}
          </p>
        </div>
        <div className="rounded-2xl border border-white/[0.08] bg-[#0d1424]/95 p-5">
          <span className="text-[10px] font-semibold tracking-[0.14em] text-slate-400 uppercase">
            Approved Requests
          </span>
          <p className="mt-2 text-3xl font-bold text-emerald-400">
            {approvedCount}
          </p>
        </div>
        <div className="rounded-2xl border border-white/[0.08] bg-[#0d1424]/95 p-5">
          <span className="text-[10px] font-semibold tracking-[0.14em] text-slate-400 uppercase">
            {isEmployee ? 'Available Leave Balance' : 'Rejected Requests'}
          </span>
          <p className="mt-2 text-3xl font-bold text-white">
            {isEmployee ? '14 Days' : rejectedCount}
          </p>
        </div>
      </div>

      <section className="rounded-2xl border border-white/[0.08] bg-[#0d1424]/95 p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex rounded-xl border border-white/10 bg-[#090f1d] p-1">
            {(['All', 'Pending', 'Approved', 'Rejected'] as const).map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => {
                  setStatusFilter(s);
                  setPage(1);
                }}
                className={`rounded-lg px-3 py-1 text-xs font-medium cursor-pointer ${
                  statusFilter === s
                    ? 'bg-[#dfc090] text-[#0b1120]'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                {s}
              </button>
            ))}
          </div>

          <span className="text-xs text-slate-400">
            Showing{' '}
            <strong className="text-white">{filteredRequests.length}</strong>{' '}
            {filteredRequests.length === 1 ? 'request' : 'requests'}
          </span>
        </div>

        <DataTable
          columns={columns}
          rows={paginatedRows}
          rowKey={(req) => req.id}
          page={safePage}
          totalPages={totalPages}
          totalItems={filteredRequests.length}
          onPageChange={setPage}
        />
      </section>

      {/* Request Leave Modal */}
      <Modal
        open={applyModalOpen}
        title="Submit Leave Request"
        subtitle="Your manager or HR will review this filing."
        onClose={() => setApplyModalOpen(false)}
      >
        <form onSubmit={handleSubmitLeave} className="space-y-3.5">
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-200">
              Leave Type
            </label>
            <select
              value={leaveType}
              onChange={(e) => setLeaveType(e.target.value as LeaveType)}
              className="w-full rounded-xl border border-white/10 bg-[#090f1d] px-3.5 py-2 text-xs text-white focus:border-[#dfc090]/60 focus:outline-none"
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
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full rounded-xl border border-white/10 bg-[#090f1d] px-3 py-2 text-xs text-white focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-200">
                End Date
              </label>
              <input
                type="date"
                required
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="w-full rounded-xl border border-white/10 bg-[#090f1d] px-3 py-2 text-xs text-white focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-200">
              Reason
            </label>
            <textarea
              rows={3}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Brief reason for leave..."
              className="w-full rounded-xl border border-white/10 bg-[#090f1d] px-3.5 py-2 text-xs text-white focus:outline-none"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setApplyModalOpen(false)}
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
      </Modal>

      {/* Review Leave Modal */}
      <Modal
        open={Boolean(reviewing)}
        title="Review Leave Request"
        subtitle={
          reviewing
            ? `${reviewing.employeeName} (${reviewing.empCode}) • ${reviewing.type}`
            : ''
        }
        onClose={() => setReviewing(null)}
      >
        {reviewing && (
          <div className="space-y-4 text-xs">
            <div className="rounded-xl border border-white/[0.07] bg-[#111b30] p-3.5 space-y-1.5">
              <p className="text-slate-300">
                Dates:{' '}
                <strong className="text-white">
                  {reviewing.startDate} to {reviewing.endDate}
                </strong>{' '}
                ({reviewing.days} {reviewing.days === 1 ? 'day' : 'days'})
              </p>
              <p className="text-slate-400">Reason: {reviewing.reason}</p>
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-slate-200">
                Reviewer Comment (Optional)
              </label>
              <textarea
                rows={2}
                value={reviewComment}
                onChange={(e) => setReviewComment(e.target.value)}
                placeholder="Add approval note or rejection reason..."
                className="w-full rounded-xl border border-white/10 bg-[#090f1d] px-3.5 py-2 text-xs text-white focus:outline-none"
              />
            </div>

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => handleDecision('Rejected')}
                className="rounded-xl border border-rose-500/30 bg-rose-950/50 px-4 py-2 text-xs font-medium text-rose-300 hover:bg-rose-950 cursor-pointer"
              >
                Reject
              </button>
              <button
                type="button"
                onClick={() => handleDecision('Approved')}
                className="rounded-xl border border-emerald-500/30 bg-emerald-950/60 px-4 py-2 text-xs font-medium text-emerald-400 hover:bg-emerald-950 cursor-pointer"
              >
                Approve
              </button>
            </div>
          </div>
        )}
      </Modal>
    </DashboardLayout>
  );
}
