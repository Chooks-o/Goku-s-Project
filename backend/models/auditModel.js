const db = require('../config/database');

class Audit {
  static async findAll(startDate, endDate, userId) {
    let query = `
      SELECT al.*, u.name as user_name 
      FROM audit_logs al 
      LEFT JOIN users u ON al.user_id = u.id 
      WHERE 1=1
    `;
    const params = [];

    if (startDate) {
      query += ' AND DATE(al.created_at) >= ?';
      params.push(startDate);
    }

    if (endDate) {
      query += ' AND DATE(al.created_at) <= ?';
      params.push(endDate);
    }

    if (userId) {
      query += ' AND al.user_id = ?';
      params.push(userId);
    }

    query += ' ORDER BY al.created_at DESC LIMIT 1000';

    const [rows] = await db.execute(query, params);
    return rows;
  }
}

module.exports = Audit;
