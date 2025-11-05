const express = require('express');
const { getAuditLogs } = require('../controllers/auditController');
const { protect, admin } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect); // All routes protected

router.get('/', admin, getAuditLogs);

module.exports = router;
