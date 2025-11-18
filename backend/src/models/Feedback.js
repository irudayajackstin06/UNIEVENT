import pool from '../config/db.js';
import { v4 as uuidv4 } from 'uuid';

export const Feedback = {
  async create(feedbackData) {
    const id = uuidv4();
    const { event_id, user_id, rating, comment } = feedbackData;

    const [result] = await pool.execute(
      `INSERT INTO feedback (id, event_id, user_id, rating, comment) 
       VALUES (?, ?, ?, ?, ?)`,
      [id, event_id, user_id, rating, comment]
    );

    return this.findById(id);
  },

  async findById(id) {
    const [rows] = await pool.execute(
      'SELECT * FROM feedback WHERE id = ?',
      [id]
    );
    return rows.length > 0 ? rows[0] : null;
  },

  async findByEventId(event_id) {
    const [rows] = await pool.execute(
      'SELECT * FROM feedback WHERE event_id = ? ORDER BY created_at DESC',
      [event_id]
    );
    return rows;
  },

  async findByUserId(user_id) {
    const [rows] = await pool.execute(
      'SELECT * FROM feedback WHERE user_id = ? ORDER BY created_at DESC',
      [user_id]
    );
    return rows;
  },

  async findByEventAndUser(event_id, user_id) {
    const [rows] = await pool.execute(
      'SELECT * FROM feedback WHERE event_id = ? AND user_id = ?',
      [event_id, user_id]
    );
    return rows.length > 0 ? rows[0] : null;
  },

  async getEventStats(event_id) {
    const [rows] = await pool.execute(
      `SELECT 
        COUNT(*) as total_feedback,
        AVG(rating) as avg_rating,
        MIN(rating) as min_rating,
        MAX(rating) as max_rating
       FROM feedback WHERE event_id = ?`,
      [event_id]
    );
    
    return rows.length > 0 ? rows[0] : null;
  },

  async findAll() {
    const [rows] = await pool.execute(
      'SELECT * FROM feedback ORDER BY created_at DESC'
    );
    return rows;
  },

  async delete(id) {
    await pool.execute('DELETE FROM feedback WHERE id = ?', [id]);
  }
};

export default Feedback;
