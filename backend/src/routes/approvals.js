import express from 'express';
import { param, validationResult } from 'express-validator';
import Approval from '../models/Approval.js';
import Registration from '../models/Registration.js';
import Event from '../models/Event.js';
import { authenticateToken, authorizeRole } from '../middleware/auth.js';

const router = express.Router();

// Get all approvals (pending and resolved) (admin/superadmin only)
// Note: This now returns ALL approvals, not just pending ones, so that approved/rejected registrations
// remain visible in the admin registrations table
router.get('/', authenticateToken, authorizeRole('admin', 'superadmin'), async (req, res) => {
  try {
    const level = req.query.level;
    // If level is specified, filter by it; otherwise return all approvals
    let approvals;
    if (level) {
      approvals = await Approval.findPending(level);
    } else {
      approvals = await Approval.findAll();
    }
    res.json({
      ok: true,
      data: approvals,
      count: approvals.length
    });
  } catch (error) {
    res.status(500).json({ ok: false, message: error.message });
  }
});

// Get approval by ID
router.get('/:id', param('id').isUUID(), async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ ok: false, errors: errors.array() });

  try {
    const approval = await Approval.findById(req.params.id);
    if (!approval) return res.status(404).json({ ok: false, message: 'Approval not found' });
    res.json({ ok: true, data: approval });
  } catch (error) {
    res.status(500).json({ ok: false, message: error.message });
  }
});

// Update approval status
router.patch('/:id',
  authenticateToken,
  authorizeRole('admin', 'superadmin'),
  param('id').isUUID(),
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ ok: false, errors: errors.array() });

    try {
      const { status } = req.body;
      if (!['pending', 'approved', 'rejected'].includes(status)) {
        return res.status(400).json({ ok: false, message: 'Invalid status' });
      }

      const approval = await Approval.updateStatus(req.params.id, status, req.user.id);

      // If this approval is a registration approval, reflect the status on the registration
      try {
        if (approval && approval.type === 'registration') {
          // approval.comments may contain JSON with registration_id
          let regId = null;
          if (approval.comments) {
            try {
              const c = JSON.parse(approval.comments);
              regId = c.registration_id || c.registrationId || null;
            } catch (e) {
              // ignore parse error
            }
          }

          if (regId) {
            // update registration status
            await Registration.updateStatus(regId, status);

            // If approved, increment event participants
            if (status === 'approved') {
              const eventId = approval.event_id;
              if (eventId) {
                await Event.incrementParticipants(eventId);
              }
            }
          }
        }
      } catch (sideErr) {
        console.error('Error processing registration approval side-effects:', sideErr);
      }

      res.json({
        ok: true,
        message: `Approval ${status}`,
        data: approval
      });
    } catch (error) {
      res.status(500).json({ ok: false, message: error.message });
    }
  }
);

export default router;
