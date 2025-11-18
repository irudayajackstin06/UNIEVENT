import express from 'express';
import { body, param, validationResult } from 'express-validator';
import Feedback from '../models/Feedback.js';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();

// Create feedback
router.post('/',
  authenticateToken,
  [
    body('event_id').isUUID(),
    body('rating').isInt({ min: 1, max: 5 }),
    body('comment').trim().isLength({ max: 1000 })
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ ok: false, errors: errors.array() });

    try {
      const { event_id, rating, comment } = req.body;

      // Check if feedback already exists
      const existing = await Feedback.findByEventAndUser(event_id, req.user.id);
      if (existing) {
        return res.status(409).json({ ok: false, message: 'Feedback already submitted for this event' });
      }

      const feedback = await Feedback.create({
        event_id,
        user_id: req.user.id,
        rating,
        comment
      });

      res.status(201).json({
        ok: true,
        message: 'Feedback submitted successfully',
        data: feedback
      });
    } catch (error) {
      res.status(500).json({ ok: false, message: error.message });
    }
  }
);

// Get feedback for event
router.get('/event/:eventId', param('eventId').isUUID(), async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ ok: false, errors: errors.array() });

  try {
    const feedback = await Feedback.findByEventId(req.params.eventId);
    const stats = await Feedback.getEventStats(req.params.eventId);
    res.json({
      ok: true,
      data: feedback,
      stats,
      count: feedback.length
    });
  } catch (error) {
    res.status(500).json({ ok: false, message: error.message });
  }
});

// Get my feedback
router.get('/my', authenticateToken, async (req, res) => {
  try {
    const feedback = await Feedback.findByUserId(req.user.id);
    res.json({
      ok: true,
      data: feedback,
      count: feedback.length
    });
  } catch (error) {
    res.status(500).json({ ok: false, message: error.message });
  }
});

// Delete feedback
router.delete('/:id',
  authenticateToken,
  param('id').isUUID(),
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ ok: false, errors: errors.array() });

    try {
      const feedback = await Feedback.findById(req.params.id);
      if (!feedback) return res.status(404).json({ ok: false, message: 'Feedback not found' });

      if (feedback.user_id !== req.user.id) {
        return res.status(403).json({ ok: false, message: 'Unauthorized' });
      }

      await Feedback.delete(req.params.id);

      res.json({
        ok: true,
        message: 'Feedback deleted'
      });
    } catch (error) {
      res.status(500).json({ ok: false, message: error.message });
    }
  }
);

export default router;
