const jwt = require('jsonwebtoken');
const { JWT_SECRET } = require('../config');
const users = require('../data/users');
const { ROLES, ROLE_PERMISSIONS, permissionsForRole } = require('../roles');

function authenticate(req) {
  const claims = jwt.verify(req.cookies?.token, JWT_SECRET, { algorithms: ['HS256'] });
  const user = users.find((candidate) => candidate.id === claims.sub);
  if (!user || !Object.values(ROLES).includes(user.role)) {
    throw new Error('Unknown user or role.');
  }
  // Server-side roles are authoritative, including after a role changes.
  req.user = { sub: user.id, name: user.name, email: user.email, role: user.role, exp: claims.exp };
}

function requireAuth(req, res, next) {
  if (!req.cookies?.token) return res.status(401).json({ error: 'Not signed in.' });
  try {
    authenticate(req);
  } catch (err) {
    res.clearCookie('token');
    return res.status(401).json({ error: 'Session expired. Please sign in again.' });
  }
  next();
}

function requirePageAuth(req, res, next) {
  try {
    authenticate(req);
  } catch (err) {
    res.clearCookie('token');
    return res.redirect('/');
  }
  next();
}

// Apply after requireAuth or requirePageAuth; allowed roles are explicit.
function requireRoles(...roles) {
  if (!roles.length || roles.some((role) => !Object.values(ROLES).includes(role))) {
    throw new Error('requireRoles needs valid role names.');
  }
  return (req, res, next) => {
    if (!req.user) return res.status(401).json({ error: 'Not signed in.' });
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ error: 'You do not have access to this resource.' });
    }
    next();
  };
}
function requirePermissions(...permissions) {
  const knownPermissions = new Set(Object.values(ROLE_PERMISSIONS).flat());
  if (!permissions.length || permissions.some((permission) => !knownPermissions.has(permission))) {
    throw new Error('requirePermissions needs valid permission names.');
  }
  return (req, res, next) => {
    if (!req.user) return res.status(401).json({ error: 'Not signed in.' });
    const granted = permissionsForRole(req.user.role);
    if (!permissions.every((permission) => granted.includes(permission))) {
      return res.status(403).json({ error: 'You do not have access to this resource.' });
    }
    next();
  };
}

module.exports = { requireAuth, requirePageAuth, requireRoles, requirePermissions };
