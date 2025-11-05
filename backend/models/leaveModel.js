const db = require('../config/database');

class Leave {
  static async create(leaveData) {
    const { user_id, leave_type, start_date, end_date, reason } = leaveData;
    const [result] = await db.execute(
      'INSERT INTO leave_requests (user_id, leave_type, start_date, end_date, reason) VALUES (?, ?, ?, ?, ?)',
      [user_id, leave_type, start_date, end_date, reason]
    );
    return result.insertId;
  }

  static async findByUserId(userId) {
    const [rows] = await db.execute(
      'SELECT lr.*, u.name FROM leave_requests lr JOIN users u ON lr.user_id = u.id WHERE lr.user_id = ? ORDER BY lr.created_at DESC',
      [userId]
    );
    return rows;
  }

  static async findAll() {
    const [rows] = await db.execute(
      'SELECT lr.*, u.name, u.department FROM leave_requests lr JOIN users u ON lr.user_id = u.id ORDER BY lr.created_at DESC'
    );
    return rows;
  }

  static async updateStatus(id, status, approvedBy) {
    const [result] = await db.execute(
      'UPDATE leave_requests SET status = ?, approved_by = ? WHERE id = ?',
      [status, approvedBy, id]
    );
    return result.affectedRows > 0;
  }
}

module.exports = Leave;
