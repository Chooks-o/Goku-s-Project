const express = require('express');
const {
  clockIn,
  clockOut,
  getMyAttendance,
  getAllAttendance,
  getTodayAttendance,
} = require('../controllers/attendanceController');
const { protect, teacherOrAdmin } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect); // All routes protected

router.post('/clock-in', clockIn);
router.post('/clock-out', clockOut);
router.get('/my-attendance', getMyAttendance);
router.get('/today', getTodayAttendance);
router.get('/all', teacherOrAdmin, getAllAttendance);

module.exports = router;
