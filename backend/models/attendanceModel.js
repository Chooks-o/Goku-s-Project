const db = require('../config/database');

class Attendance {
  static async clockIn(attendanceData) {
    const {
      user_id,
      clock_in,
      status,
      late_minutes,
      location,
      geofence_zone_id,
    } = attendanceData;
    const [result] = await db.execute(
      'INSERT INTO attendance (user_id, clock_in, status, late_minutes, location, geofence_zone_id) VALUES (?, ?, ?, ?, ?, ?)',
      [user_id, clock_in, status, late_minutes, location, geofence_zone_id]
    );
    return result.insertId;
  }

  static async clockOut(attendanceId, clockOut) {
    const [result] = await db.execute(
      'UPDATE attendance SET clock_out = ? WHERE id = ?',
      [clockOut, attendanceId]
    );
    return result.affectedRows > 0;
  }

  static async findTodayAttendance(userId) {
    const [rows] = await db.execute(
      'SELECT * FROM attendance WHERE user_id = ? AND DATE(clock_in) = CURDATE()',
      [userId]
    );
    return rows[0];
  }

  static async getUserAttendance(userId, startDate, endDate) {
    const [rows] = await db.execute(
      'SELECT a.*, u.name FROM attendance a JOIN users u ON a.user_id = u.id WHERE a.user_id = ? AND DATE(a.clock_in) BETWEEN ? AND ? ORDER BY a.clock_in DESC',
      [userId, startDate, endDate]
    );
    return rows;
  }

  static async getAllAttendance(startDate, endDate, department = null) {
    let query = `
      SELECT a.*, u.name, u.department, u.employee_id 
      FROM attendance a 
      JOIN users u ON a.user_id = u.id 
      WHERE DATE(a.clock_in) BETWEEN ? AND ?
    `;
    const params = [startDate, endDate];

    if (department) {
      query += ' AND u.department = ?';
      params.push(department);
    }

    query += ' ORDER BY a.clock_in DESC';

    const [rows] = await db.execute(query, params);
    return rows;
  }
}

module.exports = Attendance;
