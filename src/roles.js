const ROLES = Object.freeze({
  ADMINISTRATOR: 'Administrator', HR: 'HR', MANAGER: 'Manager', EMPLOYEE: 'Employee',
});

// Proposal: FR3-FR4 (self-service), FR8 (employee search).
const COMMON_PERMISSIONS = ['profile.view', 'profile.update', 'password.change', 'employees.search'];
// Proposal: FR7, FR16, FR22-FR25 and stakeholder reporting responsibilities.
const WORKFORCE_PERMISSIONS = [
  'availability.update', 'leave.review', 'leave.approve', 'leave.reject',
  'dashboard.workforce.view', 'reports.shifts.view', 'reports.leave.view', 'reports.schedules.view',
];

// Explicit grants only. The proposal does not give Administrator a blanket bypass.
const ROLE_PERMISSIONS = Object.freeze({
  [ROLES.ADMINISTRATOR]: Object.freeze([
    ...COMMON_PERMISSIONS, 'users.manage', 'roles.manage', 'settings.manage',
  ]),
  [ROLES.HR]: Object.freeze([
    ...COMMON_PERMISSIONS, ...WORKFORCE_PERMISSIONS,
    'employees.create', 'employees.update', 'employees.delete', 'employees.assign',
  ]),
  [ROLES.MANAGER]: Object.freeze([
    ...COMMON_PERMISSIONS, ...WORKFORCE_PERMISSIONS,
    'schedules.generate', 'schedules.assign', 'schedules.update', 'schedules.publish',
    'schedules.view', 'availability.view',
  ]),
  [ROLES.EMPLOYEE]: Object.freeze([
    ...COMMON_PERMISSIONS, 'schedules.viewOwn', 'leave.submit', 'leave.viewOwn', 'notifications.viewOwn',
  ]),
});

function permissionsForRole(role) {
  return Object.hasOwn(ROLE_PERMISSIONS, role) ? [...ROLE_PERMISSIONS[role]] : [];
}

module.exports = { ROLES, ROLE_PERMISSIONS, permissionsForRole };
