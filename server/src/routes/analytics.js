const express = require('express');
const db = require('../config/db');
const verifyToken = require('../middleware/verifyToken');
const requireAdmin = require('../middleware/requireAdmin');

const router = express.Router();

// GET /api/analytics/summary  (admin only)
router.get('/summary', verifyToken, requireAdmin, async (req, res) => {
  try {
    const [byCategory, byStatus, weekly, totals] = await Promise.all([
      // Reports grouped by category
      db.query(`
        SELECT category, COUNT(*) AS count
        FROM reports
        GROUP BY category
        ORDER BY count DESC
      `),

      // Reports grouped by status
      db.query(`
        SELECT status, COUNT(*) AS count
        FROM reports
        GROUP BY status
      `),

      // Weekly submissions over last 8 weeks
      db.query(`
        SELECT
          DATE_TRUNC('week', created_at) AS week,
          COUNT(*) AS count
        FROM reports
        WHERE created_at >= NOW() - INTERVAL '8 weeks'
        GROUP BY week
        ORDER BY week ASC
      `),

      // Overall totals
      db.query(`
        SELECT
          COUNT(*) AS total,
          COUNT(*) FILTER (WHERE status = 'submitted')  AS submitted,
          COUNT(*) FILTER (WHERE status = 'in_review')  AS in_review,
          COUNT(*) FILTER (WHERE status = 'resolved')   AS resolved,
          COUNT(*) FILTER (WHERE status = 'dismissed')  AS dismissed,
          COUNT(*) FILTER (WHERE created_at >= NOW() - INTERVAL '7 days') AS last_7_days
        FROM reports
      `),
    ]);

    res.json({
      byCategory: byCategory.rows,
      byStatus: byStatus.rows,
      weekly: weekly.rows,
      totals: totals.rows[0],
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
