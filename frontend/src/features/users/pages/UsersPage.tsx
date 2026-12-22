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
import type { UserRole } from '../../../types/auth';
import {
  INITIAL_SYSTEM_USERS,
  type AccountStatus,
  type SystemUserRecord,
} from '../types/user';

const PAGE_SIZE = 5;

const NAV_SECTIONS: NavSection[] = [
  {
    title: 'Core Operations',
    items: [
      { label: 'Dashboard' },
      { label: 'User Management' },
      { label: 'Employee Management' },
    ],
  },
];

export function UsersPage() {
  const navigate = useNavigate();
  const { user, offlineNotice, logout } = useAuth();
  const [signingOut, setSigningOut] = useState(false);

  const [users, setUsers] = useState<SystemUserRecord[]>(INITIAL_SYSTEM_USERS);
  const [searchQuery, setSearchQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [page, setPage] = useState(1);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<SystemUserRecord | null>(null);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState<UserRole>('Employee');
  const [department, setDepartment] = useState('Operations');
  const [status, setStatus] = useState<AccountStatus>('Active');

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
  }

  function openCreateModal() {
    setEditingUser(null);
    setName('');
    setEmail('');
    setRole('Employee');
    setDepartment('Operations');
    setStatus('Active');
    setModalOpen(true);
  }

  function openEditModal(record: SystemUserRecord) {
    setEditingUser(record);
    setName(record.name);
    setEmail(record.email);
    setRole(record.role);
    setDepartment(record.department);
    setStatus(record.status);
    setModalOpen(true);
  }

  function handleSaveUser(e: FormEvent) {
    e.preventDefault();
    if (!name.trim() || !email.trim()) return;

    if (editingUser) {
      setUsers((prev) =>
        prev.map((u) =>
          u.id === editingUser.id
            ? {
                ...u,
                name: name.trim(),
                email: email.trim(),
                role,
                department,
                status,
              }
            : u
        )
      );
    } else {
      setUsers((prev) => [
        {
          id: `USR-0${prev.length + 1}`,
          name: name.trim(),
          email: email.trim(),
          role,
          department,
          status,
          lastActive: 'Just created',
        },
        ...prev,
      ]);
    }
    setModalOpen(false);
  }

  function toggleStatus(record: SystemUserRecord) {
    setUsers((prev) =>
      prev.map((u) =>
        u.id === record.id
          ? { ...u, status: u.status === 'Active' ? 'Disabled' : 'Active' }
          : u
      )
    );
  }

  const filteredUsers = users.filter((u) => {
    const q = searchQuery.trim().toLowerCase();
    const matchesSearch =
      !q ||
      u.name.toLowerCase().includes(q) ||
      u.email.toLowerCase().includes(q) ||
      u.department.toLowerCase().includes(q);
    const matchesRole = roleFilter === 'All' || u.role === roleFilter;
    const matchesStatus = statusFilter === 'All' || u.status === statusFilter;
    return matchesSearch && matchesRole && matchesStatus;
  });

  const totalPages = Math.max(1, Math.ceil(filteredUsers.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginatedRows = filteredUsers.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE
  );

  const columns: Column<SystemUserRecord>[] = [
    {
      key: 'user',
      header: 'User',
      render: (u) => {
        const initials = u.name
          .split(/\s+/)
          .map((p) => p[0])
          .join('')
          .slice(0, 2)
          .toUpperCase();
        return (
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-white/10 bg-[#182238] text-[11px] font-semibold text-[#e4c698]">
              {initials}
            </div>
            <div>
              <p className="font-medium text-white whitespace-nowrap">
                {u.name}
              </p>
              <p className="font-mono text-[10px] text-slate-400">{u.email}</p>
            </div>
          </div>
        );
      },
    },
    {
      key: 'role',
      header: 'Role',
      render: (u) => (
        <span className="rounded-full border border-amber-500/25 bg-[#221f1c] px-2.5 py-0.5 text-[11px] font-medium text-[#e4c698] whitespace-nowrap">
          {u.role}
        </span>
      ),
    },
    {
      key: 'department',
      header: 'Department',
      render: (u) => (
        <span className="text-slate-300 whitespace-nowrap">{u.department}</span>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (u) => (
        <span
          className={`inline-flex items-center gap-1.5 text-[11px] font-medium ${
            u.status === 'Active' ? 'text-emerald-400' : 'text-slate-500'
          }`}
        >
          <span
            className={`h-1.5 w-1.5 rounded-full ${
              u.status === 'Active' ? 'bg-emerald-400' : 'bg-slate-500'
            }`}
          />
          {u.status}
        </span>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      align: 'right',
      render: (u) => (
        <div className="inline-flex items-center gap-2 whitespace-nowrap">
          <button
            type="button"
            onClick={() => openEditModal(u)}
            className="rounded-lg border border-[#dfc090]/30 bg-[#dfc090]/10 px-2.5 py-1 text-[11px] font-medium text-[#e4c698] hover:bg-[#dfc090]/20 cursor-pointer"
          >
            Edit Role
          </button>
          <button
            type="button"
            onClick={() => toggleStatus(u)}
            className="rounded-lg border border-white/10 bg-[#111b30] px-2.5 py-1 text-[11px] text-slate-300 hover:text-white cursor-pointer"
          >
            {u.status === 'Active' ? 'Disable' : 'Enable'}
          </button>
        </div>
      ),
    },
  ];

  return (
    <DashboardLayout
      portalLabel="Crew OS"
      breadcrumbSection="System Administration"
      breadcrumbPage="User Management"
      navSections={NAV_SECTIONS}
      activeNav="User Management"
      onSelectNav={handleSelectNav}
      searchPlaceholder="Search users, emails, roles..."
      searchQuery={searchQuery}
      onSearchChange={(val) => {
        setSearchQuery(val);
        setPage(1);
      }}
      displayName={user?.name || 'Marcus Vance'}
      displayRole={user?.role || 'Administrator'}
      offlineNotice={offlineNotice}
      signingOut={signingOut}
      onSignOut={handleSignOut}
    >
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[10px] font-semibold tracking-[0.16em] text-[#d4b483] uppercase">
            Module 2 • Administrator Access Control
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-white">
            User Accounts &amp; Role Management
          </h1>
          <p className="mt-0.5 text-xs text-slate-400">
            Provision system accounts, assign RBAC roles, and manage access
            status.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          className="rounded-xl bg-[#dfc090] px-4 py-2 text-xs font-semibold text-[#0b1120] hover:bg-[#e8cca0] cursor-pointer"
        >
          + Create User
        </button>
      </div>

      <section className="rounded-2xl border border-white/[0.08] bg-[#0d1424]/95 p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2.5">
            <select
              value={roleFilter}
              onChange={(e) => {
                setRoleFilter(e.target.value);
                setPage(1);
              }}
              className="rounded-xl border border-white/10 bg-[#090f1d] px-3 py-1.5 text-xs text-slate-200 focus:border-[#dfc090]/60 focus:outline-none"
            >
              <option value="All">All Roles</option>
              <option value="Administrator">Administrator</option>
              <option value="HR">HR</option>
              <option value="Manager">Manager</option>
              <option value="Employee">Employee</option>
            </select>

            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setPage(1);
              }}
              className="rounded-xl border border-white/10 bg-[#090f1d] px-3 py-1.5 text-xs text-slate-200 focus:border-[#dfc090]/60 focus:outline-none"
            >
              <option value="All">All Statuses</option>
              <option value="Active">Active</option>
              <option value="Disabled">Disabled</option>
            </select>
          </div>

          <span className="text-xs text-slate-400">
            Showing <strong className="text-white">{filteredUsers.length}</strong>{' '}
            accounts
          </span>
        </div>

        <DataTable
          columns={columns}
          rows={paginatedRows}
          rowKey={(u) => u.id}
          page={safePage}
          totalPages={totalPages}
          totalItems={filteredUsers.length}
          onPageChange={setPage}
        />
      </section>

      <Modal
        open={modalOpen}
        title={editingUser ? 'Edit User Role & Access' : 'Create System User'}
        onClose={() => setModalOpen(false)}
      >
        <form onSubmit={handleSaveUser} className="space-y-3.5">
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-200">
              Full Name
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full rounded-xl border border-white/10 bg-[#090f1d] px-3.5 py-2 text-xs text-white focus:border-[#dfc090]/60 focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-200">
              Work Email
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-xl border border-white/10 bg-[#090f1d] px-3.5 py-2 text-xs text-white focus:border-[#dfc090]/60 focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-200">
                Role
              </label>
              <select
                value={role}
                onChange={(e) => setRole(e.target.value as UserRole)}
                className="w-full rounded-xl border border-white/10 bg-[#090f1d] px-2.5 py-2 text-xs text-white focus:outline-none"
              >
                <option value="Administrator">Administrator</option>
                <option value="HR">HR</option>
                <option value="Manager">Manager</option>
                <option value="Employee">Employee</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-200">
                Department
              </label>
              <input
                type="text"
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                className="w-full rounded-xl border border-white/10 bg-[#090f1d] px-2.5 py-2 text-xs text-white focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-200">
                Status
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as AccountStatus)}
                className="w-full rounded-xl border border-white/10 bg-[#090f1d] px-2.5 py-2 text-xs text-white focus:outline-none"
              >
                <option value="Active">Active</option>
                <option value="Disabled">Disabled</option>
              </select>
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="rounded-xl border border-white/10 bg-[#111b30] px-4 py-2 text-xs font-medium text-slate-300 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-xl bg-[#dfc090] px-4 py-2 text-xs font-semibold text-[#0b1120] hover:bg-[#e8cca0] cursor-pointer"
            >
              {editingUser ? 'Save Changes' : 'Create User'}
            </button>
          </div>
        </form>
      </Modal>
    </DashboardLayout>
  );
}
