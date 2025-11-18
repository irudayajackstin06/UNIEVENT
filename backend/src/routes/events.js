import express from 'express';
import { body, validationResult, param } from 'express-validator';
import Event from '../models/Event.js';
import Approval from '../models/Approval.js';
import Registration from '../models/Registration.js';
import { authenticateToken, authorizeRole } from '../middleware/auth.js';

const router = express.Router();

// ===== PUBLIC ROUTES =====

// Get all approved events (for students to discover)
router.get('/', async (req, res) => {
  try {
    const events = await Event.findApproved();
    res.json({
      ok: true,
      data: events,
      count: events.length
    });
  } catch (error) {
    res.status(500).json({ ok: false, message: error.message });
  }
});

// Get event by ID
router.get('/:id', param('id').isUUID(), async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ ok: false, errors: errors.array() });

  try {
    const event = await Event.findById(req.params.id);
    if (!event) return res.status(404).json({ ok: false, message: 'Event not found' });
    res.json({ ok: true, data: event });
  } catch (error) {
    res.status(500).json({ ok: false, message: error.message });
  }
});

// ===== PROTECTED ROUTES =====

// Create event (authenticated)
router.post('/',
  authenticateToken,
  [
    body('title').notEmpty().trim(),
    body('description').notEmpty().trim(),
    body('date').isISO8601(),
    body('time').matches(/^\d{2}:\d{2}$/),
    body('location').notEmpty().trim(),
    body('category').isIn(['workshop', 'hackathon', 'cultural', 'sports', 'competition', 'others']),
    body('max_participants').isInt({ min: 1 })
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ ok: false, errors: errors.array() });

    try {
      console.log('Create event request body:', JSON.stringify(req.body).substring(0, 1000));
      const event = await Event.create({
        ...req.body,
        organizer_id: req.user.id
      });

      // Create admin-level approval record
      await Approval.create({
        event_id: event.id,
        type: 'event_create',
        name: event.title,
        submitted_by: req.user.email,
        source_type: 'Event',
        level: 'admin'
      });

      res.status(201).json({
        ok: true,
        message: 'Event created successfully, awaiting admin approval',
        data: event
      });
    } catch (error) {
      console.error('Error creating event:', (error && error.stack) || error);
      res.status(500).json({ ok: false, message: error.message });
    }
  }
);

// ===== ADMIN ROUTES =====

// Get all events for admin review
router.get('/admin/all', authenticateToken, authorizeRole('admin', 'superadmin'), async (req, res) => {
  try {
    const events = await Event.findAll();
    res.json({
      ok: true,
      data: events,
      count: events.length
    });
  } catch (error) {
    res.status(500).json({ ok: false, message: error.message });
  }
});

// Admin approve event (moves to superadmin)
router.post('/:id/approve',
  authenticateToken,
  authorizeRole('admin', 'superadmin'),
  param('id').isUUID(),
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ ok: false, errors: errors.array() });

    try {
      const eventId = req.params.id;
      const event = await Event.findById(eventId);
      if (!event) return res.status(404).json({ ok: false, message: 'Event not found' });

      // Update event status
      const updatedEvent = await Event.updateStatus(eventId, 'pending_superadmin');

      // Mark admin approval as approved
      const adminApproval = (await Approval.findByEventId(eventId)).find(a => a.level === 'admin');
      if (adminApproval) {
        await Approval.updateStatus(adminApproval.id, 'approved', req.user.id);
      }

      // Create superadmin-level approval
      await Approval.create({
        event_id: eventId,
        type: 'event_create',
        name: event.title,
        submitted_by: event.organizer_id,
        source_type: 'Event',
        level: 'superadmin'
      });

      res.json({
        ok: true,
        message: 'Event approved by admin, awaiting superadmin final approval',
        data: updatedEvent
      });
    } catch (error) {
      res.status(500).json({ ok: false, message: error.message });
    }
  }
);

// ===== SUPERADMIN ROUTES =====

// Superadmin approve event (final approval)
router.post('/:id/superadmin-approve',
  authenticateToken,
  authorizeRole('superadmin'),
  param('id').isUUID(),
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ ok: false, errors: errors.array() });

    try {
      const eventId = req.params.id;
      const event = await Event.findById(eventId);
      if (!event) return res.status(404).json({ ok: false, message: 'Event not found' });

      // Update event status to approved
      const updatedEvent = await Event.updateStatus(eventId, 'approved');

      // Mark superadmin approval as approved
      const superadminApproval = (await Approval.findByEventId(eventId)).find(a => a.level === 'superadmin');
      if (superadminApproval) {
        await Approval.updateStatus(superadminApproval.id, 'approved', req.user.id);
      }

      res.json({
        ok: true,
        message: 'Event fully approved and now visible to students',
        data: updatedEvent
      });
    } catch (error) {
      res.status(500).json({ ok: false, message: error.message });
    }
  }
);

// Delete event
router.delete('/:id',
  authenticateToken,
  authorizeRole('admin', 'superadmin'),
  param('id').isUUID(),
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ ok: false, errors: errors.array() });

    try {
      const event = await Event.findById(req.params.id);
      if (!event) return res.status(404).json({ ok: false, message: 'Event not found' });

      // Delete related approvals
      const approvals = await Approval.findByEventId(req.params.id);
      for (const approval of approvals) {
        await Approval.delete(approval.id);
      }

      // Delete event
      await Event.delete(req.params.id);

      res.json({
        ok: true,
        message: 'Event and related approvals deleted'
      });
    } catch (error) {
      res.status(500).json({ ok: false, message: error.message });
    }
  }
);

export default router;
