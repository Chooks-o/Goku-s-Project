const Leave = require('../models/leaveModel');

const createLeaveRequest = async (req, res) => {
  try {
    const { leave_type, start_date, end_date, reason } = req.body;
    const leaveId = await Leave.create({
      user_id: req.user.id,
      leave_type,
      start_date,
      end_date,
      reason,
    });
    res.status(201).json({ message: 'Leave request submitted', leaveId });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

const getMyLeaveRequests = async (req, res) => {
  try {
    const requests = await Leave.findByUserId(req.user.id);
    res.json(requests);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

const getAllLeaveRequests = async (req, res) => {
  try {
    const requests = await Leave.findAll();
    res.json(requests);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

const updateLeaveStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const updated = await Leave.updateStatus(
      req.params.id,
      status,
      req.user.id
    );
    if (updated) {
      res.json({ message: 'Leave status updated' });
    } else {
      res.status(404).json({ message: 'Leave request not found' });
    }
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = {
  createLeaveRequest,
  getMyLeaveRequests,
  getAllLeaveRequests,
  updateLeaveStatus,
};
