import express from 'express';
import { body, param, validationResult } from 'express-validator';
import Registration from '../models/Registration.js';
import Approval from '../models/Approval.js';
import Event from '../models/Event.js';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();

// Register for event
router.post('/',
  authenticateToken,
  [
    body('event_id').isUUID(),
    body('student_email').isEmail().normalizeEmail()
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ ok: false, errors: errors.array() });

    try {
      const { event_id, student_email, department, year } = req.body;

      // Check if event exists
      const event = await Event.findById(event_id);
      if (!event) return res.status(404).json({ ok: false, message: 'Event not found' });

      // Check if already registered
      const existing = await Registration.findByEventAndUser(event_id, req.user.id);
      if (existing) {
        return res.status(409).json({ ok: false, message: 'Already registered for this event' });
      }

      // Create registration (status will be 'pending')
      const registration = await Registration.create({
        event_id,
        user_id: req.user.id,
        student_email,
        department,
        year
      });

      // Create an approval entry so admins can approve/reject registrations
      try {
        const approvalComments = JSON.stringify({
          registration_id: registration.id,
          student_email,
          department,
          year
        });

        // Use student's email as the approval name; submitted_by is the user id
        await Approval.create({
          event_id,
          type: 'registration',
          name: student_email,
          submitted_by: req.user.id,
          source_type: 'Registration',
          level: 'admin',
          comments: approvalComments
        });
      } catch (approvalErr) {
        // Log but don't fail the registration if approval creation fails
        console.error('Failed to create approval entry for registration:', approvalErr);
      }

      // Do NOT increment participants until admin approves — keep in pending state

      res.status(201).json({
        ok: true,
        message: 'Registered successfully (pending approval)',
        data: registration
      });
    } catch (error) {
      res.status(500).json({ ok: false, message: error.message });
    }
  }
);

// Get my registrations
router.get('/my', authenticateToken, async (req, res) => {
  try {
    const registrations = await Registration.findByUserId(req.user.id);
    res.json({
      ok: true,
      data: registrations,
      count: registrations.length
    });
  } catch (error) {
    res.status(500).json({ ok: false, message: error.message });
  }
});

// Get registrations for event
router.get('/event/:eventId', authenticateToken, param('eventId').isUUID(), async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ ok: false, errors: errors.array() });

  try {
    const registrations = await Registration.findByEventId(req.params.eventId);
    res.json({
      ok: true,
      data: registrations,
      count: registrations.length
    });
  } catch (error) {
    res.status(500).json({ ok: false, message: error.message });
  }
});

// Cancel registration
router.delete('/:id',
  authenticateToken,
  param('id').isUUID(),
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ ok: false, errors: errors.array() });

    try {
      const registration = await Registration.findById(req.params.id);
      if (!registration) return res.status(404).json({ ok: false, message: 'Registration not found' });

      if (registration.user_id !== req.user.id) {
        return res.status(403).json({ ok: false, message: 'Unauthorized' });
      }

      // Delete registration
      await Registration.delete(req.params.id);

      // Decrement event participants
      await Event.decrementParticipants(registration.event_id);

      res.json({
        ok: true,
        message: 'Registration cancelled'
      });
    } catch (error) {
      res.status(500).json({ ok: false, message: error.message });
    }
  }
);

export default router;
