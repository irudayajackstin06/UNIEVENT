import pool from '../config/db.js';
import { v4 as uuidv4 } from 'uuid';

export const Event = {
  async create(eventData) {
    const id = uuidv4();
    const {
      title, description, image, image_name, image_type, date, time, location,
      category, organizer_id, max_participants, requirements, tags
    } = eventData;

    const [result] = await pool.execute(
      `INSERT INTO events (id, title, description, image, image_name, image_type, date, time, location, 
       category, organizer_id, max_participants, requirements, tags, status) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending')`,
      [id, title, description, image, image_name, image_type, date, time, location,
       category, organizer_id, max_participants, JSON.stringify(requirements || []), JSON.stringify(tags || [])]
    );

    return this.findById(id);
  },

  async findById(id) {
    const [rows] = await pool.execute(
      `SELECT id, title, description, image, image_name, image_type, date, time, location, 
              category, organizer_id, status, max_participants, current_participants, 
              requirements, tags, created_at, updated_at FROM events WHERE id = ?`,
      [id]
    );
    
    if (rows.length === 0) return null;

    const event = rows[0];
    const safeParse = (v) => {
      try {
        if (v === null || v === undefined || v === '') return [];
        return JSON.parse(v);
      } catch (e) {
        return [];
      }
    };

    return {
      ...event,
      requirements: safeParse(event.requirements),
      tags: safeParse(event.tags),
      attendees: event.current_participants
    };
  },

  async findAll(status = null) {
    let query = 'SELECT id, title, description, image, image_name, image_type, date, time, location, category, organizer_id, status, max_participants, current_participants, requirements, tags, created_at FROM events';
    const params = [];

    if (status) {
      query += ' WHERE status = ?';
      params.push(status);
    }

    query += ' ORDER BY date ASC';
    const [rows] = await pool.execute(query, params);
    const safeParse = (v) => {
      try {
        if (v === null || v === undefined || v === '') return [];
        return JSON.parse(v);
      } catch (e) {
        return [];
      }
    };

    return rows.map(event => ({
      ...event,
      requirements: safeParse(event.requirements),
      tags: safeParse(event.tags),
      attendees: event.current_participants
    }));
  },

  async findApproved() {
    const [rows] = await pool.execute(
      `SELECT id, title, description, image, image_name, image_type, date, time, location, category, 
              organizer_id, status, max_participants, current_participants, requirements, tags, created_at 
       FROM events WHERE status = 'approved' ORDER BY date ASC`
    );

    const safeParse = (v) => {
      try {
        if (v === null || v === undefined || v === '') return [];
        return JSON.parse(v);
      } catch (e) {
        return [];
      }
    };

    return rows.map(event => ({
      ...event,
      requirements: safeParse(event.requirements),
      tags: safeParse(event.tags),
      attendees: event.current_participants
    }));
  },

  async updateStatus(id, status) {
    await pool.execute(
      'UPDATE events SET status = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
      [status, id]
    );
    return this.findById(id);
  },

  async incrementParticipants(id) {
    await pool.execute(
      'UPDATE events SET current_participants = current_participants + 1 WHERE id = ?',
      [id]
    );
  },

  async decrementParticipants(id) {
    await pool.execute(
      'UPDATE events SET current_participants = GREATEST(0, current_participants - 1) WHERE id = ?',
      [id]
    );
  },

  async delete(id) {
    await pool.execute('DELETE FROM events WHERE id = ?', [id]);
  },

  async update(id, eventData) {
    const { title, description, location, max_participants } = eventData;
    await pool.execute(
      'UPDATE events SET title = ?, description = ?, location = ?, max_participants = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
      [title, description, location, max_participants, id]
    );
    return this.findById(id);
  }
};

export default Event;
