const db = require('../config/database');

class Geofence {
  static async create(zoneData) {
    const { name, latitude, longitude, radius_meters, is_hq } = zoneData;
    const [result] = await db.execute(
      'INSERT INTO geofence_zones (name, latitude, longitude, radius_meters, is_hq) VALUES (?, ?, ?, ?, ?)',
      [name, latitude, longitude, radius_meters, is_hq]
    );
    return result.insertId;
  }

  static async findAll() {
    const [rows] = await db.execute(
      'SELECT * FROM geofence_zones ORDER BY is_hq DESC, name ASC'
    );
    return rows;
  }

  static async findHQ() {
    const [rows] = await db.execute(
      'SELECT * FROM geofence_zones WHERE is_hq = true LIMIT 1'
    );
    return rows[0];
  }

  static async update(id, zoneData) {
    const { name, latitude, longitude, radius_meters, is_hq } = zoneData;
    const [result] = await db.execute(
      'UPDATE geofence_zones SET name = ?, latitude = ?, longitude = ?, radius_meters = ?, is_hq = ? WHERE id = ?',
      [name, latitude, longitude, radius_meters, is_hq, id]
    );
    return result.affectedRows > 0;
  }

  static async delete(id) {
    const [result] = await db.execute(
      'DELETE FROM geofence_zones WHERE id = ?',
      [id]
    );
    return result.affectedRows > 0;
  }
}

module.exports = Geofence;
