const Audit = require('../models/auditModel');

const getAuditLogs = async (req, res) => {
  try {
    const { startDate, endDate, userId } = req.query;
    const logs = await Audit.findAll(startDate, endDate, userId);
    res.json(logs);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = {
  getAuditLogs,
};
