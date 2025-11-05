const Attendance = require('../models/attendanceModel');
const Geofence = require('../models/geofenceModel');

// Helper function to calculate attendance status
const calculateAttendanceStatus = (clockInTime) => {
  const now = new Date(clockInTime);
  const startTime = new Date(now);
  startTime.setHours(8, 0, 0, 0); // 8:00 AM start time

  const lateThreshold = new Date(startTime);
  lateThreshold.setMinutes(lateThreshold.getMinutes() + 15); // 15 minutes grace period

  const absenceThreshold = new Date(startTime);
  absenceThreshold.setHours(12, 0, 0, 0); // 12:00 PM absence threshold

  if (now <= startTime) {
    return { status: 'early', lateMinutes: 0 };
  } else if (now <= lateThreshold) {
    const lateMinutes = Math.floor((now - startTime) / (1000 * 60));
    return { status: 'on_time', lateMinutes };
  } else if (now <= absenceThreshold) {
    const lateMinutes = Math.floor((now - startTime) / (1000 * 60));
    return { status: 'late', lateMinutes };
  } else {
    return { status: 'absent', lateMinutes: 0 };
  }
};

// @desc    Clock in
// @route   POST /api/attendance/clock-in
// @access  Private
const clockIn = async (req, res) => {
  try {
    const userId = req.user.id;
    const { location, geofence_zone_id } = req.body;

    // Check if already clocked in today
    const todayAttendance = await Attendance.findTodayAttendance(userId);
    if (todayAttendance) {
      return res.status(400).json({ message: 'Already clocked in today' });
    }

    const clockInTime = new Date();
    const statusInfo = calculateAttendanceStatus(clockInTime);

    const attendanceData = {
      user_id: userId,
      clock_in: clockInTime,
      status: statusInfo.status,
      late_minutes: statusInfo.lateMinutes,
      location: location || 'Manual clock-in',
      geofence_zone_id: geofence_zone_id || null,
    };

    const attendanceId = await Attendance.clockIn(attendanceData);

    res.status(201).json({
      message: `Clocked in ${statusInfo.status}`,
      attendance: {
        id: attendanceId,
        clock_in: clockInTime,
        status: statusInfo.status,
        late_minutes: statusInfo.lateMinutes,
      },
    });
  } catch (error) {
    console.error('Clock in error:', error);
    res.status(500).json({ message: 'Server error during clock in' });
  }
};

// @desc    Clock out
// @route   POST /api/attendance/clock-out
// @access  Private
const clockOut = async (req, res) => {
  try {
    const userId = req.user.id;

    // Find today's attendance record
    const todayAttendance = await Attendance.findTodayAttendance(userId);
    if (!todayAttendance) {
      return res
        .status(400)
        .json({ message: 'No clock in record found for today' });
    }

    if (todayAttendance.clock_out) {
      return res.status(400).json({ message: 'Already clocked out today' });
    }

    const clockOutTime = new Date();
    const updated = await Attendance.clockOut(todayAttendance.id, clockOutTime);

    if (updated) {
      res.json({
        message: 'Clocked out successfully',
        clock_out: clockOutTime,
      });
    } else {
      res.status(400).json({ message: 'Failed to clock out' });
    }
  } catch (error) {
    console.error('Clock out error:', error);
    res.status(500).json({ message: 'Server error during clock out' });
  }
};

// @desc    Get my attendance
// @route   GET /api/attendance/my-attendance
// @access  Private
const getMyAttendance = async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    const userId = req.user.id;

    // Default to current month if no dates provided
    const defaultStartDate = new Date();
    defaultStartDate.setDate(1); // First day of current month
    const defaultEndDate = new Date();

    const attendance = await Attendance.getUserAttendance(
      userId,
      startDate || defaultStartDate.toISOString().split('T')[0],
      endDate || defaultEndDate.toISOString().split('T')[0]
    );

    res.json(attendance);
  } catch (error) {
    console.error('Get my attendance error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Get all attendance (Admin/Teacher)
// @route   GET /api/attendance/all
// @access  Private/Admin/Teacher
const getAllAttendance = async (req, res) => {
  try {
    const { startDate, endDate, department } = req.query;

    // Default to current week if no dates provided
    const defaultStartDate = new Date();
    defaultStartDate.setDate(defaultStartDate.getDate() - 7); // One week ago
    const defaultEndDate = new Date();

    const attendance = await Attendance.getAllAttendance(
      startDate || defaultStartDate.toISOString().split('T')[0],
      endDate || defaultEndDate.toISOString().split('T')[0],
      department
    );

    res.json(attendance);
  } catch (error) {
    console.error('Get all attendance error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Get today's attendance status
// @route   GET /api/attendance/today
// @access  Private
const getTodayAttendance = async (req, res) => {
  try {
    const userId = req.user.id;
    const todayAttendance = await Attendance.findTodayAttendance(userId);

    res.json(todayAttendance);
  } catch (error) {
    console.error('Get today attendance error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = {
  clockIn,
  clockOut,
  getMyAttendance,
  getAllAttendance,
  getTodayAttendance,
};
