import pool from '../config/db.js';
import { v4 as uuidv4 } from 'uuid';

export const Approval = {
  async create(approvalData) {
    const id = uuidv4();
    const {
      event_id, type = 'event_create', name, submitted_by, source_type = 'Event',
      level = 'admin', comments = null
    } = approvalData;

    const [result] = await pool.execute(
      `INSERT INTO approvals (id, event_id, type, name, submitted_by, source_type, level, comments, status) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'pending')`,
      [id, event_id, type, name, submitted_by, source_type, level, comments]
    );

    return this.findById(id);
  },

  async findById(id) {
    const [rows] = await pool.execute(
      'SELECT * FROM approvals WHERE id = ?',
      [id]
    );
    return rows.length > 0 ? rows[0] : null;
  },

  async findByEventId(event_id) {
    const [rows] = await pool.execute(
      'SELECT * FROM approvals WHERE event_id = ? ORDER BY created_at DESC',
      [event_id]
    );
    return rows;
  },

  async findPending(level = null) {
    let query = 'SELECT * FROM approvals WHERE status = "pending"';
    const params = [];

    if (level) {
      query += ' AND level = ?';
      params.push(level);
    }

    query += ' ORDER BY created_at DESC';
    const [rows] = await pool.execute(query, params);
    return rows;
  },

  async findAll() {
    const [rows] = await pool.execute(
      'SELECT * FROM approvals ORDER BY created_at DESC'
    );
    return rows;
  },

  async updateStatus(id, status, reviewed_by = null) {
    await pool.execute(
      'UPDATE approvals SET status = ?, reviewed_by = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
      [status, reviewed_by, id]
    );
    return this.findById(id);
  },

  async delete(id) {
    await pool.execute('DELETE FROM approvals WHERE id = ?', [id]);
  }
};

export default Approval;
