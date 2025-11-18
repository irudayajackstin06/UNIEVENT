import express from 'express';
import pool from '../config/db.js';
import { authenticateToken, authorizeRole } from '../middleware/auth.js';

const router = express.Router();

// Get dashboard stats
router.get('/dashboard', authenticateToken, async (req, res) => {
  try {
    // Total events
    const [eventsResult] = await pool.execute(
      'SELECT COUNT(*) as count FROM events'
    );
    const totalEvents = eventsResult[0]?.count || 0;

    // Approved events
    const [approvedResult] = await pool.execute(
      'SELECT COUNT(*) as count FROM events WHERE status = "approved"'
    );
    const approvedEvents = approvedResult[0]?.count || 0;

    // Pending approvals
    const [pendingResult] = await pool.execute(
      'SELECT COUNT(*) as count FROM approvals WHERE status = "pending"'
    );
    const pendingApprovals = pendingResult[0]?.count || 0;

    // User registrations
    const [registrationsResult] = await pool.execute(
      'SELECT COUNT(*) as count FROM registrations WHERE user_id = ?',
      [req.user.id]
    );
    const myRegistrations = registrationsResult[0]?.count || 0;

    // Average event rating
    const [ratingResult] = await pool.execute(
      'SELECT AVG(rating) as avg_rating FROM feedback'
    );
    const avgRating = ratingResult[0]?.avg_rating || 0;

    res.json({
      ok: true,
      data: {
        totalEvents,
        approvedEvents,
        pendingApprovals,
        myRegistrations,
        avgRating: parseFloat(avgRating).toFixed(1)
      }
    });
  } catch (error) {
    res.status(500).json({ ok: false, message: error.message });
  }
});

// Get admin stats
router.get('/admin', authenticateToken, authorizeRole('admin', 'superadmin'), async (req, res) => {
  try {
    // Total users
    const [usersResult] = await pool.execute(
      'SELECT COUNT(*) as count FROM users'
    );
    const totalUsers = usersResult[0]?.count || 0;

    // Total admins
    const [adminsResult] = await pool.execute(
      'SELECT COUNT(*) as count FROM users WHERE role IN ("admin", "superadmin")'
    );
    const totalAdmins = adminsResult[0]?.count || 0;

    // Active events
    const [activeResult] = await pool.execute(
      'SELECT COUNT(*) as count FROM events WHERE status = "approved"'
    );
    const activeEvents = activeResult[0]?.count || 0;

    // Pending approvals
    const [pendingResult] = await pool.execute(
      'SELECT COUNT(*) as count FROM approvals WHERE status = "pending"'
    );
    const pendingApprovals = pendingResult[0]?.count || 0;

    // Total registrations
    const [totalRegResult] = await pool.execute(
      'SELECT COUNT(*) as count FROM registrations'
    );
    const totalRegistrations = totalRegResult[0]?.count || 0;

    // Total feedback
    const [feedbackResult] = await pool.execute(
      'SELECT COUNT(*) as count FROM feedback'
    );
    const totalFeedback = feedbackResult[0]?.count || 0;

    res.json({
      ok: true,
      data: {
        totalUsers,
        totalAdmins,
        activeEvents,
        pendingApprovals,
        totalRegistrations,
        totalFeedback
      }
    });
  } catch (error) {
    res.status(500).json({ ok: false, message: error.message });
  }
});

// Get event stats
router.get('/event/:eventId', async (req, res) => {
  try {
    const eventId = req.params.eventId;

    // Event details
    const [eventResult] = await pool.execute(
      'SELECT * FROM events WHERE id = ?',
      [eventId]
    );

    if (eventResult.length === 0) {
      return res.status(404).json({ ok: false, message: 'Event not found' });
    }

    const event = eventResult[0];

    // Registration count
    const [regResult] = await pool.execute(
      'SELECT COUNT(*) as count FROM registrations WHERE event_id = ? AND status = "approved"',
      [eventId]
    );
    const registrationCount = regResult[0]?.count || 0;

    // Feedback stats
    const [feedbackResult] = await pool.execute(
      `SELECT 
        COUNT(*) as total,
        AVG(rating) as avg_rating,
        MIN(rating) as min_rating,
        MAX(rating) as max_rating
       FROM feedback WHERE event_id = ?`,
      [eventId]
    );

    const feedbackStats = feedbackResult[0];

    res.json({
      ok: true,
      data: {
        event,
        registrationCount,
        feedbackStats: {
          total: feedbackStats?.total || 0,
          avgRating: feedbackStats?.avg_rating ? parseFloat(feedbackStats.avg_rating).toFixed(1) : 0,
          minRating: feedbackStats?.min_rating || 0,
          maxRating: feedbackStats?.max_rating || 0
        }
      }
    });
  } catch (error) {
    res.status(500).json({ ok: false, message: error.message });
  }
});

export default router;
