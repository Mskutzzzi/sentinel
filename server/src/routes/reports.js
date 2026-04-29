const express = require('express');
const multer = require('multer');
const { body, validationResult } = require('express-validator');
const db = require('../config/db');
const verifyToken = require('../middleware/verifyToken');
const requireAdmin = require('../middleware/requireAdmin');
const emailService = require('../services/emailService');

const router = express.Router();
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 5 * 1024 * 1024 } });

const VALID_CATEGORIES = ['lighting', 'hazard', 'suspicious_activity', 'maintenance', 'other'];
const VALID_STATUSES = ['submitted', 'in_review', 'resolved', 'dismissed'];

// GET /api/reports
router.get('/', verifyToken, async (req, res) => {
  try {
    let query, params;

    if (req.user.role === 'admin') {
      query = `
        SELECT r.*, 
               u.name AS submitted_by_name, u.email AS submitted_by_email,
               a.name AS assigned_to_name
        FROM reports r
        LEFT JOIN users u ON r.submitted_by = u.id
        LEFT JOIN users a ON r.assigned_to = a.id
        ORDER BY r.created_at DESC
      `;
      params = [];
    } else {
      query = `
        SELECT r.*, u.name AS submitted_by_name
        FROM reports r
        LEFT JOIN users u ON r.submitted_by = u.id
        WHERE r.submitted_by = $1
        ORDER BY r.created_at DESC
      `;
      params = [req.user.id];
    }

    const result = await db.query(query, params);
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// GET /api/reports/:id
router.get('/:id', verifyToken, async (req, res) => {
  try {
    const result = await db.query(
      `SELECT r.*, u.name AS submitted_by_name, u.email AS submitted_by_email,
              a.name AS assigned_to_name
       FROM reports r
       LEFT JOIN users u ON r.submitted_by = u.id
       LEFT JOIN users a ON r.assigned_to = a.id
       WHERE r.id = $1`,
      [req.params.id]
    );

    const report = result.rows[0];
    if (!report) return res.status(404).json({ error: 'Report not found' });

    // Non-admins can only view their own reports
    if (req.user.role !== 'admin' && report.submitted_by !== req.user.id) {
      return res.status(403).json({ error: 'Forbidden' });
    }

    // Fetch photos
    const photos = await db.query('SELECT * FROM report_photos WHERE report_id = $1', [report.id]);
    report.photos = photos.rows;

    // Fetch audit log
    const audit = await db.query(
      `SELECT al.*, u.name AS changed_by_name
       FROM audit_log al
       LEFT JOIN users u ON al.changed_by = u.id
       WHERE al.report_id = $1
       ORDER BY al.changed_at ASC`,
      [report.id]
    );
    report.audit_log = audit.rows;

    res.json(report);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// POST /api/reports
router.post(
  '/',
  verifyToken,
  upload.array('photos', 5),
  [
    body('category').isIn(VALID_CATEGORIES),
    body('description').trim().isLength({ min: 10, max: 2000 }),
    body('location').trim().notEmpty(),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

    const { category, description, location } = req.body;

    try {
      const reportResult = await db.query(
        `INSERT INTO reports (submitted_by, category, description, location)
         VALUES ($1, $2, $3, $4) RETURNING *`,
        [req.user.id, category, description, location]
      );

      const report = reportResult.rows[0];

      // Handle photo uploads if any
      if (req.files && req.files.length > 0) {
        const { uploadToS3 } = require('../config/s3');
        for (const file of req.files) {
          try {
            const url = await uploadToS3(file.buffer, file.originalname, report.id);
            await db.query(
              'INSERT INTO report_photos (report_id, s3_url, filename) VALUES ($1, $2, $3)',
              [report.id, url, file.originalname]
            );
          } catch (uploadErr) {
            console.error('Upload failed for file:', file.originalname, uploadErr);
          }
        }
      }

      // Send emails async
      emailService.sendSubmissionConfirmation(req.user.email, report);
      emailService.notifyAdminNewReport(report);

      res.status(201).json(report);
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: 'Server error' });
    }
  }
);

// PATCH /api/reports/:id  (admin only)
router.patch(
  '/:id',
  verifyToken,
  requireAdmin,
  [
    body('status').optional().isIn(VALID_STATUSES),
    body('assigned_to').optional().isUUID(),
    body('admin_note').optional().trim().isLength({ max: 1000 }),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

    const { status, assigned_to, admin_note } = req.body;

    try {
      const existing = await db.query('SELECT * FROM reports WHERE id = $1', [req.params.id]);
      if (!existing.rows[0]) return res.status(404).json({ error: 'Report not found' });

      const old = existing.rows[0];

      const updated = await db.query(
        `UPDATE reports SET
           status      = COALESCE($1, status),
           assigned_to = COALESCE($2, assigned_to),
           admin_note  = COALESCE($3, admin_note)
         WHERE id = $4 RETURNING *`,
        [status || null, assigned_to || null, admin_note || null, req.params.id]
      );

      const report = updated.rows[0];

      // Write audit log if status changed
      if (status && status !== old.status) {
        await db.query(
          `INSERT INTO audit_log (report_id, changed_by, old_status, new_status, note)
           VALUES ($1, $2, $3, $4, $5)`,
          [report.id, req.user.id, old.status, status, admin_note || null]
        );

        // Notify reporter
        const reporter = await db.query('SELECT email FROM users WHERE id = $1', [report.submitted_by]);
        if (reporter.rows[0]) {
          emailService.sendStatusUpdate(reporter.rows[0].email, report);
        }
      }

      res.json(report);
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: 'Server error' });
    }
  }
);

module.exports = router;
