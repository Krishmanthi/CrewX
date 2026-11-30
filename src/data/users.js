const bcrypt = require('bcryptjs');
const { ROLES } = require('../roles');

// Demo data only; replace this store with persistent users before deployment.
const passwordHash = bcrypt.hashSync('password123', 10);
const users = [
  { id: 1, email: 'admin@example.com', name: 'Admin', role: ROLES.ADMINISTRATOR, passwordHash },
  { id: 2, email: 'hr@example.com', name: 'HR', role: ROLES.HR, passwordHash },
  { id: 3, email: 'manager@example.com', name: 'Manager', role: ROLES.MANAGER, passwordHash },
  { id: 4, email: 'employee@example.com', name: 'Employee', role: ROLES.EMPLOYEE, passwordHash },
];
module.exports = users;
