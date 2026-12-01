const express = require('express');
const path = require('path');
const { PUBLIC_DIR } = require('../config');
const router = express.Router();

// React routes share the app shell; protected data is guarded by the API.
router.get(['/', '/login', '/forgot-password', '/dashboard'], (req, res) => {
  res.sendFile(path.join(PUBLIC_DIR, 'index.html'));
});
module.exports = router;
