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
  INITIAL_DEPARTMENTS,
  INITIAL_EMPLOYEES,
  INITIAL_TEAMS,
} from '../data/mockWorkforce';
import type {
  Department,
  Employee,
  EmployeeStatus,
  Team,
} from '../types/employee';

const PAGE_SIZE = 5;

export function EmployeesPage() {
  const navigate = useNavigate();
  const { user, offlineNotice, logout } = useAuth();
  const [signingOut, setSigningOut] = useState(false);

  const [tab, setTab] = useState<'directory' | 'departments'>('directory');
  const [searchQuery, setSearchQuery] = useState('');
  const [deptFilter, setDeptFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [page, setPage] = useState(1);

  const [employees, setEmployees] = useState<Employee[]>(INITIAL_EMPLOYEES);
  const [departments, setDepartments] =
    useState<Department[]>(INITIAL_DEPARTMENTS);
  const [teams, setTeams] = useState<Team[]>(INITIAL_TEAMS);

  const [selectedEmployee, setSelectedEmployee] = useState<Employee | null>(
    null
  );
  const [formModalOpen, setFormModalOpen] = useState(false);
  const [editingEmployee, setEditingEmployee] = useState<Employee | null>(null);

  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [empCode, setEmpCode] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [roleTitle, setRoleTitle] = useState('');
  const [departmentId, setDepartmentId] = useState('DEP-01');
  const [teamId, setTeamId] = useState('TM-01');
  const [status, setStatus] = useState<EmployeeStatus>('Active');

  const [deptModalOpen, setDeptModalOpen] = useState(false);
  const [newDeptName, setNewDeptName] = useState('');
  const [newDeptLead, setNewDeptLead] = useState('');
  const [newTeamName, setNewTeamName] = useState('');
  const [newTeamDeptId, setNewTeamDeptId] = useState('DEP-01');

  const canManage = user?.role === 'HR' || user?.role === 'Administrator';

  const navSections: NavSection[] = [
    {
      title: 'Core Operations',
      items: [
        { label: 'Dashboard' },
        { label: 'Employee Management' },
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
    if (label === 'User Management') navigate(ROUTES.USERS);
  }

  function openCreateModal() {
    setEditingEmployee(null);
    setFirstName('');
    setLastName('');
    setEmpCode(`EMP-${Math.floor(1000 + Math.random() * 9000)}`);
    setEmail('');
    setPhone('');
    setRoleTitle('');
    setDepartmentId(departments[0]?.id || 'DEP-01');
    setTeamId(teams[0]?.id || 'TM-01');
    setStatus('Active');
    setFormModalOpen(true);
  }

  function openEditModal(emp: Employee) {
    setEditingEmployee(emp);
    setFirstName(emp.firstName);
    setLastName(emp.lastName);
    setEmpCode(emp.empCode);
    setEmail(emp.email);
    setPhone(emp.phone);
    setRoleTitle(emp.roleTitle);
    setDepartmentId(emp.departmentId);
    setTeamId(emp.teamId);
    setStatus(emp.status);
    setFormModalOpen(true);
  }

  function handleSaveEmployee(e: FormEvent) {
    e.preventDefault();
    const dept = departments.find((d) => d.id === departmentId);
    const team = teams.find((t) => t.id === teamId);

    const record: Employee = {
      id: editingEmployee?.id || String(Date.now()),
      empCode: empCode.trim(),
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      email: email.trim(),
      phone: phone.trim(),
      roleTitle: roleTitle.trim(),
      departmentId,
      departmentName: dept?.name || 'Operations',
      teamId,
      teamName: team?.name || 'Unassigned',
      hireDate:
        editingEmployee?.hireDate || new Date().toISOString().slice(0, 10),
      status,
    };

    if (editingEmployee) {
      setEmployees((prev) =>
        prev.map((item) => (item.id === editingEmployee.id ? record : item))
      );
      if (selectedEmployee?.id === editingEmployee.id) {
        setSelectedEmployee(record);
      }
    } else {
      setEmployees((prev) => [record, ...prev]);
    }
    setFormModalOpen(false);
  }

  function handleToggleStatus(emp: Employee) {
    const nextStatus: EmployeeStatus =
      emp.status === 'Inactive' ? 'Active' : 'Inactive';
    setEmployees((prev) =>
      prev.map((item) =>
        item.id === emp.id ? { ...item, status: nextStatus } : item
      )
    );
    if (selectedEmployee?.id === emp.id) {
      setSelectedEmployee({ ...emp, status: nextStatus });
    }
  }

  function handleAddDepartmentOrTeam(e: FormEvent) {
    e.preventDefault();
    if (newDeptName.trim()) {
      const id = `DEP-0${departments.length + 1}`;
      setDepartments((prev) => [
        ...prev,
        {
          id,
          name: newDeptName.trim(),
          lead: newDeptLead.trim() || 'Unassigned',
        },
      ]);
      setNewDeptName('');
      setNewDeptLead('');
    }
    if (newTeamName.trim()) {
      const dept = departments.find((d) => d.id === newTeamDeptId);
      setTeams((prev) => [
        ...prev,
        {
          id: `TM-0${teams.length + 1}`,
          name: newTeamName.trim(),
          departmentId: newTeamDeptId,
          departmentName: dept?.name || 'Operations',
        },
      ]);
      setNewTeamName('');
    }
    setDeptModalOpen(false);
  }

  const filteredEmployees = employees.filter((emp) => {
    const q = searchQuery.trim().toLowerCase();
    const matchesSearch =
      !q ||
      `${emp.firstName} ${emp.lastName}`.toLowerCase().includes(q) ||
      emp.empCode.toLowerCase().includes(q) ||
      emp.roleTitle.toLowerCase().includes(q) ||
      emp.email.toLowerCase().includes(q);
    const matchesDept =
      deptFilter === 'All' || emp.departmentName === deptFilter;
    const matchesStatus = statusFilter === 'All' || emp.status === statusFilter;
    return matchesSearch && matchesDept && matchesStatus;
  });

  const totalPages = Math.max(1, Math.ceil(filteredEmployees.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginatedRows = filteredEmployees.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE
  );

  const columns: Column<Employee>[] = [
    {
      key: 'name',
      header: 'Employee',
      render: (emp) => {
        const initials = `${emp.firstName[0] || ''}${emp.lastName[0] || ''}`;
        return (
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-white/10 bg-[#182238] text-[11px] font-semibold text-[#e4c698]">
              {initials}
            </div>
            <div>
              <p className="font-medium text-white whitespace-nowrap">
                {emp.firstName} {emp.lastName}
              </p>
              <p className="font-mono text-[10px] text-slate-400">
                {emp.empCode}
              </p>
            </div>
          </div>
        );
      },
    },
    {
      key: 'role',
      header: 'Role & Team',
      render: (emp) => (
        <div>
          <p className="text-slate-200 whitespace-nowrap">{emp.roleTitle}</p>
          <p className="text-[10px] text-slate-400">
            {emp.departmentName} • {emp.teamName}
          </p>
        </div>
      ),
    },
    {
      key: 'email',
      header: 'Contact',
      render: (emp) => (
        <div>
          <p className="font-mono text-[11px] text-slate-300">{emp.email}</p>
          <p className="text-[10px] text-slate-500">{emp.phone}</p>
        </div>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (emp) => {
        const style =
          emp.status === 'Active'
            ? 'border-emerald-500/30 bg-emerald-950/60 text-emerald-400'
            : emp.status === 'On Leave'
              ? 'border-amber-500/30 bg-[#221f1c] text-[#e4c698]'
              : 'border-white/10 bg-[#141c2f] text-slate-400';

        return (
          <span
            className={`inline-block rounded-full border px-2.5 py-0.5 text-[11px] font-medium whitespace-nowrap ${style}`}
          >
            {emp.status}
          </span>
        );
      },
    },
    {
      key: 'actions',
      header: 'Actions',
      align: 'right',
      render: (emp) => (
        <div className="inline-flex items-center gap-2 whitespace-nowrap">
          <button
            type="button"
            onClick={() => setSelectedEmployee(emp)}
            className="rounded-lg border border-white/10 bg-[#111b30] px-2.5 py-1 text-[11px] text-slate-300 hover:text-white cursor-pointer"
          >
            Details
          </button>
          {canManage && (
            <button
              type="button"
              onClick={() => openEditModal(emp)}
              className="rounded-lg border border-[#dfc090]/30 bg-[#dfc090]/10 px-2.5 py-1 text-[11px] font-medium text-[#e4c698] hover:bg-[#dfc090]/20 cursor-pointer"
            >
              Edit
            </button>
          )}
        </div>
      ),
    },
  ];

  return (
    <DashboardLayout
      portalLabel="Workforce"
      breadcrumbSection="Workforce Management"
      breadcrumbPage="Employee Directory"
      navSections={navSections}
      activeNav="Employee Management"
      onSelectNav={handleSelectNav}
      searchPlaceholder="Search name, ID, role, email..."
      searchQuery={searchQuery}
      onSearchChange={(val) => {
        setSearchQuery(val);
        setPage(1);
      }}
      displayName={user?.name || 'Rachel Morgan'}
      displayRole={user?.role || 'HR'}
      offlineNotice={offlineNotice}
      signingOut={signingOut}
      onSignOut={handleSignOut}
    >
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[10px] font-semibold tracking-[0.16em] text-[#d4b483] uppercase">
            Module 2 • Workforce Records
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-white">
            Employee &amp; Department Management
          </h1>
          <p className="mt-0.5 text-xs text-slate-400">
            Manage employee profiles, department assignments, and operational
            teams.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="flex rounded-xl border border-white/10 bg-[#0d1424] p-1">
            <button
              type="button"
              onClick={() => setTab('directory')}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium cursor-pointer ${
                tab === 'directory'
                  ? 'bg-[#dfc090] text-[#0b1120]'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              Directory ({employees.length})
            </button>
            <button
              type="button"
              onClick={() => setTab('departments')}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium cursor-pointer ${
                tab === 'departments'
                  ? 'bg-[#dfc090] text-[#0b1120]'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              Departments &amp; Teams ({departments.length})
            </button>
          </div>

          {canManage && tab === 'directory' && (
            <button
              type="button"
              onClick={openCreateModal}
              className="rounded-xl bg-[#dfc090] px-4 py-2 text-xs font-semibold text-[#0b1120] hover:bg-[#e8cca0] cursor-pointer"
            >
              + Add Employee
            </button>
          )}
          {canManage && tab === 'departments' && (
            <button
              type="button"
              onClick={() => setDeptModalOpen(true)}
              className="rounded-xl bg-[#dfc090] px-4 py-2 text-xs font-semibold text-[#0b1120] hover:bg-[#e8cca0] cursor-pointer"
            >
              + Add Dept / Team
            </button>
          )}
        </div>
      </div>

      {tab === 'directory' ? (
        <section className="rounded-2xl border border-white/[0.08] bg-[#0d1424]/95 p-5 space-y-4">
          {/* Filters */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2.5">
              <select
                value={deptFilter}
                onChange={(e) => {
                  setDeptFilter(e.target.value);
                  setPage(1);
                }}
                className="rounded-xl border border-white/10 bg-[#090f1d] px-3 py-1.5 text-xs text-slate-200 focus:border-[#dfc090]/60 focus:outline-none"
              >
                <option value="All">All Departments</option>
                {departments.map((d) => (
                  <option key={d.id} value={d.name}>
                    {d.name}
                  </option>
                ))}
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
                <option value="On Leave">On Leave</option>
                <option value="Inactive">Inactive</option>
              </select>
            </div>

            <span className="text-xs text-slate-400">
              Showing{' '}
              <strong className="text-white">{filteredEmployees.length}</strong>{' '}
              matching employees
            </span>
          </div>

          <DataTable
            columns={columns}
            rows={paginatedRows}
            rowKey={(emp) => emp.id}
            page={safePage}
            totalPages={totalPages}
            totalItems={filteredEmployees.length}
            onPageChange={setPage}
          />
        </section>
      ) : (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          {/* Departments */}
          <section className="rounded-2xl border border-white/[0.08] bg-[#0d1424]/95 p-5 space-y-4">
            <h2 className="text-sm font-semibold text-white">Departments</h2>
            <div className="space-y-2.5">
              {departments.map((dept) => {
                const memberCount = employees.filter(
                  (e) => e.departmentId === dept.id
                ).length;
                return (
                  <div
                    key={dept.id}
                    className="flex items-center justify-between rounded-xl border border-white/[0.06] bg-[#111b30] px-4 py-3"
                  >
                    <div>
                      <p className="text-xs font-semibold text-white">
                        {dept.name}
                      </p>
                      <p className="text-[11px] text-slate-400">
                        Lead: {dept.lead}
                      </p>
                    </div>
                    <span className="rounded-full border border-white/10 bg-[#172238] px-2.5 py-0.5 text-[11px] text-[#e4c698]">
                      {memberCount} staff
                    </span>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Teams */}
          <section className="rounded-2xl border border-white/[0.08] bg-[#0d1424]/95 p-5 space-y-4">
            <h2 className="text-sm font-semibold text-white">
              Operational Teams
            </h2>
            <div className="space-y-2.5">
              {teams.map((team) => {
                const memberCount = employees.filter(
                  (e) => e.teamId === team.id
                ).length;
                return (
                  <div
                    key={team.id}
                    className="flex items-center justify-between rounded-xl border border-white/[0.06] bg-[#111b30] px-4 py-3"
                  >
                    <div>
                      <p className="text-xs font-semibold text-white">
                        {team.name}
                      </p>
                      <p className="text-[11px] text-slate-400">
                        Department: {team.departmentName}
                      </p>
                    </div>
                    <span className="rounded-full border border-emerald-500/25 bg-emerald-950/50 px-2.5 py-0.5 text-[11px] text-emerald-400">
                      {memberCount} members
                    </span>
                  </div>
                );
              })}
            </div>
          </section>
        </div>
      )}

      {/* Employee Details Modal */}
      <Modal
        open={Boolean(selectedEmployee)}
        title={
          selectedEmployee
            ? `${selectedEmployee.firstName} ${selectedEmployee.lastName}`
            : ''
        }
        subtitle={selectedEmployee?.empCode}
        onClose={() => setSelectedEmployee(null)}
      >
        {selectedEmployee && (
          <div className="space-y-4 text-xs">
            <div className="grid grid-cols-2 gap-3 rounded-xl border border-white/[0.07] bg-[#111b30] p-4">
              <div>
                <p className="text-slate-400">Position</p>
                <p className="mt-0.5 font-medium text-white">
                  {selectedEmployee.roleTitle}
                </p>
              </div>
              <div>
                <p className="text-slate-400">Status</p>
                <p className="mt-0.5 font-medium text-[#e4c698]">
                  {selectedEmployee.status}
                </p>
              </div>
              <div>
                <p className="text-slate-400">Department</p>
                <p className="mt-0.5 font-medium text-white">
                  {selectedEmployee.departmentName}
                </p>
              </div>
              <div>
                <p className="text-slate-400">Team</p>
                <p className="mt-0.5 font-medium text-white">
                  {selectedEmployee.teamName}
                </p>
              </div>
              <div>
                <p className="text-slate-400">Work Email</p>
                <p className="mt-0.5 font-mono text-slate-200">
                  {selectedEmployee.email}
                </p>
              </div>
              <div>
                <p className="text-slate-400">Phone</p>
                <p className="mt-0.5 text-slate-200">
                  {selectedEmployee.phone || 'Not provided'}
                </p>
              </div>
            </div>

            {canManage && (
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => handleToggleStatus(selectedEmployee)}
                  className="rounded-xl border border-white/10 bg-[#111b30] px-4 py-2 text-xs font-medium text-slate-200 hover:border-white/25 cursor-pointer"
                >
                  {selectedEmployee.status === 'Inactive'
                    ? 'Reactivate Employee'
                    : 'Deactivate Employee'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const target = selectedEmployee;
                    setSelectedEmployee(null);
                    openEditModal(target);
                  }}
                  className="rounded-xl bg-[#dfc090] px-4 py-2 text-xs font-semibold text-[#0b1120] hover:bg-[#e8cca0] cursor-pointer"
                >
                  Edit Record
                </button>
              </div>
            )}
          </div>
        )}
      </Modal>

      {/* Add / Edit Employee Modal */}
      <Modal
        open={formModalOpen}
        title={editingEmployee ? 'Edit Employee' : 'Add Employee'}
        subtitle="Changes update the directory immediately."
        onClose={() => setFormModalOpen(false)}
      >
        <form onSubmit={handleSaveEmployee} className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-200">
                First Name
              </label>
              <input
                type="text"
                required
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                className="w-full rounded-xl border border-white/10 bg-[#090f1d] px-3 py-2 text-xs text-white focus:border-[#dfc090]/60 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-200">
                Last Name
              </label>
              <input
                type="text"
                required
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
                className="w-full rounded-xl border border-white/10 bg-[#090f1d] px-3 py-2 text-xs text-white focus:border-[#dfc090]/60 focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-200">
                Employee ID
              </label>
              <input
                type="text"
                required
                value={empCode}
                onChange={(e) => setEmpCode(e.target.value)}
                className="w-full rounded-xl border border-white/10 bg-[#090f1d] px-3 py-2 text-xs text-white focus:border-[#dfc090]/60 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-200">
                Phone
              </label>
              <input
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+1 555-0100"
                className="w-full rounded-xl border border-white/10 bg-[#090f1d] px-3 py-2 text-xs text-white focus:border-[#dfc090]/60 focus:outline-none"
              />
            </div>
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
              className="w-full rounded-xl border border-white/10 bg-[#090f1d] px-3 py-2 text-xs text-white focus:border-[#dfc090]/60 focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-200">
              Position / Role Title
            </label>
            <input
              type="text"
              required
              value={roleTitle}
              onChange={(e) => setRoleTitle(e.target.value)}
              className="w-full rounded-xl border border-white/10 bg-[#090f1d] px-3 py-2 text-xs text-white focus:border-[#dfc090]/60 focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-200">
                Department
              </label>
              <select
                value={departmentId}
                onChange={(e) => setDepartmentId(e.target.value)}
                className="w-full rounded-xl border border-white/10 bg-[#090f1d] px-2.5 py-2 text-xs text-white focus:border-[#dfc090]/60 focus:outline-none"
              >
                {departments.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-200">
                Team
              </label>
              <select
                value={teamId}
                onChange={(e) => setTeamId(e.target.value)}
                className="w-full rounded-xl border border-white/10 bg-[#090f1d] px-2.5 py-2 text-xs text-white focus:border-[#dfc090]/60 focus:outline-none"
              >
                {teams.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-200">
                Status
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as EmployeeStatus)}
                className="w-full rounded-xl border border-white/10 bg-[#090f1d] px-2.5 py-2 text-xs text-white focus:border-[#dfc090]/60 focus:outline-none"
              >
                <option value="Active">Active</option>
                <option value="On Leave">On Leave</option>
                <option value="Inactive">Inactive</option>
              </select>
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setFormModalOpen(false)}
              className="rounded-xl border border-white/10 bg-[#111b30] px-4 py-2 text-xs font-medium text-slate-300 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-xl bg-[#dfc090] px-4 py-2 text-xs font-semibold text-[#0b1120] hover:bg-[#e8cca0] cursor-pointer"
            >
              {editingEmployee ? 'Save Changes' : 'Create Employee'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Add Department / Team Modal */}
      <Modal
        open={deptModalOpen}
        title="Add Department or Team"
        onClose={() => setDeptModalOpen(false)}
      >
        <form onSubmit={handleAddDepartmentOrTeam} className="space-y-4">
          <div className="space-y-2.5 rounded-xl border border-white/[0.07] bg-[#111b30] p-3.5">
            <p className="text-xs font-semibold text-[#e4c698]">
              New Department (Optional)
            </p>
            <input
              type="text"
              value={newDeptName}
              onChange={(e) => setNewDeptName(e.target.value)}
              placeholder="Department name"
              className="w-full rounded-xl border border-white/10 bg-[#090f1d] px-3 py-2 text-xs text-white focus:outline-none"
            />
            <input
              type="text"
              value={newDeptLead}
              onChange={(e) => setNewDeptLead(e.target.value)}
              placeholder="Department lead name"
              className="w-full rounded-xl border border-white/10 bg-[#090f1d] px-3 py-2 text-xs text-white focus:outline-none"
            />
          </div>

          <div className="space-y-2.5 rounded-xl border border-white/[0.07] bg-[#111b30] p-3.5">
            <p className="text-xs font-semibold text-[#e4c698]">
              New Team (Optional)
            </p>
            <input
              type="text"
              value={newTeamName}
              onChange={(e) => setNewTeamName(e.target.value)}
              placeholder="Team name"
              className="w-full rounded-xl border border-white/10 bg-[#090f1d] px-3 py-2 text-xs text-white focus:outline-none"
            />
            <select
              value={newTeamDeptId}
              onChange={(e) => setNewTeamDeptId(e.target.value)}
              className="w-full rounded-xl border border-white/10 bg-[#090f1d] px-3 py-2 text-xs text-white focus:outline-none"
            >
              {departments.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name}
                </option>
              ))}
            </select>
          </div>

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setDeptModalOpen(false)}
              className="rounded-xl border border-white/10 bg-[#111b30] px-4 py-2 text-xs font-medium text-slate-300 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-xl bg-[#dfc090] px-4 py-2 text-xs font-semibold text-[#0b1120] hover:bg-[#e8cca0] cursor-pointer"
            >
              Save
            </button>
          </div>
        </form>
      </Modal>
    </DashboardLayout>
  );
}
