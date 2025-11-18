import pool from '../config/db.js';
import { v4 as uuidv4 } from 'uuid';

export const Registration = {
  async create(registrationData) {
    const id = uuidv4();
    const { event_id, user_id, student_email, department, year } = registrationData;

    const [result] = await pool.execute(
      `INSERT INTO registrations (id, event_id, user_id, student_email, department, year, status) 
       VALUES (?, ?, ?, ?, ?, ?, 'pending')`,
      [id, event_id, user_id, student_email, department, year]
    );

    return this.findById(id);
  },

  async findById(id) {
    const [rows] = await pool.execute(
      'SELECT * FROM registrations WHERE id = ?',
      [id]
    );
    return rows.length > 0 ? rows[0] : null;
  },

  async findByEventId(event_id) {
    const [rows] = await pool.execute(
      'SELECT * FROM registrations WHERE event_id = ? ORDER BY created_at DESC',
      [event_id]
    );
    return rows;
  },

  async findByUserId(user_id) {
    const [rows] = await pool.execute(
      'SELECT * FROM registrations WHERE user_id = ? ORDER BY created_at DESC',
      [user_id]
    );
    return rows;
  },

  async findByEventAndUser(event_id, user_id) {
    const [rows] = await pool.execute(
      'SELECT * FROM registrations WHERE event_id = ? AND user_id = ?',
      [event_id, user_id]
    );
    return rows.length > 0 ? rows[0] : null;
  },

  async findAll() {
    const [rows] = await pool.execute(
      'SELECT * FROM registrations ORDER BY created_at DESC'
    );
    return rows;
  },

  async updateStatus(id, status) {
    await pool.execute(
      'UPDATE registrations SET status = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
      [status, id]
    );
    return this.findById(id);
  },

  async checkIn(id) {
    await pool.execute(
      'UPDATE registrations SET checked_in = TRUE, check_in_time = CURRENT_TIMESTAMP WHERE id = ?',
      [id]
    );
    return this.findById(id);
  },

  async delete(id) {
    await pool.execute('DELETE FROM registrations WHERE id = ?', [id]);
  }
};

export default Registration;
