const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { JWT_SECRET, TOKEN_TTL, COOKIE_MAX_AGE } = require('../config');
const { requireAuth, requirePermissions } = require('../middleware/auth');

const users = require('../data/users');
const { permissionsForRole } = require('../roles');

const router = express.Router();

router.post('/login', async (req, res) => {
  const { email, password } = req.body || {};
  if (typeof email !== 'string' || typeof password !== 'string' || !email.trim() || !password) {
    return res.status(400).json({ error: 'Enter your email and password.' });
  }

  const user = users.find((u) => u.email === email.trim().toLowerCase());
  const valid = user && (await bcrypt.compare(password, user.passwordHash));
  if (!valid) {
    return res.status(401).json({ error: 'Incorrect email or password.' });
  }

  const token = jwt.sign(
    { sub: user.id, email: user.email, name: user.name },
    JWT_SECRET,
    { expiresIn: TOKEN_TTL }
  );

  res.cookie('token', token, {
    httpOnly: true,
    sameSite: 'strict',
    secure: process.env.NODE_ENV === 'production',
    ...(req.body.rememberDevice === false ? {} : { maxAge: COOKIE_MAX_AGE }),
  });
  res.json({ message: 'Signed in.', user: {
    name: user.name, email: user.email, role: user.role,
    permissions: permissionsForRole(user.role),
  } });
});

router.post('/logout', (req, res) => {
  res.clearCookie('token');
  res.json({ message: 'Signed out.' });
});

router.get('/me', requireAuth, requirePermissions('profile.view'), (req, res) => {
  res.json({ name: req.user.name, email: req.user.email, role: req.user.role,
    permissions: permissionsForRole(req.user.role), expiresAt: req.user.exp });
});

module.exports = router;
