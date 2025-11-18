import pool from '../config/db.js';
import { v4 as uuidv4 } from 'uuid';

export const User = {
  async create(userData) {
    const id = uuidv4();
    const { email, password, full_name, college, department, year, role = 'student' } = userData;
    const toNull = (v) => (v === undefined ? null : v);

    const [result] = await pool.execute(
      `INSERT INTO users (id, email, password, full_name, college, department, year, role) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [id, email, password, toNull(full_name), toNull(college), toNull(department), toNull(year), role]
    );
    
    return { id, email, full_name, role };
  },

  async findByEmail(email) {
    const [rows] = await pool.execute(
      'SELECT * FROM users WHERE email = ?',
      [email]
    );
    return rows.length > 0 ? rows[0] : null;
  },

  async findById(id) {
    const [rows] = await pool.execute(
      'SELECT id, email, full_name, college, department, year, role, profile_image, created_at FROM users WHERE id = ?',
      [id]
    );
    return rows.length > 0 ? rows[0] : null;
  },

  async getAll() {
    const [rows] = await pool.execute(
      'SELECT id, email, full_name, college, department, year, role, created_at FROM users ORDER BY created_at DESC'
    );
    return rows;
  },

  async update(id, userData) {
    const { full_name, college, department, year, profile_image } = userData;
    const toNull = (v) => (v === undefined ? null : v);
    await pool.execute(
      'UPDATE users SET full_name = ?, college = ?, department = ?, year = ?, profile_image = ? WHERE id = ?',
      [toNull(full_name), toNull(college), toNull(department), toNull(year), toNull(profile_image), id]
    );
    return this.findById(id);
  },
};

export default User;
