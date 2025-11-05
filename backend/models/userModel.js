const db = require('../config/database');

class User {
  static async create(userData) {
    const {
      employee_id,
      name,
      email,
      password_hash,
      role,
      department,
      position,
    } = userData;
    const [result] = await db.execute(
      'INSERT INTO users (employee_id, name, email, password_hash, role, department, position) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [employee_id, name, email, password_hash, role, department, position]
    );
    return result.insertId;
  }

  static async findByEmail(email) {
    const [rows] = await db.execute('SELECT * FROM users WHERE email = ?', [
      email,
    ]);
    return rows[0];
  }

  static async findById(id) {
    const [rows] = await db.execute(
      'SELECT id, employee_id, name, email, role, department, position, created_at FROM users WHERE id = ?',
      [id]
    );
    return rows[0];
  }

  static async findAll() {
    const [rows] = await db.execute(
      'SELECT id, employee_id, name, email, role, department, position, created_at FROM users WHERE role != "admin"'
    );
    return rows;
  }

  static async update(id, userData) {
    const { name, email, role, department, position } = userData;
    const [result] = await db.execute(
      'UPDATE users SET name = ?, email = ?, role = ?, department = ?, position = ? WHERE id = ?',
      [name, email, role, department, position, id]
    );
    return result.affectedRows > 0;
  }

  static async delete(id) {
    const [result] = await db.execute('DELETE FROM users WHERE id = ?', [id]);
    return result.affectedRows > 0;
  }

  static async updateFingerprint(userId, fingerprintTemplate) {
    const [result] = await db.execute(
      'UPDATE users SET fingerprint_template = ? WHERE id = ?',
      [fingerprintTemplate, userId]
    );
    return result.affectedRows > 0;
  }
}

module.exports = User;
