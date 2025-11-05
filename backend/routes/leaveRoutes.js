const express = require('express');
const {
  createLeaveRequest,
  getMyLeaveRequests,
  getAllLeaveRequests,
  updateLeaveStatus,
} = require('../controllers/leaveController');
const { protect, teacherOrAdmin } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect); // All routes protected

router.post('/', createLeaveRequest);
router.get('/my-requests', getMyLeaveRequests);
router.get('/all', teacherOrAdmin, getAllLeaveRequests);
router.put('/:id/status', teacherOrAdmin, updateLeaveStatus);

module.exports = router;
