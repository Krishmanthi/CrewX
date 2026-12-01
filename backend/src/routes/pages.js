const express = require('express');
const path = require('path');
const { PUBLIC_DIR } = require('../config');
const { requirePageAuth, requireRoles } = require('../middleware/auth');
const { ROLES } = require('../roles');
const router = express.Router();

router.get(['/dashboard', '/dashboard.html'], requirePageAuth, requireRoles(...Object.values(ROLES)), (req, res) => {
  res.sendFile(path.join(PUBLIC_DIR, 'dashboard.html'));
});
module.exports = router;
